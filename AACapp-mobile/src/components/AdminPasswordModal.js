import React, { useState, useCallback } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";

export default function AdminPasswordModal({
  visible,
  isSubmitting = false,
  onClose,
  onConfirm,
  title = "Admin Verification",
  subtitle = "Enter admin password to continue.",
  confirmLabel = "Confirm",
}) {
  const [password, setPassword] = useState("");

  const handleSubmit = useCallback(async () => {
    if (!password.trim()) {
      Alert.alert("Password required", "Enter admin password.");
      return;
    }

    try {
      await onConfirm(password);
      setPassword("");
    } catch (error) {
      Alert.alert("Access denied", error.message);
    }
  }, [onConfirm, password]);

  const handleClose = useCallback(() => {
    setPassword("");
    onClose?.();
  }, [onClose]);

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>

          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Admin password"
            secureTextEntry
            editable={!isSubmitting}
          />

          <View style={styles.row}>
            <Pressable style={[styles.btn, styles.cancel]} onPress={handleClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, styles.confirm, isSubmitting && styles.disabled]}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.confirmText}>{confirmLabel}</Text>}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: 20,
  },
  card: {
    width: "100%",
    borderRadius: 14,
    backgroundColor: "#fff",
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    marginTop: 6,
    color: "#4b5563",
  },
  input: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  btn: {
    flex: 1,
    borderRadius: 10,
    alignItems: "center",
    paddingVertical: 12,
  },
  cancel: {
    backgroundColor: "#f3f4f6",
  },
  confirm: {
    backgroundColor: "#111827",
  },
  disabled: {
    opacity: 0.7,
  },
  cancelText: {
    color: "#111827",
    fontWeight: "700",
  },
  confirmText: {
    color: "#fff",
    fontWeight: "700",
  },
});
