import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import { getUserProfile, upsertUserProfile } from '../services/userRepository';
import { getAllRooms } from '../data/roomContexts';

const AuthContext = createContext({});

const LOCAL_LOGIN_STORAGE_KEY = '@aac_local_login';
const LOCAL_USER_MODE_STORAGE_KEY = '@aac_user_mode';
const LOCAL_ACTIVE_PROFILE_STORAGE_KEY = '@aac_active_profile';
const LOCAL_STUDENT_ROOM_ACCESS_STORAGE_KEY = '@aac_student_room_access';
const LOCAL_STUDENT_PROFILES_STORAGE_KEY = '@aac_student_profiles';

const DEFAULT_ROOM_IDS = getAllRooms().map((room) => room.id);

const LOCAL_ACCOUNTS = {
  admin: {
    username: 'admin',
    password: 'admin',
    role: 'admin',
    displayName: 'Administrator',
  },
};

const DEFAULT_USER_PROFILES = [
  { id: 'local:user:1', display_name: 'Student 1', role: 'user', is_local: true, allowedRoomIds: DEFAULT_ROOM_IDS },
  { id: 'local:user:2', display_name: 'Student 2', role: 'user', is_local: true, allowedRoomIds: DEFAULT_ROOM_IDS },
  { id: 'local:user:3', display_name: 'Student 3', role: 'user', is_local: true, allowedRoomIds: DEFAULT_ROOM_IDS },
];

function mergeProfilesWithRoomAccess(roomAccessMap = {}) {
  return DEFAULT_USER_PROFILES.map((profile) => {
    const roomList = roomAccessMap[profile.id];
    const normalizedRoomList = Array.isArray(roomList)
      ? roomList.filter((roomId) => DEFAULT_ROOM_IDS.includes(roomId))
      : profile.allowedRoomIds;

    return {
      ...profile,
      allowedRoomIds: normalizedRoomList.length > 0 ? normalizedRoomList : profile.allowedRoomIds,
    };
  });
}

function normalizeUserProfiles(rawProfiles = []) {
  return rawProfiles
    .filter((item) => item && typeof item === 'object')
    .map((item, index) => {
      const allowedRoomIds = Array.isArray(item.allowedRoomIds)
        ? item.allowedRoomIds.filter((roomId) => DEFAULT_ROOM_IDS.includes(roomId))
        : [];

      return {
        id: String(item.id || `local:user:restored:${index + 1}`),
        display_name: String(item.display_name || '').trim() || `Student ${index + 1}`,
        role: 'user',
        is_local: true,
        allowedRoomIds: allowedRoomIds.length > 0 ? allowedRoomIds : DEFAULT_ROOM_IDS,
      };
    });
}

function sanitizeStudentName(name) {
  const value = String(name || '').trim();
  if (!value) {
    throw new Error('Student nickname cannot be empty.');
  }
  return value;
}

function buildLocalAuthState(username) {
  const account = LOCAL_ACCOUNTS[username];
  if (!account) {
    return { user: null, profile: null };
  }

  return {
    user: {
      id: `local:${account.username}`,
      email: `${account.username}@local.dev`,
    },
    profile: {
      id: `local:${account.username}`,
      display_name: account.displayName,
      role: account.role,
      is_local: true,
    },
  };
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [isUserMode, setIsUserMode] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);
  const [adminLoginIdentifier, setAdminLoginIdentifier] = useState(null);
  const [userProfiles, setUserProfiles] = useState(DEFAULT_USER_PROFILES);
  const authSourceRef = useRef(null);

  const ensureUserProfile = async (authUser) => {
    if (!authUser?.id) {
      return null;
    }

    const existingProfile = await getUserProfile(authUser.id);
    if (existingProfile) {
      return existingProfile;
    }

    const fallbackDisplayName = authUser.user_metadata?.display_name || authUser.email || 'User';
    const fallbackRole = authUser.user_metadata?.role === 'admin' ? 'admin' : 'user';

    return upsertUserProfile({
      id: authUser.id,
      displayName: fallbackDisplayName,
      role: fallbackRole,
    });
  };

  const persistUserProfiles = async (profiles) => {
    const normalizedProfiles = normalizeUserProfiles(profiles);
    await AsyncStorage.setItem(LOCAL_STUDENT_PROFILES_STORAGE_KEY, JSON.stringify(normalizedProfiles));

    const roomAccessMap = normalizedProfiles.reduce((acc, studentProfile) => {
      acc[studentProfile.id] = studentProfile.allowedRoomIds;
      return acc;
    }, {});

    await AsyncStorage.setItem(LOCAL_STUDENT_ROOM_ACCESS_STORAGE_KEY, JSON.stringify(roomAccessMap));
    return normalizedProfiles;
  };

  useEffect(() => {
    let isMounted = true;

    const hydrateSession = async () => {
      try {
        const storedProfilesRaw = await AsyncStorage.getItem(LOCAL_STUDENT_PROFILES_STORAGE_KEY);
        const parsedStoredProfiles = storedProfilesRaw ? JSON.parse(storedProfilesRaw) : null;

        const roomAccessRaw = await AsyncStorage.getItem(LOCAL_STUDENT_ROOM_ACCESS_STORAGE_KEY);
        const roomAccessMap = roomAccessRaw ? JSON.parse(roomAccessRaw) : {};

        const finalHydratedProfiles = Array.isArray(parsedStoredProfiles) && parsedStoredProfiles.length > 0
          ? normalizeUserProfiles(parsedStoredProfiles)
          : mergeProfilesWithRoomAccess(roomAccessMap);

        if (isMounted) {
          setUserProfiles(finalHydratedProfiles);
        }

        const localUsername = await AsyncStorage.getItem(LOCAL_LOGIN_STORAGE_KEY);
        if (localUsername && LOCAL_ACCOUNTS[localUsername]) {
          const localState = buildLocalAuthState(localUsername);
          authSourceRef.current = 'local';
          if (isMounted) {
            setUser(localState.user);
            setAdminProfile(localState.profile);

            const storedUserMode = await AsyncStorage.getItem(LOCAL_USER_MODE_STORAGE_KEY);
            const storedActiveProfile = await AsyncStorage.getItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY);

            if (storedUserMode === 'true' && storedActiveProfile) {
              const parsedProfile = JSON.parse(storedActiveProfile);
              const matchedProfile = finalHydratedProfiles.find((p) => p.id === parsedProfile.id);
              setProfile(matchedProfile || parsedProfile);
              setIsUserMode(true);
            } else {
              setProfile(localState.profile);
              setIsUserMode(false);
            }

            setAdminLoginIdentifier(localState.user.email);
            setLoading(false);
          }
          return;
        }

        if (!supabase || !isSupabaseConfigured) {
          if (isMounted) {
            setUser(null);
            setProfile(null);
            setLoading(false);
          }
          return;
        }

        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        const sessionUser = session?.user ?? null;
        authSourceRef.current = sessionUser ? 'supabase' : null;

        if (!isMounted) {
          return;
        }

        setUser(sessionUser);

        if (!sessionUser) {
          setProfile(null);
          setAdminProfile(null);
          setIsUserMode(false);
          setAdminLoginIdentifier(null);
          setLoading(false);
          return;
        }

        const nextProfile = await ensureUserProfile(sessionUser);
        if (isMounted) {
          const isAdminProfile = nextProfile?.role === 'admin';
          setAdminProfile(isAdminProfile ? nextProfile : null);

          if (isAdminProfile) {
            const storedUserMode = await AsyncStorage.getItem(LOCAL_USER_MODE_STORAGE_KEY);
            const storedActiveProfile = await AsyncStorage.getItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY);
            if (storedUserMode === 'true' && storedActiveProfile) {
              setProfile(JSON.parse(storedActiveProfile));
              setIsUserMode(true);
            } else {
              setProfile(nextProfile);
              setIsUserMode(false);
            }
            setAdminLoginIdentifier(sessionUser.email ?? null);
          } else {
            setProfile(null);
            setAdminProfile(null);
            setIsUserMode(false);
            setAdminLoginIdentifier(null);
            await supabase.auth.signOut();
          }
          setLoading(false);
        }
      } catch (error) {
        console.warn('[Auth] Failed restoring session:', error.message);
        if (isMounted) {
          setUser(null);
          setProfile(null);
          setAdminProfile(null);
          setIsUserMode(false);
          setAdminLoginIdentifier(null);
          setLoading(false);
        }
      }
    };

    hydrateSession();

    if (!supabase || !isSupabaseConfigured) {
      return () => {
        isMounted = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (authSourceRef.current === 'local') {
        return;
      }

      const sessionUser = session?.user ?? null;
      authSourceRef.current = sessionUser ? 'supabase' : null;
      setUser(sessionUser);

      if (!sessionUser) {
        setProfile(null);
        setAdminProfile(null);
        setIsUserMode(false);
        setAdminLoginIdentifier(null);
        await AsyncStorage.removeItem(LOCAL_USER_MODE_STORAGE_KEY);
        await AsyncStorage.removeItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY);
        return;
      }

      try {
        const nextProfile = await ensureUserProfile(sessionUser);
        if (nextProfile?.role !== 'admin') {
          setProfile(null);
          setAdminProfile(null);
          setIsUserMode(false);
          setAdminLoginIdentifier(null);
          await supabase.auth.signOut();
          return;
        }

        setAdminProfile(nextProfile);
        setAdminLoginIdentifier(sessionUser.email ?? null);

        const storedUserMode = await AsyncStorage.getItem(LOCAL_USER_MODE_STORAGE_KEY);
        const storedActiveProfile = await AsyncStorage.getItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY);
        if (storedUserMode === 'true' && storedActiveProfile) {
          setProfile(JSON.parse(storedActiveProfile));
          setIsUserMode(true);
        } else {
          setProfile(nextProfile);
          setIsUserMode(false);
        }
      } catch (error) {
        console.warn('[Auth] Failed loading profile after auth state change:', error.message);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email, password, options = {}) => {
    if (!supabase || !isSupabaseConfigured) {
      throw new Error('Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.');
    }

    const normalizedRole = 'admin';
    const displayName = String(options.displayName || '').trim() || email;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
          role: normalizedRole,
        },
      },
    });

    if (error) {
      throw error;
    }

    if (data?.session?.user) {
      authSourceRef.current = 'supabase';
      await ensureUserProfile(data.session.user);
    }

    return data;
  };

  const signIn = async (identifier, password) => {
    const normalizedIdentifier = String(identifier || '').trim().toLowerCase();
    const localAccount = LOCAL_ACCOUNTS[normalizedIdentifier];

    if (localAccount && localAccount.password === password) {
      const localState = buildLocalAuthState(localAccount.username);
      authSourceRef.current = 'local';
      setUser(localState.user);
      setAdminProfile(localState.profile);
      setProfile(localState.profile);
      setIsUserMode(false);
      setAdminLoginIdentifier(localState.user.email);
      await AsyncStorage.setItem(LOCAL_LOGIN_STORAGE_KEY, localAccount.username);
      await AsyncStorage.removeItem(LOCAL_USER_MODE_STORAGE_KEY);
      await AsyncStorage.removeItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY);
      return localState;
    }

    if (normalizedIdentifier === 'user') {
      throw new Error('User login is disabled. Only admin accounts can sign in.');
    }

    await AsyncStorage.removeItem(LOCAL_LOGIN_STORAGE_KEY);

    if (!supabase || !isSupabaseConfigured) {
      throw new Error('Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: identifier,
      password,
    });

    if (error) {
      throw error;
    }

    authSourceRef.current = 'supabase';

    if (data?.user) {
      const nextProfile = await ensureUserProfile(data.user);
      if (nextProfile?.role !== 'admin') {
        await supabase.auth.signOut();
        throw new Error('Only admin accounts can sign in.');
      }
      setAdminProfile(nextProfile);
      setProfile(nextProfile);
      setIsUserMode(false);
      setAdminLoginIdentifier(data.user.email ?? null);
      await AsyncStorage.removeItem(LOCAL_USER_MODE_STORAGE_KEY);
      await AsyncStorage.removeItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY);
    }

    return data;
  };

  const signOut = async () => {
    await AsyncStorage.removeItem(LOCAL_LOGIN_STORAGE_KEY);
    await AsyncStorage.removeItem(LOCAL_USER_MODE_STORAGE_KEY);
    await AsyncStorage.removeItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY);

    const currentSource = authSourceRef.current;
    authSourceRef.current = null;
    setUser(null);
    setProfile(null);
    setAdminProfile(null);
    setIsUserMode(false);
    setAdminLoginIdentifier(null);

    if (currentSource === 'local' || !supabase || !isSupabaseConfigured) {
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) {
      throw error;
    }
  };

  const switchToUserProfile = async (selectedProfile) => {
    if (!adminProfile || adminProfile.role !== 'admin') {
      throw new Error('Only an authenticated admin can switch profiles.');
    }

    const matchedProfile = userProfiles.find((profileItem) => profileItem.id === selectedProfile?.id);
    const safeProfile = matchedProfile || {
      id: selectedProfile?.id || 'local:user:unknown',
      display_name: selectedProfile?.display_name || 'Student',
      role: 'user',
      is_local: true,
      allowedRoomIds: DEFAULT_ROOM_IDS,
    };

    setProfile(safeProfile);
    setIsUserMode(true);
    await AsyncStorage.setItem(LOCAL_USER_MODE_STORAGE_KEY, 'true');
    await AsyncStorage.setItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY, JSON.stringify(safeProfile));
  };

  const switchBackToAdminMode = async (password) => {
    if (!adminProfile || adminProfile.role !== 'admin') {
      throw new Error('Admin session not found.');
    }

    if (authSourceRef.current === 'local') {
      const adminLocal = LOCAL_ACCOUNTS.admin;
      if (!adminLocal || adminLocal.password !== password) {
        throw new Error('Invalid admin password.');
      }
    } else {
      if (!supabase || !isSupabaseConfigured || !adminLoginIdentifier) {
        throw new Error('Cannot validate admin password right now.');
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: adminLoginIdentifier,
        password,
      });

      if (error) {
        throw new Error('Invalid admin password.');
      }
    }

    setProfile(adminProfile);
    setIsUserMode(false);
    await AsyncStorage.removeItem(LOCAL_USER_MODE_STORAGE_KEY);
    await AsyncStorage.removeItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY);
  };

  const updateUserProfileRoomAccess = async (profileId, allowedRoomIds) => {
    const normalizedRoomIds = Array.isArray(allowedRoomIds)
      ? allowedRoomIds.filter((roomId) => DEFAULT_ROOM_IDS.includes(roomId))
      : [];

    if (normalizedRoomIds.length === 0) {
      throw new Error('Please allow at least one room.');
    }

    const nextProfiles = userProfiles.map((studentProfile) => {
      if (studentProfile.id !== profileId) {
        return studentProfile;
      }

      return {
        ...studentProfile,
        allowedRoomIds: normalizedRoomIds,
      };
    });

    setUserProfiles(nextProfiles);

    await persistUserProfiles(nextProfiles);

    if (isUserMode && profile?.id === profileId) {
      const updatedActiveProfile = nextProfiles.find((studentProfile) => studentProfile.id === profileId);
      if (updatedActiveProfile) {
        setProfile(updatedActiveProfile);
        await AsyncStorage.setItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY, JSON.stringify(updatedActiveProfile));
      }
    }
  };

  const addUserProfile = async (displayName) => {
    const nextName = sanitizeStudentName(displayName);
    const nextProfile = {
      id: `local:user:${Date.now()}:${Math.floor(Math.random() * 1000)}`,
      display_name: nextName,
      role: 'user',
      is_local: true,
      allowedRoomIds: DEFAULT_ROOM_IDS,
    };

    const nextProfiles = [...userProfiles, nextProfile];
    setUserProfiles(nextProfiles);
    await persistUserProfiles(nextProfiles);
    return nextProfile;
  };

  const renameUserProfile = async (profileId, displayName) => {
    const nextName = sanitizeStudentName(displayName);

    const nextProfiles = userProfiles.map((studentProfile) => {
      if (studentProfile.id !== profileId) {
        return studentProfile;
      }

      return {
        ...studentProfile,
        display_name: nextName,
      };
    });

    setUserProfiles(nextProfiles);
    await persistUserProfiles(nextProfiles);

    if (isUserMode && profile?.id === profileId) {
      const updatedActiveProfile = nextProfiles.find((studentProfile) => studentProfile.id === profileId);
      if (updatedActiveProfile) {
        setProfile(updatedActiveProfile);
        await AsyncStorage.setItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY, JSON.stringify(updatedActiveProfile));
      }
    }
  };

  const deleteUserProfile = async (profileId) => {
    if (userProfiles.length <= 1) {
      throw new Error('At least one student is required.');
    }

    const nextProfiles = userProfiles.filter((studentProfile) => studentProfile.id !== profileId);

    if (nextProfiles.length === userProfiles.length) {
      return;
    }

    setUserProfiles(nextProfiles);
    await persistUserProfiles(nextProfiles);

    if (isUserMode && profile?.id === profileId) {
      setProfile(adminProfile);
      setIsUserMode(false);
      await AsyncStorage.removeItem(LOCAL_USER_MODE_STORAGE_KEY);
      await AsyncStorage.removeItem(LOCAL_ACTIVE_PROFILE_STORAGE_KEY);
    }
  };

  const value = {
    user,
    profile,
    loading,
    isUserMode,
    adminProfile,
    userProfiles,
    signUp,
    signIn,
    signOut,
    switchToUserProfile,
    switchBackToAdminMode,
    updateUserProfileRoomAccess,
    addUserProfile,
    renameUserProfile,
    deleteUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
