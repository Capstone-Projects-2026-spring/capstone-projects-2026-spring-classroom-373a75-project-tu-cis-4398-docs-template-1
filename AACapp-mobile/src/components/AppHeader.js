import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { useCallback, useRef } from "react";
import styles from "../styles/appStyles";
import { usePictogram } from "../hooks/usePictogram";

function SettingsPictogram({ size }) {
  const { uri, loading } = usePictogram("configuration button", 39466);

  if (loading) {
    return <ActivityIndicator size="small" color="#1a1a2e" />;
  }

  if (!uri) {
    return null;
  }

  return (
    <Image
      source={{ uri }}
      style={{
        width: Math.round(size * 0.62),
        height: Math.round(size * 0.62),
      }}
      resizeMode="contain"
      accessibilityLabel="Open settings"
    />
  );
}

export default function AppHeader({
  // Settings (new)
  onOpenSettings,
  showSettings = false,
  uiScale = 1,
  // Room / beacon / auth (existing)
  currentRoom,
  onViewLogs,
  isAutoBeaconEnabled,
  onToggleAutoBeacon,
  onLogout,
  userRole,
  isUserMode = false,
  onOpenAdminPasswordGate,
}) {
  const secretTapCountRef = useRef(0);
  const secretTapTimerRef = useRef(null);

  const horizontalPadding = Math.round(Math.min(24, 20 * uiScale));
  const headerTopPadding = Math.round(Math.min(12, 10 * uiScale));
  const headerBottomPadding = Math.round(Math.min(10, 8 * uiScale));
  const iconButtonSize = Math.round(Math.min(44, 40 * uiScale));
  const logoutButtonWidth = Math.round(Math.min(102, 94 * uiScale));
  const logoutButtonHeight = Math.round(Math.min(40, 36 * uiScale));

  const handleSecretTap = useCallback(() => {
    if (!isUserMode) {
      return;
    }

    secretTapCountRef.current += 1;

    if (secretTapTimerRef.current) {
      clearTimeout(secretTapTimerRef.current);
    }

    if (secretTapCountRef.current >= 5) {
      secretTapCountRef.current = 0;
      onOpenAdminPasswordGate?.();
      return;
    }

    secretTapTimerRef.current = setTimeout(() => {
      secretTapCountRef.current = 0;
    }, 2600);
  }, [isUserMode, onOpenAdminPasswordGate]);

  return (
    <View
      style={[
        styles.header,
        {
          paddingHorizontal: horizontalPadding,
          paddingTop: headerTopPadding,
          paddingBottom: headerBottomPadding,
        },
      ]}
    >
      {isUserMode ? (
        <Pressable
          onPress={handleSecretTap}
          style={{ position: "absolute", left: 0, top: 0, width: 26, height: 26, opacity: 0.01 }}
          accessibilityRole="button"
          accessibilityLabel=""
        />
      ) : null}

      <View style={{ flex: 1 }}>
        {currentRoom ? (
          <View
            style={{
              alignSelf: "flex-start",
              backgroundColor: currentRoom.color || "#e5e7eb",
              borderRadius: 20,
              paddingHorizontal: Math.round(10 * uiScale),
              paddingVertical: Math.round(4 * uiScale),
              maxWidth: "80%",
            }}
          >
            <Text
              style={{ color: "#fff", fontWeight: "700", fontSize: Math.round(13 * uiScale) }}
              numberOfLines={1}
            >
              {currentRoom.label}
            </Text>
          </View>
        ) : (
          <View
            style={{
              alignSelf: "flex-start",
              backgroundColor: "#e5e7eb",
              borderRadius: 20,
              paddingHorizontal: Math.round(10 * uiScale),
              paddingVertical: Math.round(4 * uiScale),
            }}
          >
            <Text style={{ color: "#6b7280", fontWeight: "600", fontSize: Math.round(12 * uiScale) }}>
              No room
            </Text>
          </View>
        )}
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: Math.round(8 * uiScale) }}>
        {showSettings ? (
          <Pressable
            style={[
              styles.settingsIconButton,
              {
                width: iconButtonSize,
                height: iconButtonSize,
                borderRadius: Math.round(10 * uiScale),
              },
            ]}
            onPress={onOpenSettings}
            accessibilityRole="button"
            accessibilityLabel="Open settings"
          >
            <SettingsPictogram size={iconButtonSize} />
          </Pressable>
        ) : null}

        <Pressable
          style={[
            styles.viewLogsButton,
            {
              width: logoutButtonWidth,
              height: logoutButtonHeight,
              borderRadius: Math.round(10 * uiScale),
              alignItems: "center",
              justifyContent: "center",
            },
          ]}
          onPress={onLogout}
          accessibilityRole="button"
          accessibilityLabel="Log out"
        >
          <Text style={styles.viewLogsButtonText}>Logout</Text>
        </Pressable>
      </View>
    </View>
  );
}
