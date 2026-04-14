import React, { useState, useMemo, useCallback, useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView, View, useWindowDimensions } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Contexts
import { AuthProvider, useAuth } from "./src/contexts/AuthContext";
import LoginScreen from "./src/components/LoginScreen";
import RegisterScreen from "./src/components/RegisterScreen";
import UserSelectorScreen from "./src/components/UserSelectorScreen";

// Hooks
import useAdminAnalytics from "./src/hooks/useAdminAnalytics";
import useLocationDetection from "./src/hooks/useLocationDetection";
import useSentenceBuilder from "./src/hooks/useSentenceBuilder";
import useInteractionLogger from "./src/hooks/useInteractionLogger";

// Components
import AdminAccessModal from "./src/components/AdminAccessModal";
import AdminAnalyticsModal from "./src/components/AdminAnalyticsModal";
import AdminBeaconRadiusModal from "./src/components/AdminBeaconRadiusModal";
import RoomSelector from "./src/components/RoomSelector";
import AppHeader from "./src/components/AppHeader";
import SettingsMenuOverlay from "./src/components/SettingsMenuOverlay";
import InteractionLogModal from "./src/components/InteractionLogModal";
import SentenceBar from "./src/components/SentenceBar";
import WordGrid from "./src/components/WordGrid";
import AdminPasswordModal from "./src/components/AdminPasswordModal";
import { getFitzgeraldColorForWord } from "./src/utils/fitzgeraldKey";

// Constants & Styles
import { DEFAULT_SUGGESTIONS, CORE_WORDS } from "./src/constants/aacVocabulary";
import styles from "./src/styles/appStyles";

const Stack = createNativeStackNavigator();
const UI_MODE_STORAGE_KEY = "aacUiMode";

// --- Main Application Content ---

function MainContent() {
  const [adminAccessCode, setAdminAccessCode] = useState("");
  const [isAdminAccessVisible, setIsAdminAccessVisible] = useState(false);
  const [isAdminAnalyticsVisible, setIsAdminAnalyticsVisible] = useState(false);
  const [isBeaconRadiusVisible, setIsBeaconRadiusVisible] = useState(false);
  const [isLogsVisible, setIsLogsVisible] = useState(false);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [isAdminPasswordVisible, setIsAdminPasswordVisible] = useState(false);
  const [isSwitchingToAdmin, setIsSwitchingToAdmin] = useState(false);
  const [adminPasswordAction, setAdminPasswordAction] = useState("return-to-selector");
  const [uiMode, setUiMode] = useState("admin");
  const [isUiModeReady, setIsUiModeReady] = useState(false);
  const { width, height } = useWindowDimensions();
  const { signOut, profile, isUserMode, switchBackToAdminMode } = useAuth();
  const isAdmin = profile?.role === "admin" && !isUserMode;

  const {
    currentRoom,
    allRooms,
    beaconDistancesByRoomId,
    clearRoomRadiusSaveError,
    roomRadiusSaveError,
    roomRadiusSaveSuccessMessage,
    saveRoomRadius,
    savingRoomRadiusId,
    setRoomManually,
  } = useLocationDetection();
  const {
    analytics,
    clearAdminSession,
    errorMessage: adminAnalyticsError,
    isLoading: isAdminAnalyticsLoading,
    loadAnalytics,
    refreshAnalytics,
  } = useAdminAnalytics();
  const { interactionLogs, logButtonPress } = useInteractionLogger(currentRoom, profile?.id);

  useEffect(() => {
    let isMounted = true;

    const loadUiMode = async () => {
      try {
        const storedMode = await AsyncStorage.getItem(UI_MODE_STORAGE_KEY);
        if (isMounted && (storedMode === "admin" || storedMode === "user")) {
          setUiMode(storedMode);
        }
      } catch (error) {
        console.warn("[UI] Failed to load UI mode:", error.message);
      } finally {
        if (isMounted) {
          setIsUiModeReady(true);
        }
      }
    };

    loadUiMode();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isUiModeReady) {
      return;
    }

    AsyncStorage.setItem(UI_MODE_STORAGE_KEY, uiMode).catch((error) => {
      console.warn("[UI] Failed to save UI mode:", error.message);
    });
  }, [isUiModeReady, uiMode]);

  // Dynamic UI Scaling
  const smallestSide = Math.min(width, height);
  const uiScale = Math.max(0.85, Math.min(1.35, smallestSide / 390));

  // --- Handlers ---

  const handleLogout = useCallback(async () => {
    if (isUserMode) {
      setAdminPasswordAction("return-to-selector");
      setIsAdminPasswordVisible(true);
      return;
    }

    await signOut();
  }, [isUserMode, signOut]);

  const handleOpenSettings = useCallback(() => {
    logButtonPress("open_settings");
    setIsSettingsVisible(true);
  }, [logButtonPress]);

  const handleCloseSettings = useCallback(() => {
    setIsSettingsVisible(false);
  }, []);

  const handleOpenAdminAnalytics = useCallback(() => {
    setIsSettingsVisible(false);
    setIsAdminAccessVisible(true);
  }, []);

  const handleOpenBeaconRadiusSettings = useCallback(() => {
    clearRoomRadiusSaveError();
    setIsSettingsVisible(false);
    setIsBeaconRadiusVisible(true);
  }, [clearRoomRadiusSaveError]);

  const handleCloseBeaconRadiusSettings = useCallback(() => {
    clearRoomRadiusSaveError();
    setIsBeaconRadiusVisible(false);
  }, [clearRoomRadiusSaveError]);

  const handleCloseAdminAccess = useCallback(() => {
    clearAdminSession();
    setIsAdminAccessVisible(false);
    setAdminAccessCode("");
  }, [clearAdminSession]);

  const handleAdminAccessCodeChange = useCallback((value) => {
    setAdminAccessCode(value);
  }, []);

  const handleSubmitAdminAccess = useCallback(async () => {
    const didUnlock = await loadAnalytics(adminAccessCode);

    if (!didUnlock) {
      return;
    }

    logButtonPress("open_admin_analytics");
    setIsAdminAccessVisible(false);
    setIsAdminAnalyticsVisible(true);
    setAdminAccessCode("");
  }, [adminAccessCode, loadAnalytics, logButtonPress]);

  const handleCloseAdminAnalytics = useCallback(() => {
    clearAdminSession();
    setIsAdminAnalyticsVisible(false);
    setAdminAccessCode("");
  }, [clearAdminSession]);

  const handleOpenLogsFromSettings = useCallback(() => {
    setIsSettingsVisible(false);
    setIsLogsVisible(true);
  }, []);

  const handleToggleUiMode = useCallback(() => {
    const nextMode = uiMode === "admin" ? "user" : "admin";
    logButtonPress("switch_ui_mode", {
      fromMode: uiMode,
      toMode: nextMode,
    });
    setUiMode(nextMode);
    setIsSettingsVisible(false);
  }, [logButtonPress, uiMode]);

  const handleCloseLogs = useCallback(() => {
    setIsLogsVisible(false);
  }, []);

  const handleOpenAdminPasswordGate = useCallback(() => {
    setAdminPasswordAction("return-to-selector");
    setIsAdminPasswordVisible(true);
  }, []);

  const handleCloseAdminPasswordGate = useCallback(() => {
    setIsAdminPasswordVisible(false);
  }, []);

  const handleConfirmAdminPassword = useCallback(
    async (password) => {
      setIsSwitchingToAdmin(true);
      try {
        if (adminPasswordAction === "return-to-selector") {
          await switchBackToAdminMode(password);
        }
        setIsAdminPasswordVisible(false);
      } finally {
        setIsSwitchingToAdmin(false);
      }
    },
    [adminPasswordAction, switchBackToAdminMode]
  );

  const handleSelectRoom = useCallback(
    (roomId) => {
      setRoomManually(roomId);
      const roomLabel =
        allRooms.find((r) => r.id === roomId)?.label ?? "General";
      logButtonPress("room_selector", {
        selectedRoomId: roomId || "general",
        selectedRoomLabel: roomLabel,
      });
    },
    [allRooms, logButtonPress, setRoomManually]
  );

  const { sentence, addWord, removeLastWord, clearSentence, speakSentence } =
    useSentenceBuilder({ onLogPress: logButtonPress });

  // --- Memos ---

  const roomWords = useMemo(() => {
    return currentRoom ? currentRoom.suggestions : DEFAULT_SUGGESTIONS;
  }, [currentRoom]);

  const allowedRooms = useMemo(() => {
    if (!isUserMode) {
      return allRooms;
    }

    const allowedRoomIds = Array.isArray(profile?.allowedRoomIds)
      ? profile.allowedRoomIds
      : [];

    return allRooms.filter((room) => allowedRoomIds.includes(room.id));
  }, [allRooms, isUserMode, profile?.allowedRoomIds]);

  useEffect(() => {
    if (!isUserMode) {
      return;
    }

    const allowedRoomIds = new Set((profile?.allowedRoomIds || []));
    if (currentRoom?.id && !allowedRoomIds.has(currentRoom.id)) {
      setRoomManually(null);
    }
  }, [currentRoom?.id, isUserMode, profile?.allowedRoomIds, setRoomManually]);

  if (!isUiModeReady) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />

      <AppHeader
        currentRoom={currentRoom}
        uiMode={uiMode}
        onOpenSettings={handleOpenSettings}
        onLogout={handleLogout}
        userRole={profile?.role}
        showSettings
        showLogout={uiMode === "admin"}
        uiScale={uiScale}
        isUserMode={isUserMode}
        onOpenAdminPasswordGate={handleOpenAdminPasswordGate}
      />

      <SentenceBar
        sentence={sentence}
        onRemoveLastWord={removeLastWord}
        onClearSentence={clearSentence}
        onSpeakSentence={speakSentence}
        uiScale={uiScale}
      />

      <View style={{ flex: 1, flexDirection: "row", gap: uiMode === "admin" ? 8 : 0 }}>
        <WordGrid
          coreWords={CORE_WORDS}
          roomWords={roomWords}
          roomLabel={currentRoom?.label ?? "General"}
          getWordColor={getFitzgeraldColorForWord}
          onAddWord={addWord}
          uiScale={uiScale}
        />

        {uiMode === "admin" ? (
          <RoomSelector
            rooms={allowedRooms}
            activeRoomId={currentRoom?.id ?? null}
            onSelectRoom={handleSelectRoom}
            uiScale={uiScale}
          />
        ) : null}
      </View>

      <SettingsMenuOverlay
        visible={isSettingsVisible}
        onClose={handleCloseSettings}
        onOpenBeaconRadiusSettings={handleOpenBeaconRadiusSettings}
        onOpenAdminAnalytics={handleOpenAdminAnalytics}
        onViewLogs={handleOpenLogsFromSettings}
        currentUiMode={uiMode}
        onToggleUiMode={handleToggleUiMode}
        uiScale={uiScale}
      />

      <AdminBeaconRadiusModal
        visible={isBeaconRadiusVisible}
        rooms={allRooms}
        beaconDistancesByRoomId={beaconDistancesByRoomId}
        errorMessage={roomRadiusSaveError}
        successMessage={roomRadiusSaveSuccessMessage}
        savingRoomId={savingRoomRadiusId}
        onClose={handleCloseBeaconRadiusSettings}
        onSaveRoomRadius={saveRoomRadius}
        uiScale={uiScale}
      />

      <InteractionLogModal
        visible={isLogsVisible}
        logs={interactionLogs}
        onClose={handleCloseLogs}
      />

      <AdminAnalyticsModal
        visible={isAdminAnalyticsVisible}
        analytics={analytics}
        errorMessage={adminAnalyticsError}
        isLoading={isAdminAnalyticsLoading}
        onRefresh={() => {
          void refreshAnalytics();
        }}
        onClose={handleCloseAdminAnalytics}
      />

      <AdminAccessModal
        visible={isAdminAccessVisible}
        accessCode={adminAccessCode}
        errorMessage={adminAnalyticsError}
        isSubmitting={isAdminAnalyticsLoading}
        onChangeAccessCode={handleAdminAccessCodeChange}
        onClose={handleCloseAdminAccess}
        onSubmit={handleSubmitAdminAccess}
        uiScale={uiScale}
      />

      <AdminPasswordModal
        visible={isAdminPasswordVisible}
        isSubmitting={isSwitchingToAdmin}
        onClose={handleCloseAdminPasswordGate}
        onConfirm={handleConfirmAdminPassword}
        title="Exit Student Session"
        subtitle="Enter the same admin password used at login to return to student selection."
        confirmLabel="Exit"
      />
    </SafeAreaView>
  );
}

// --- Navigation Wrapper ---

function AppNavigator() {
  const { user, loading, isUserMode, profile } = useAuth();

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        key={user ? "authenticated" : "unauthenticated"}
        screenOptions={{ headerShown: false }}
      >
        {user ? (
          profile?.role === "admin" && !isUserMode ? (
            <Stack.Screen name="UserSelector" component={UserSelectorScreen} />
          ) : (
            <Stack.Screen name="Main" component={MainContent} />
          )
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}
