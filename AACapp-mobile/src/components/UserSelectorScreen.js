import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
import useAdminAnalytics from "../hooks/useAdminAnalytics";
import { loadStoredLogsForUser } from "../hooks/useInteractionLogger";
import AdminAccessModal from "./AdminAccessModal";
import AdminAnalyticsModal from "./AdminAnalyticsModal";
import InteractionLogModal from "./InteractionLogModal";
import SettingsMenuOverlay from "./SettingsMenuOverlay";
import StudentRoomAccessModal from "./StudentRoomAccessModal";

export default function UserSelectorScreen() {
  const {
    userProfiles,
    switchToUserProfile,
    signOut,
    updateUserProfileRoomAccess,
    addUserProfile,
    renameUserProfile,
    deleteUserProfile,
  } = useAuth();

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isRoomAccessModalVisible, setIsRoomAccessModalVisible] = useState(false);
  const [isSavingRoomAccess, setIsSavingRoomAccess] = useState(false);

  const [isNameEditorVisible, setIsNameEditorVisible] = useState(false);
  const [nameEditorMode, setNameEditorMode] = useState("add");
  const [editingProfileId, setEditingProfileId] = useState(null);
  const [nicknameInput, setNicknameInput] = useState("");
  const [isSavingNickname, setIsSavingNickname] = useState(false);

  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [isAdminAccessVisible, setIsAdminAccessVisible] = useState(false);
  const [isAdminAnalyticsVisible, setIsAdminAnalyticsVisible] = useState(false);
  const [adminAccessCode, setAdminAccessCode] = useState("");

  const {
    analytics,
    clearAdminSession,
    errorMessage: adminAnalyticsError,
    isLoading: isAdminAnalyticsLoading,
    loadAnalytics,
    refreshAnalytics,
  } = useAdminAnalytics();
  const [isStudentLogsVisible, setIsStudentLogsVisible] = useState(false);
  const [studentLogsItems, setStudentLogsItems] = useState([]);
  const [studentLogsTitle, setStudentLogsTitle] = useState("Logs");
  const [isLoadingStudentLogs, setIsLoadingStudentLogs] = useState(false);

  const nameEditorTitle = useMemo(() => {
    return nameEditorMode === "edit" ? "Edit Nickname" : "Add Student";
  }, [nameEditorMode]);

  const handleSelectProfile = useCallback(
    async (item) => {
      try {
        await switchToUserProfile(item);
      } catch (error) {
        Alert.alert("Unable to switch profile", error.message);
      }
    },
    [switchToUserProfile]
  );

  const handleLogout = useCallback(async () => {
    await signOut();
  }, [signOut]);

  const handleOpenRoomAccess = useCallback((profile) => {
    setSelectedStudent(profile);
    setIsRoomAccessModalVisible(true);
  }, []);

  const handleCloseRoomAccess = useCallback(() => {
    setIsRoomAccessModalVisible(false);
    setSelectedStudent(null);
  }, []);

  const handleSaveRoomAccess = useCallback(
    async (profileId, allowedRoomIds) => {
      setIsSavingRoomAccess(true);
      try {
        await updateUserProfileRoomAccess(profileId, allowedRoomIds);
        setIsRoomAccessModalVisible(false);
        setSelectedStudent(null);
      } catch (error) {
        Alert.alert("Unable to save room access", error.message);
      } finally {
        setIsSavingRoomAccess(false);
      }
    },
    [updateUserProfileRoomAccess]
  );

  const handleOpenAddStudent = useCallback(() => {
    setNameEditorMode("add");
    setEditingProfileId(null);
    setNicknameInput("");
    setIsNameEditorVisible(true);
  }, []);

  const handleOpenEditNickname = useCallback((profile) => {
    setNameEditorMode("edit");
    setEditingProfileId(profile.id);
    setNicknameInput(profile.display_name || "");
    setIsNameEditorVisible(true);
  }, []);

  const handleCloseNameEditor = useCallback(() => {
    setIsNameEditorVisible(false);
    setEditingProfileId(null);
    setNicknameInput("");
  }, []);

  const handleSaveNickname = useCallback(async () => {
    setIsSavingNickname(true);
    try {
      if (nameEditorMode === "add") {
        await addUserProfile(nicknameInput);
      } else if (editingProfileId) {
        await renameUserProfile(editingProfileId, nicknameInput);
      }
      handleCloseNameEditor();
    } catch (error) {
      Alert.alert("Unable to save student", error.message);
    } finally {
      setIsSavingNickname(false);
    }
  }, [addUserProfile, editingProfileId, handleCloseNameEditor, nameEditorMode, nicknameInput, renameUserProfile]);

  const handleDeleteStudent = useCallback(
    (profile) => {
      Alert.alert(
        "Delete Student",
        `Delete ${profile.display_name}?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: async () => {
              try {
                await deleteUserProfile(profile.id);
              } catch (error) {
                Alert.alert("Unable to delete student", error.message);
              }
            },
          },
        ]
      );
    },
    [deleteUserProfile]
  );

  const handleOpenSettings = useCallback(() => {
    setIsSettingsVisible(true);
  }, []);

  const handleCloseSettings = useCallback(() => {
    setIsSettingsVisible(false);
  }, []);

  const handleOpenAdminAnalytics = useCallback(() => {
    setIsSettingsVisible(false);
    setIsAdminAccessVisible(true);
  }, []);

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
    setIsAdminAccessVisible(false);
    setIsAdminAnalyticsVisible(true);
    setAdminAccessCode("");
  }, [adminAccessCode, loadAnalytics]);

  const handleCloseAdminAnalytics = useCallback(() => {
    clearAdminSession();
    setIsAdminAnalyticsVisible(false);
    setAdminAccessCode("");
  }, [clearAdminSession]);

  const handleOpenStudentLogs = useCallback(async (profile) => {
    setIsLoadingStudentLogs(true);
    setStudentLogsTitle(`Logs — ${profile.display_name}`);
    try {
      const logs = await loadStoredLogsForUser(profile.id);
      setStudentLogsItems(logs.slice().reverse());
    } catch {
      setStudentLogsItems([]);
    } finally {
      setIsLoadingStudentLogs(false);
      setIsStudentLogsVisible(true);
    }
  }, []);

  const handleCloseStudentLogs = useCallback(() => {
    setIsStudentLogsVisible(false);
    setStudentLogsItems([]);
  }, []);

  const handleOpenLogsFromSettings = useCallback(async () => {
    setIsSettingsVisible(false);
    setIsLoadingStudentLogs(true);
    setStudentLogsTitle("All Student Logs");
    try {
      const allLogsArrays = await Promise.all(
        userProfiles.map((p) => loadStoredLogsForUser(p.id))
      );
      const combined = allLogsArrays
        .flat()
        .sort((a, b) => new Date(b.pressedAt) - new Date(a.pressedAt));
      setStudentLogsItems(combined);
    } catch {
      setStudentLogsItems([]);
    } finally {
      setIsLoadingStudentLogs(false);
      setIsStudentLogsVisible(true);
    }
  }, [userProfiles]);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Choose Student Profile</Text>
        <Pressable
          style={styles.settingsButton}
          onPress={handleOpenSettings}
          accessibilityRole="button"
          accessibilityLabel="Open settings"
        >
          <Text style={styles.settingsButtonText}>⚙</Text>
        </Pressable>
      </View>
      <Text style={styles.subtitle}>Select the profile the child will use now.</Text>

      <Pressable style={styles.addStudentButton} onPress={handleOpenAddStudent}>
        <Text style={styles.addStudentButtonText}>+ Add Student</Text>
      </Pressable>

      <FlatList
        data={userProfiles}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        style={{ flex: 1 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable onPress={() => handleSelectProfile(item)}>
              <Text style={styles.name}>{item.display_name}</Text>
              <Text style={styles.meta}>User profile</Text>
              <Text style={styles.metaSecondary}>
                Rooms enabled: {(item.allowedRoomIds || []).length}
              </Text>
            </Pressable>

            <View style={styles.actionsRow}>
              <Pressable style={styles.actionButton} onPress={() => handleOpenRoomAccess(item)}>
                <Text style={styles.actionButtonText}>Manage Rooms</Text>
              </Pressable>
              <Pressable style={styles.actionButton} onPress={() => handleOpenEditNickname(item)}>
                <Text style={styles.actionButtonText}>Edit Nickname</Text>
              </Pressable>
              <Pressable style={styles.actionButton} onPress={() => handleOpenStudentLogs(item)}>
                <Text style={styles.actionButtonText}>View Logs</Text>
              </Pressable>
              <Pressable style={styles.deleteButton} onPress={() => handleDeleteStudent(item)}>
                <Text style={styles.deleteButtonText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      <Pressable style={styles.logout} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out Admin</Text>
      </Pressable>

      <StudentRoomAccessModal
        visible={isRoomAccessModalVisible}
        studentProfile={selectedStudent}
        onClose={handleCloseRoomAccess}
        onSave={handleSaveRoomAccess}
        isSaving={isSavingRoomAccess}
      />

      <Modal visible={isNameEditorVisible} transparent animationType="fade" onRequestClose={handleCloseNameEditor}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{nameEditorTitle}</Text>
            <TextInput
              style={styles.input}
              value={nicknameInput}
              onChangeText={setNicknameInput}
              placeholder="Enter student nickname"
              autoCapitalize="words"
              editable={!isSavingNickname}
            />

            <View style={styles.modalActions}>
              <Pressable style={[styles.modalButton, styles.cancelButton]} onPress={handleCloseNameEditor} disabled={isSavingNickname}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.modalButton, styles.saveButton, isSavingNickname && styles.disabled]} onPress={handleSaveNickname} disabled={isSavingNickname}>
                <Text style={styles.saveButtonText}>{isSavingNickname ? "Saving..." : "Save"}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <SettingsMenuOverlay
        visible={isSettingsVisible}
        onClose={handleCloseSettings}
        onOpenAdminAnalytics={handleOpenAdminAnalytics}
        onViewLogs={handleOpenLogsFromSettings}
      />

      <InteractionLogModal
        visible={isStudentLogsVisible}
        title={studentLogsTitle}
        logs={studentLogsItems}
        onClose={handleCloseStudentLogs}
      />

      <AdminAccessModal
        visible={isAdminAccessVisible}
        accessCode={adminAccessCode}
        onChangeAccessCode={handleAdminAccessCodeChange}
        onSubmit={handleSubmitAdminAccess}
        onClose={handleCloseAdminAccess}
      />

      <AdminAnalyticsModal
        visible={isAdminAnalyticsVisible}
        analytics={analytics}
        errorMessage={adminAnalyticsError}
        isLoading={isAdminAnalyticsLoading}
        onRefresh={() => { void refreshAnalytics(); }}
        onClose={handleCloseAdminAnalytics}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1f2937",
  },
  subtitle: {
    marginTop: 8,
    color: "#4b5563",
    fontSize: 14,
  },
  addStudentButton: {
    marginTop: 14,
    backgroundColor: "#2563eb",
    borderRadius: 10,
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addStudentButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  list: {
    paddingTop: 18,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 14,
    backgroundColor: "#f9fafb",
    gap: 10,
  },
  name: {
    fontSize: 20,
    color: "#111827",
    fontWeight: "700",
  },
  meta: {
    marginTop: 4,
    color: "#6b7280",
  },
  metaSecondary: {
    marginTop: 4,
    color: "#6b7280",
    fontSize: 12,
  },
  actionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  actionButton: {
    backgroundColor: "#111827",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  actionButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },
  deleteButton: {
    backgroundColor: "#b91c1c",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },
  logout: {
    marginTop: "auto",
    backgroundColor: "#111827",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  modalActions: {
    marginTop: 14,
    flexDirection: "row",
    gap: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#f3f4f6",
  },
  cancelButtonText: {
    color: "#111827",
    fontWeight: "700",
  },
  saveButton: {
    backgroundColor: "#111827",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  disabled: {
    opacity: 0.7,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  settingsButton: {
    width: 38,
    height: 38,
    backgroundColor: "#f3f4f6",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  settingsButtonText: {
    fontSize: 22,
    color: "#1f2937",
  },
});
