import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { useCallback, useRef } from "react";
import styles from "../styles/appStyles";
import { usePictogram } from "../hooks/usePictogram";
import { getRoomByLabel } from "../data/roomContexts";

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

function RoomBannerPictogram({ room, size }) {
  const matchedRoom = room ? getRoomByLabel(room.label ?? room.id) : null;
  const label = room?.label ?? matchedRoom?.label ?? "Home";
  const arasaacId = room?.arasaacId ?? matchedRoom?.arasaacId ?? 27798;
  const color = room?.color ?? matchedRoom?.color ?? "#6C63FF";
  const { uri, loading } = usePictogram(label, arasaacId);

  if (loading) {
    return <ActivityIndicator size="small" color={color} />;
  }

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessibilityLabel={label}
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: color,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color, fontSize: Math.round(size * 0.48), fontWeight: "700" }}>
        {label.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}

export default function AppHeader({
  // Settings (new)
  onOpenSettings,
  showSettings = false,
  uiScale = 1,
  // Room / beacon / auth (existing)
  currentRoom,
  uiMode = "admin",
  onViewLogs,
  isAutoBeaconEnabled,
  onToggleAutoBeacon,
  onLogout,
  showLogout = true,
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
        {uiMode === "user" ? (
          <View
            style={[
              styles.roomSwitchNoticePill,
              {
                flexDirection: "row",
                alignItems: "center",
                gap: Math.round(8 * uiScale),
                paddingHorizontal: Math.round(10 * uiScale),
                paddingVertical: Math.round(8 * uiScale),
                borderRadius: Math.round(14 * uiScale),
                maxWidth: Math.round(220 * uiScale),
              },
            ]}
          >
            <RoomBannerPictogram room={currentRoom} size={Math.round(34 * uiScale)} />
            <Text
              numberOfLines={1}
              style={[
                styles.roomSwitchNoticeText,
                { fontSize: Math.round(11 * uiScale), flexShrink: 1 },
              ]}
            >
              {currentRoom ? `You're in the ${currentRoom.label}` : "Looking for your room..."}
            </Text>
          </View>
        ) : null}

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

        {showLogout ? (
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
        ) : null}
      </View>
    </View>
  );
}
