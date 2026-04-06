import { Modal, Pressable, Text, View } from 'react-native';
import styles from '../styles/appStyles';

export default function SettingsMenuOverlay({
  visible,
  roomDetectionRadius,
  roomDetectionRadiusDescription,
  roomDetectionRadiusLabel,
  roomDetectionRadiusMax = 5,
  roomDetectionRadiusMin = 1,
  onClose,
  onDecreaseRoomDetectionRadius,
  onIncreaseRoomDetectionRadius,
  onOpenAdminAnalytics,
  onViewLogs,
  uiScale = 1,
}) {
  const radiusSegments = Array.from(
    { length: roomDetectionRadiusMax - roomDetectionRadiusMin + 1 },
    (_, index) => roomDetectionRadiusMin + index
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.settingsBackdrop}>
        <View
          style={[
            styles.settingsOverlay,
            {
              paddingHorizontal: Math.round(20 * uiScale),
              paddingTop: Math.round(14 * uiScale),
              paddingBottom: Math.round(18 * uiScale),
              borderRadius: Math.round(18 * uiScale),
            },
          ]}
        >
          <View style={styles.settingsHeaderRow}>
            <Text style={[styles.settingsMenuTitle, { fontSize: Math.round(22 * uiScale) }]}>Settings</Text>
            <Pressable
              style={[
                styles.settingsCloseButton,
                {
                  width: Math.round(38 * uiScale),
                  height: Math.round(38 * uiScale),
                },
              ]}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close settings"
            >
              <Text style={[styles.settingsCloseButtonText, { fontSize: Math.round(16 * uiScale) }]}>X</Text>
            </Pressable>
          </View>

          <Pressable
            style={[
              styles.settingsMenuOption,
              {
                borderRadius: Math.round(12 * uiScale),
                paddingHorizontal: Math.round(14 * uiScale),
                paddingVertical: Math.round(12 * uiScale),
              },
            ]}
            onPress={onViewLogs}
            accessibilityRole="button"
            accessibilityLabel="View interaction logs"
          >
            <Text style={[styles.settingsMenuOptionText, { fontSize: Math.round(16 * uiScale) }]}>View Logs</Text>
          </Pressable>

          <View
            style={[
              styles.settingsRadiusCard,
              styles.settingsMenuOptionSpaced,
              {
                borderRadius: Math.round(12 * uiScale),
                paddingHorizontal: Math.round(14 * uiScale),
                paddingVertical: Math.round(12 * uiScale),
              },
            ]}
          >
            <View style={styles.settingsRadiusHeaderRow}>
              <Text style={[styles.settingsMenuOptionText, { fontSize: Math.round(16 * uiScale) }]}>
                Room Detection Range
              </Text>
              <Text style={[styles.settingsRadiusValue, { fontSize: Math.round(14 * uiScale) }]}>
                {roomDetectionRadiusLabel}
              </Text>
            </View>

            <Text style={[styles.settingsRadiusDescription, { fontSize: Math.round(13 * uiScale) }]}>
              {roomDetectionRadiusDescription}
            </Text>

            <View style={styles.settingsRadiusMeterRow}>
              {radiusSegments.map((segmentValue) => {
                const isActive = segmentValue <= roomDetectionRadius;
                return (
                  <View
                    key={segmentValue}
                    style={[
                      styles.settingsRadiusMeterSegment,
                      isActive && styles.settingsRadiusMeterSegmentActive,
                    ]}
                  />
                );
              })}
            </View>

            <View style={styles.settingsRadiusControls}>
              <Pressable
                style={[
                  styles.settingsRadiusButton,
                  roomDetectionRadius <= roomDetectionRadiusMin && styles.settingsRadiusButtonDisabled,
                ]}
                onPress={onDecreaseRoomDetectionRadius}
                disabled={roomDetectionRadius <= roomDetectionRadiusMin}
                accessibilityRole="button"
                accessibilityLabel="Make room detection range smaller"
              >
                <Text style={[styles.settingsRadiusButtonText, { fontSize: Math.round(18 * uiScale) }]}>-</Text>
              </Pressable>

              <View style={styles.settingsRadiusLabels}>
                <Text style={[styles.settingsRadiusCaption, { fontSize: Math.round(12 * uiScale) }]}>Smaller</Text>
                <Text style={[styles.settingsRadiusCaption, { fontSize: Math.round(12 * uiScale) }]}>Larger</Text>
              </View>

              <Pressable
                style={[
                  styles.settingsRadiusButton,
                  roomDetectionRadius >= roomDetectionRadiusMax && styles.settingsRadiusButtonDisabled,
                ]}
                onPress={onIncreaseRoomDetectionRadius}
                disabled={roomDetectionRadius >= roomDetectionRadiusMax}
                accessibilityRole="button"
                accessibilityLabel="Make room detection range larger"
              >
                <Text style={[styles.settingsRadiusButtonText, { fontSize: Math.round(18 * uiScale) }]}>+</Text>
              </Pressable>
            </View>
          </View>

          <Pressable
            style={[
              styles.settingsMenuOption,
              styles.settingsMenuOptionSpaced,
              {
                borderRadius: Math.round(12 * uiScale),
                paddingHorizontal: Math.round(14 * uiScale),
                paddingVertical: Math.round(12 * uiScale),
              },
            ]}
            onPress={onOpenAdminAnalytics}
            accessibilityRole="button"
            accessibilityLabel="Open admin analytics"
          >
            <Text style={[styles.settingsMenuOptionText, { fontSize: Math.round(16 * uiScale) }]}>
              Admin Analytics
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
