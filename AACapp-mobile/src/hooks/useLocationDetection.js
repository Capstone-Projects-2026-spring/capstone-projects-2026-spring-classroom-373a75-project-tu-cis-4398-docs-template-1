// import { useState, useCallback, useEffect, useRef } from 'react';
// import { NativeModules, NativeEventEmitter, PermissionsAndroid, Platform } from 'react-native';
// import { getAllRooms } from '../data/roomContexts';
// import { fetchRoomsWithSuggestions } from '../services/roomRepository';

// const { BLEBeaconModule } = NativeModules;

// const BEACON_ROOM_MAP = [
//   { major: 1, minor: 1, roomId: 'bedroom' },
//   { major: 1, minor: 2, roomId: 'kitchen' },
//   { major: 1, minor: 3, roomId: 'bathroom' },
//   { major: 1, minor: 4, roomId: 'living_room' },
// ];

// const RSSI_THRESHOLD = -80;

// function beaconToRoomId(major, minor, rssi) {
//   if (rssi < RSSI_THRESHOLD) return null;
//   return BEACON_ROOM_MAP.find(
//     (e) => e.major === major && e.minor === minor
//   )?.roomId ?? null;
// }

// async function requestBLEPermissions() {
//   if (Platform.OS !== 'android') return false;
//   const grants = await PermissionsAndroid.requestMultiple([
//     PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
//     PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
//     PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
//   ]);
//   return Object.values(grants).every(
//     (v) => v === PermissionsAndroid.RESULTS.GRANTED
//   );
// }

// export default function useLocationDetection() {
//   const [currentRoom, setCurrentRoom] = useState(null);
//   const [allRooms, setAllRooms]       = useState(getAllRooms);
//   const [detectionMode, setDetectionMode] = useState('manual');
//   const allRoomsRef = useRef(allRooms);

//   // Keep ref in sync so BLE callback always sees latest rooms
//   useEffect(() => { allRoomsRef.current = allRooms; }, [allRooms]);

//   // ── Load rooms from Supabase ──────────────────────────────────────
//   useEffect(() => {
//     let isMounted = true;
//     const loadSupabaseRooms = async () => {
//       try {
//         const remoteRooms = await fetchRoomsWithSuggestions();
//         if (!isMounted || remoteRooms.length === 0) return;
//         setAllRooms(remoteRooms);
//         setCurrentRoom((prev) => {
//           if (!prev) return prev;
//           return remoteRooms.find((r) => r.id === prev.id) ?? null;
//         });
//       } catch (error) {
//         console.warn('[Rooms] Falling back to local room contexts:', error.message);
//       }
//     };
//     loadSupabaseRooms();
//     return () => { isMounted = false; };
//   }, []);

//   // ── BLE beacon scanning (Android only) ───────────────────────────
//   useEffect(() => {
//     if (Platform.OS !== 'android' || !BLEBeaconModule) return;

//     let listeners = [];

//     requestBLEPermissions().then((granted) => {
//       if (!granted) {
//         console.warn('[BLE] Permissions denied — falling back to manual room selection');
//         return;
//       }

//       const emitter = new NativeEventEmitter(BLEBeaconModule);
//       listeners = [
//         emitter.addListener('onBeaconDetected', ({ major, minor, rssi }) => {
//           const roomId = beaconToRoomId(major, minor, rssi);
//           if (!roomId) return;
//           const room = allRoomsRef.current.find((r) => r.id === roomId) ?? null;
//           if (room) {
//             setCurrentRoom((prev) => prev?.id === roomId ? prev : room);
//             setDetectionMode('bluetooth');
//           }
//         }),
//         emitter.addListener('onBeaconError', ({ message }) => {
//           console.warn('[BLE]', message);
//         }),
//       ];

//       BLEBeaconModule.startScan();
//       console.log('[BLE] Scanning started');
//     });

//     return () => {
//       BLEBeaconModule?.stopScan();
//       listeners.forEach((l) => l.remove());
//     };
//   }, []);

//   // ── Manual override (still works for iOS + manual UI) ────────────
//   const setRoomManually = useCallback((roomId) => {
//     if (!roomId) { setCurrentRoom(null); return; }
//     const match = allRoomsRef.current.find((r) => r.id === roomId) ?? null;
//     setCurrentRoom(match);
//   }, []);

//   return { currentRoom, detectionMode, setRoomManually, allRooms };
// }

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

const RSSI_THRESHOLD = -85;
const SCAN_WINDOW    = 4000; // ms — accumulate readings, then evaluate

function beaconToRoomId(major, minor, rssi) {
  if (rssi < RSSI_THRESHOLD) return null;
  return BEACON_ROOM_MAP.find(
    (e) => e.major === major && e.minor === minor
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
    (v) => v === PermissionsAndroid.RESULTS.GRANTED
  );
}

export default function useLocationDetection() {
  const [currentRoom,    setCurrentRoom]    = useState(null);
  const [allRooms,       setAllRooms]       = useState(getAllRooms);
  const [detectionMode,  setDetectionMode]  = useState('manual');
  const allRoomsRef = useRef(allRooms);

  useEffect(() => { allRoomsRef.current = allRooms; }, [allRooms]);

  // ── Load rooms from Supabase ──────────────────────────────────────────────
  useEffect(() => {
    let isMounted = true;
    const loadSupabaseRooms = async () => {
      try {
        const remoteRooms = await fetchRoomsWithSuggestions();
        if (!isMounted || remoteRooms.length === 0) return;
        setAllRooms(remoteRooms);
        setCurrentRoom((prev) => {
          if (!prev) return prev;
          return remoteRooms.find((r) => r.id === prev.id) ?? null;
        });
      } catch (error) {
        console.warn('[Rooms] Falling back to local room contexts:', error.message);
      }
    };
    loadSupabaseRooms();
    return () => { isMounted = false; };
  }, []);

  // ── BLE beacon scanning (Android only) ───────────────────────────────────
  useEffect(() => {
    if (Platform.OS !== 'android' || !BLEBeaconModule) return;

    // { [uuid]: { rssis: number[], major: number, minor: number } }
    const windowData = { current: {} };
    let windowTimer  = null;
    let listeners    = [];

    const scheduleWindow = () => {
      windowTimer = setTimeout(evaluateWindow, SCAN_WINDOW);
    };

    const evaluateWindow = () => {
      const devices = windowData.current;
      const ids     = Object.keys(devices);

      console.log(`\n[BLE] ════ WINDOW COMPLETE — ${ids.length} beacon(s) ════`);

      if (ids.length === 0) {
        console.log('[BLE] Nothing detected this window.');
        windowData.current = {};
        scheduleWindow();
        return;
      }

      let bestUUID   = null;
      let bestRoomId = null;
      let bestRSSI   = -Infinity;

      ids.forEach((uuid) => {
        const { rssis, major, minor } = devices[uuid];
        const avg    = rssis.reduce((a, b) => a + b, 0) / rssis.length;
        const roomId = beaconToRoomId(major, minor, avg);
        const tag    = roomId ? `✅ ${roomId}` : '❓ unknown';
        console.log(
          `[BLE] ${tag} | uuid=${uuid} major=${major} minor=${minor}` +
          ` avg=${avg.toFixed(1)}dBm n=${rssis.length}`
        );
        if (roomId && avg > bestRSSI) {
          bestRSSI   = avg;
          bestUUID   = uuid;
          bestRoomId = roomId;
        }
      });

      if (bestRoomId) {
        console.log(`[BLE] 🏆 ${bestRoomId} @ ${bestRSSI.toFixed(1)}dBm`);
        const room = allRoomsRef.current.find((r) => r.id === bestRoomId) ?? null;
        if (room) {
          setCurrentRoom((prev) => prev?.id === bestRoomId ? prev : room);
          setDetectionMode('bluetooth');
        }
      } else {
        console.log('[BLE] No known beacons this window — check BEACON_ROOM_MAP');
      }

      windowData.current = {};
      scheduleWindow();
    };

    requestBLEPermissions().then((granted) => {
      if (!granted) {
        console.warn('[BLE] Permissions denied — falling back to manual room selection');
        return;
      }

      const emitter = new NativeEventEmitter(BLEBeaconModule);
      listeners = [
        emitter.addListener('onBeaconDetected', ({ uuid, major, minor, rssi }) => {
          if (rssi < RSSI_THRESHOLD) return;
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
      listeners.forEach((l) => l.remove());
    };
  }, []);

  // ── Manual override (iOS + manual UI fallback) ────────────────────────────
  const setRoomManually = useCallback((roomId) => {
    if (!roomId) { setCurrentRoom(null); return; }
    const match = allRoomsRef.current.find((r) => r.id === roomId) ?? null;
    setCurrentRoom(match);
  }, []);

  return { currentRoom, detectionMode, setRoomManually, allRooms };
}