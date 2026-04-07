import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import styles from '../styles/appStyles';

const RADIUS_STEP = 0.5;
const MIN_RADIUS = 0.5;

function roundRadius(value) {
  return Math.round(value * 10) / 10;
}

function formatRadius(value) {
  if (!Number.isFinite(value) || value <= 0) {
    return 'Not set';
  }

  return `${roundRadius(value)} m`;
}

function formatDetectedDistance(value) {
  if (!Number.isFinite(value) || value <= 0) {
    return 'Unavailable';
  }

  return `${roundRadius(value)} m`;
}

function normalizeRadius(value) {
  const parsed = Number.parseFloat(String(value));
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return MIN_RADIUS;
  }

  return roundRadius(Math.max(MIN_RADIUS, parsed));
}

function BeaconRoomCard({
  detectedDistance,
  draftValue,
  isSaving,
  room,
  uiScale,
  onDecrease,
  onIncrease,
  onSave,
}) {
  return (
    <View style={styles.adminBeaconCard}>
      <View style={styles.adminBeaconCardHeader}>
        <Text style={[styles.logEntryTitle, { fontSize: Math.round(16 * uiScale) }]}>
          {room.label}
        </Text>
        <Text style={[styles.analyticsSubtitle, { fontSize: Math.round(12 * uiScale) }]}>
          {room.beaconId ?? 'No beacon linked'}
        </Text>
      </View>

      <View style={styles.adminBeaconValueWrap}>
        <Text style={[styles.adminBeaconValue, { fontSize: Math.round(28 * uiScale) }]}>
          {formatRadius(draftValue)}
        </Text>
        <Text style={[styles.analyticsSubtitle, { fontSize: Math.round(13 * uiScale) }]}>
          Current detected distance: {formatDetectedDistance(detectedDistance)}
        </Text>
        <Text style={[styles.settingsRadiusDescription, { fontSize: Math.round(13 * uiScale) }]}>
          Treat this room as in range when the beacon distance is at or below this value.
        </Text>
      </View>

      <View style={styles.adminBeaconStepperRow}>
        <Pressable
          style={styles.adminBeaconStepButton}
          onPress={() => onDecrease(room.id)}
          disabled={isSaving || draftValue <= MIN_RADIUS}
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${room.label} beacon radius`}
        >
          <Text style={styles.adminBeaconStepButtonText}>-</Text>
        </Pressable>

        <View style={styles.adminBeaconStepLabels}>
          <Text style={styles.settingsRadiusCaption}>Smaller</Text>
          <Text style={styles.settingsRadiusCaption}>Larger</Text>
        </View>

        <Pressable
          style={styles.adminBeaconStepButton}
          onPress={() => onIncrease(room.id)}
          disabled={isSaving}
          accessibilityRole="button"
          accessibilityLabel={`Increase ${room.label} beacon radius`}
        >
          <Text style={styles.adminBeaconStepButtonText}>+</Text>
        </Pressable>
      </View>

      <Pressable
        style={[
          styles.logsExportButton,
          styles.adminBeaconSaveButtonFull,
          isSaving ? styles.logsExportButtonDisabled : null,
        ]}
        onPress={() => onSave(room)}
        disabled={isSaving}
        accessibilityRole="button"
        accessibilityLabel={`Save ${room.label} beacon radius`}
      >
        <Text style={styles.logsExportButtonText}>
          {isSaving ? 'Saving...' : 'Save Radius'}
        </Text>
      </Pressable>
    </View>
  );
}

export default function AdminBeaconRadiusModal({
  beaconDistancesByRoomId,
  visible,
  rooms,
  errorMessage,
  successMessage,
  savingRoomId,
  onClose,
  onSaveRoomRadius,
  uiScale = 1,
}) {
  const [drafts, setDrafts] = useState({});
  const beaconRooms = useMemo(
    () => rooms.filter((room) => room.beaconId),
    [rooms]
  );
  const androidStatusBarInset = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0;
  const topPadding = 10 + androidStatusBarInset;

  useEffect(() => {
    if (!visible) {
      return;
    }

    setDrafts(
      beaconRooms.reduce((nextDrafts, room) => {
        nextDrafts[room.id] = normalizeRadius(room.radius);
        return nextDrafts;
      }, {})
    );
  }, [beaconRooms, visible]);

  const handleStep = (roomId, delta) => {
    setDrafts((prev) => ({
      ...prev,
      [roomId]: normalizeRadius((prev[roomId] ?? MIN_RADIUS) + delta),
    }));
  };

  const handleSave = async (room) => {
    await onSaveRoomRadius(room.id, normalizeRadius(drafts[room.id]));
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <SafeAreaView style={styles.logsModalSafeArea}>
        <View style={[styles.logsModalContainer, { paddingTop: topPadding }]}>
          <View style={styles.logsHeaderRow}>
            <View style={styles.adminBeaconHeaderCopy}>
              <Text style={styles.logsTitle}>Beacon Radii</Text>
              <Text style={styles.analyticsSubtitle}>
                Set each room beacon's detection radius in meters.
              </Text>
            </View>
            <Pressable style={styles.logsCloseButton} onPress={onClose}>
              <Text style={styles.logsCloseButtonText}>Close</Text>
            </Pressable>
          </View>

          {successMessage ? (
            <Text style={styles.adminAccessSuccessText}>{successMessage}</Text>
          ) : null}

          {errorMessage ? (
            <Text style={styles.adminAccessErrorText}>{errorMessage}</Text>
          ) : null}

          {beaconRooms.length === 0 ? (
            <View style={styles.logsEmptyState}>
              <Text style={styles.logsEmptyText}>No beacon-linked rooms found.</Text>
            </View>
          ) : (
            <FlatList
              data={beaconRooms}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.logsListContent}
              renderItem={({ item }) => (
                <BeaconRoomCard
                  detectedDistance={beaconDistancesByRoomId[item.id]}
                  room={item}
                  draftValue={drafts[item.id] ?? MIN_RADIUS}
                  isSaving={savingRoomId === item.id}
                  uiScale={uiScale}
                  onDecrease={(roomId) => handleStep(roomId, -RADIUS_STEP)}
                  onIncrease={(roomId) => handleStep(roomId, RADIUS_STEP)}
                  onSave={handleSave}
                />
              )}
            />
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}
