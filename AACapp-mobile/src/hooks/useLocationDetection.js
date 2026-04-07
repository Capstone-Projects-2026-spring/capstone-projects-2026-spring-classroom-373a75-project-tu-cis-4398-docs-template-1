import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useCallback, useEffect, useRef } from 'react';
import { NativeModules, NativeEventEmitter, PermissionsAndroid, Platform } from 'react-native';
import { getAllRooms } from '../data/roomContexts';
import { fetchRoomsWithSuggestions, updateRoomRadius } from '../services/roomRepository';

const { BLEBeaconModule } = NativeModules;

const ROOM_RADIUS_STORAGE_KEY = 'roomDetectionRadius';
const DEFAULT_ROOM_RADIUS = 3;
const SCAN_WINDOW = 4000;

const ROOM_RADIUS_PRESETS = [
  { value: 1, label: 'Very small', description: 'Only switch rooms when the device is very close.', rssiThreshold: -75 },
  { value: 2, label: 'Small', description: 'Keeps room changes on the tighter side.', rssiThreshold: -80 },
  { value: 3, label: 'Standard', description: 'Balanced room detection range.', rssiThreshold: -85 },
  { value: 4, label: 'Large', description: 'Lets nearby rooms register from farther away.', rssiThreshold: -90 },
  { value: 5, label: 'Very large', description: 'Uses the broadest room detection range.', rssiThreshold: -95 },
];

function clampRoomRadius(value) {
  const parsed = Number.parseInt(String(value), 10);

  if (!Number.isFinite(parsed)) {
    return DEFAULT_ROOM_RADIUS;
  }

  const min = ROOM_RADIUS_PRESETS[0].value;
  const max = ROOM_RADIUS_PRESETS[ROOM_RADIUS_PRESETS.length - 1].value;
  return Math.max(min, Math.min(max, parsed));
}

export function getRoomRadiusPreset(roomRadius) {
  const clampedValue = clampRoomRadius(roomRadius);
  return (
    ROOM_RADIUS_PRESETS.find((preset) => preset.value === clampedValue) ??
    ROOM_RADIUS_PRESETS.find((preset) => preset.value === DEFAULT_ROOM_RADIUS)
  );
}

export function getRssiThresholdForRoomRadius(roomRadius) {
  return getRoomRadiusPreset(roomRadius).rssiThreshold;
}

function normalizeBeaconId(value) {
  return String(value || '').trim().toLowerCase();
}

function getConfiguredRadius(room) {
  if (!room || room.radius == null || room.radius === '') {
    return null;
  }

  const parsed = Number.parseFloat(String(room.radius));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function estimateDistance(rssi, txPower) {
  if (!Number.isFinite(rssi) || !Number.isFinite(txPower)) {
    return null;
  }

  return Math.pow(10, (txPower - rssi) / 20);
}

function roundDistance(value) {
  return Math.round(value * 100) / 100;
}

function findRoomByBeaconId(rooms, beaconId) {
  const normalizedBeaconId = normalizeBeaconId(beaconId);

  if (!normalizedBeaconId) {
    return null;
  }

  return (
    rooms.find((room) => normalizeBeaconId(room.beaconId) === normalizedBeaconId) ?? null
  );
}

async function requestBLEPermissions() {
  if (Platform.OS !== 'android') return false;

  const grants = await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
    PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
  ]);

  return Object.values(grants).every(
    (value) => value === PermissionsAndroid.RESULTS.GRANTED
  );
}

export default function useLocationDetection() {
  const [currentRoom, setCurrentRoom] = useState(null);
  const [allRooms, setAllRooms] = useState(getAllRooms);
  const [beaconDistancesByRoomId, setBeaconDistancesByRoomId] = useState({});
  const [detectionMode, setDetectionMode] = useState('manual');
  const [roomDetectionRadius, setRoomDetectionRadiusState] = useState(DEFAULT_ROOM_RADIUS);
  const [roomRadiusSaveError, setRoomRadiusSaveError] = useState('');
  const [roomRadiusSaveSuccessMessage, setRoomRadiusSaveSuccessMessage] = useState('');
  const [savingRoomRadiusId, setSavingRoomRadiusId] = useState(null);
  const allRoomsRef = useRef(allRooms);
  const hasLoadedStoredRadiusRef = useRef(false);
  const roomDetectionPreset = getRoomRadiusPreset(roomDetectionRadius);
  const rssiThreshold = roomDetectionPreset.rssiThreshold;

  useEffect(() => {
    allRoomsRef.current = allRooms;
  }, [allRooms]);

  useEffect(() => {
    let isMounted = true;

    const loadStoredRadius = async () => {
      try {
        const storedValue = await AsyncStorage.getItem(ROOM_RADIUS_STORAGE_KEY);
        if (isMounted && storedValue != null) {
          setRoomDetectionRadiusState(clampRoomRadius(storedValue));
        }
      } catch (error) {
        console.warn('[BLE] Failed to load room detection radius:', error.message);
      } finally {
        if (isMounted) {
          hasLoadedStoredRadiusRef.current = true;
        }
      }
    };

    loadStoredRadius();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hasLoadedStoredRadiusRef.current) {
      return;
    }

    AsyncStorage.setItem(ROOM_RADIUS_STORAGE_KEY, String(roomDetectionRadius)).catch((error) => {
      console.warn('[BLE] Failed to save room detection radius:', error.message);
    });
  }, [roomDetectionRadius]);

  useEffect(() => {
    let isMounted = true;

    const loadSupabaseRooms = async () => {
      try {
        const remoteRooms = await fetchRoomsWithSuggestions();
        if (!isMounted || remoteRooms.length === 0) return;

        setAllRooms(remoteRooms);
        setCurrentRoom((prev) => {
          if (!prev) return prev;
          return remoteRooms.find((room) => room.id === prev.id) ?? null;
        });
      } catch (error) {
        console.warn('[Rooms] Falling back to local room contexts:', error.message);
      }
    };

    loadSupabaseRooms();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android' || !BLEBeaconModule) return;

    const windowData = { current: {} };
    let windowTimer = null;
    let listeners = [];

    const scheduleWindow = () => {
      windowTimer = setTimeout(evaluateWindow, SCAN_WINDOW);
    };

    const evaluateWindow = () => {
      const devices = windowData.current;
      const ids = Object.keys(devices);

      console.log(`\n[BLE] Window complete - ${ids.length} beacon(s)`);

      if (ids.length === 0) {
        console.log('[BLE] Nothing detected this window.');
        windowData.current = {};
        setBeaconDistancesByRoomId({});
        scheduleWindow();
        return;
      }

      let bestRoomId = null;
      let bestRSSI = -Infinity;
      const nextBeaconDistances = {};

      ids.forEach((uuid) => {
        const { distances, major, minor, rssis, txPower } = devices[uuid];
        const avg = rssis.reduce((sum, value) => sum + value, 0) / rssis.length;
        const room = findRoomByBeaconId(allRoomsRef.current, uuid);
        const radius = getConfiguredRadius(room);
        const avgDistance =
          distances.length > 0
            ? distances.reduce((sum, value) => sum + value, 0) / distances.length
            : null;
        const isInRange =
          room &&
          (radius != null && avgDistance != null
            ? avgDistance <= radius
            : avg >= rssiThreshold);
        const tag = room ? room.label : 'unknown';

        console.log(
          `[BLE] ${tag} | uuid=${uuid} major=${major} minor=${minor}` +
          ` avg=${avg.toFixed(1)}dBm n=${rssis.length}` +
          (avgDistance != null ? ` distance=${avgDistance.toFixed(2)}m` : '') +
          (radius != null ? ` radius=${radius}m` : '') +
          (Number.isFinite(txPower) ? ` tx=${txPower}` : '') +
          ` ${isInRange ? '✔' : '✖'}`
        );

        if (room && avgDistance != null) {
          nextBeaconDistances[room.id] = roundDistance(avgDistance);
        }

        if (room && isInRange && avg > bestRSSI) {
          bestRSSI = avg;
          bestRoomId = room.id;
        }
      });

      setBeaconDistancesByRoomId(nextBeaconDistances);

      if (bestRoomId) {
        const room = allRoomsRef.current.find((entry) => entry.id === bestRoomId) ?? null;
        if (room) {
          setCurrentRoom((prev) => (prev?.id === bestRoomId ? prev : room));
          setDetectionMode('bluetooth');
        }
      } else {
        console.log('[BLE] No known beacons matched the current detection range.');
      }

      windowData.current = {};
      scheduleWindow();
    };

    requestBLEPermissions().then((granted) => {
      if (!granted) {
        console.warn('[BLE] Permissions denied - falling back to manual room selection');
        return;
      }

      const emitter = new NativeEventEmitter(BLEBeaconModule);
      listeners = [
        emitter.addListener('onBeaconDetected', ({ distance, major, minor, rssi, txPower, uuid }) => {
          if (!Number.isFinite(rssi)) return;

          if (!windowData.current[uuid]) {
            windowData.current[uuid] = {
              distances: [],
              major,
              minor,
              rssis: [],
              txPower,
            };
            console.log(`[BLE] New beacon this window: uuid=${uuid} major=${major} minor=${minor}`);
          }

          windowData.current[uuid].rssis.push(rssi);

          if (Number.isFinite(txPower)) {
            windowData.current[uuid].txPower = txPower;
          }

          const nextDistance =
            Number.isFinite(distance) && distance > 0
              ? distance
              : estimateDistance(rssi, txPower);

          if (Number.isFinite(nextDistance) && nextDistance > 0) {
            windowData.current[uuid].distances.push(nextDistance);
          }
        }),
        emitter.addListener('onBeaconError', ({ message }) => {
          console.warn('[BLE]', message);
        }),
      ];

      BLEBeaconModule.startScan();
      console.log('[BLE] Scanning started');
      scheduleWindow();
    });

    return () => {
      clearTimeout(windowTimer);
      BLEBeaconModule?.stopScan();
      listeners.forEach((listener) => listener.remove());
    };
  }, [rssiThreshold]);

  const setRoomManually = useCallback((roomId) => {
    if (!roomId) {
      setCurrentRoom(null);
      return;
    }

    const match = allRoomsRef.current.find((room) => room.id === roomId) ?? null;
    setCurrentRoom(match);
  }, []);

  const setRoomDetectionRadius = useCallback((nextRadius) => {
    setRoomDetectionRadiusState(clampRoomRadius(nextRadius));
  }, []);

  const saveRoomRadius = useCallback(async (roomId, radius) => {
    setRoomRadiusSaveError('');
    setRoomRadiusSaveSuccessMessage('');
    setSavingRoomRadiusId(roomId);

    try {
      const updatedRoom = await updateRoomRadius(roomId, radius);

      setAllRooms((prevRooms) =>
        prevRooms.map((room) => (room.id === roomId ? updatedRoom : room))
      );
      setCurrentRoom((prevRoom) => (prevRoom?.id === roomId ? updatedRoom : prevRoom));
      setRoomRadiusSaveSuccessMessage(
        `Updated ${updatedRoom.label} detection radius to ${radius} m.`
      );

      return updatedRoom;
    } catch (error) {
      setRoomRadiusSaveError(error?.message || 'Failed to save beacon radius.');
      setRoomRadiusSaveSuccessMessage('');
      return null;
    } finally {
      setSavingRoomRadiusId(null);
    }
  }, []);

  const clearRoomRadiusSaveError = useCallback(() => {
    setRoomRadiusSaveError('');
    setRoomRadiusSaveSuccessMessage('');
  }, []);

  return {
    allRooms,
    beaconDistancesByRoomId,
    clearRoomRadiusSaveError,
    currentRoom,
    detectionMode,
    roomDetectionRadius,
    roomDetectionRadiusDescription: roomDetectionPreset.description,
    roomDetectionRadiusLabel: roomDetectionPreset.label,
    roomDetectionRadiusMax: ROOM_RADIUS_PRESETS[ROOM_RADIUS_PRESETS.length - 1].value,
    roomDetectionRadiusMin: ROOM_RADIUS_PRESETS[0].value,
    roomRadiusSaveError,
    roomRadiusSaveSuccessMessage,
    saveRoomRadius,
    savingRoomRadiusId,
    setRoomDetectionRadius,
    setRoomManually,
  };
}
