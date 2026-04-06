import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useCallback, useEffect, useRef } from 'react';
import { NativeModules, NativeEventEmitter, PermissionsAndroid, Platform } from 'react-native';
import { getAllRooms } from '../data/roomContexts';
import { fetchRoomsWithSuggestions } from '../services/roomRepository';

const { BLEBeaconModule } = NativeModules;

const BEACON_ROOM_MAP = [
  { major: 1, minor: 1, roomId: 'bedroom' },
  { major: 1, minor: 2, roomId: 'kitchen' },
  { major: 1, minor: 3, roomId: 'bathroom' },
  { major: 1, minor: 4, roomId: 'living_room' },
  { major: 3838, minor: 4949, roomId: 'classroom' },
  { major: 3839, minor: 4948, roomId: 'outside' },
];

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

function beaconToRoomId(major, minor, rssi, rssiThreshold) {
  if (rssi < rssiThreshold) return null;

  return BEACON_ROOM_MAP.find(
    (entry) => entry.major === major && entry.minor === minor
  )?.roomId ?? null;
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
  const [detectionMode, setDetectionMode] = useState('manual');
  const [roomDetectionRadius, setRoomDetectionRadiusState] = useState(DEFAULT_ROOM_RADIUS);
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
        scheduleWindow();
        return;
      }

      let bestRoomId = null;
      let bestRSSI = -Infinity;

      ids.forEach((uuid) => {
        const { rssis, major, minor } = devices[uuid];
        const avg = rssis.reduce((sum, value) => sum + value, 0) / rssis.length;
        const roomId = beaconToRoomId(major, minor, avg, rssiThreshold);
        const tag = roomId ? roomId : 'unknown';

        console.log(
          `[BLE] ${tag} | uuid=${uuid} major=${major} minor=${minor}` +
          ` avg=${avg.toFixed(1)}dBm n=${rssis.length}`
        );

        if (roomId && avg > bestRSSI) {
          bestRSSI = avg;
          bestRoomId = roomId;
        }
      });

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
        emitter.addListener('onBeaconDetected', ({ uuid, major, minor, rssi }) => {
          if (rssi < rssiThreshold) return;

          if (!windowData.current[uuid]) {
            windowData.current[uuid] = { rssis: [], major, minor };
            console.log(`[BLE] New beacon this window: uuid=${uuid} major=${major} minor=${minor}`);
          }

          windowData.current[uuid].rssis.push(rssi);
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

  return {
    allRooms,
    currentRoom,
    detectionMode,
    roomDetectionRadius,
    roomDetectionRadiusDescription: roomDetectionPreset.description,
    roomDetectionRadiusLabel: roomDetectionPreset.label,
    roomDetectionRadiusMax: ROOM_RADIUS_PRESETS[ROOM_RADIUS_PRESETS.length - 1].value,
    roomDetectionRadiusMin: ROOM_RADIUS_PRESETS[0].value,
    setRoomDetectionRadius,
    setRoomManually,
  };
}
