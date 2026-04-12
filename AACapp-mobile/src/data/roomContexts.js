/**
 * Room-specific AAC word/phrase suggestions.
 *
 * Each key is a room identifier that will eventually map to a
 * Bluetooth beacon UUID.  The `beaconId` field is a placeholder
 * for the real UUID that will be programmed into the physical beacon.
 *
 * When Bluetooth is wired up, the app will detect a beacon,
 * look up the matching room by `beaconId`, and load its suggestions.
 *
 * NOTE: `emoji` has been removed from suggestion objects.
 * Pictograms are now fetched automatically from the ARASAAC API
 * using each suggestion's `label` as the search keyword.
 * See: hooks/usePictogram.js
 *
 * Room-level `arasaacId` can be set to pin a specific pictogram in RoomSelector.
 * If omitted, RoomSelector falls back to searching by room label.
 */

const ROOM_CONTEXTS = {
  kitchen: {
    id: 'kitchen',
    label: 'Kitchen',
    emoji: '🍳',
    arasaacId: 33070,
    color: '#FF9F43',
    beaconId: '76D7F666-AACE-885B-1380-B2AE724EA4A1', // placeholder – replace with real UUID
    suggestions: [
      { label: 'Hungry' },
      { label: 'Thirsty' },
      { label: 'Eat', arasaacId: '6456' },
      { label: 'Drink', arasaacId: '6061' },
      { label: 'Water', arasaacId: '2248' },
      { label: 'Snack' },
      { label: 'Cook' },
      { label: 'Hot', arasaacId: '2300' },
      { label: 'Cold' },
      { label: 'More' },
      { label: 'All done' },
      { label: 'Help' },
    ],
  },

  bathroom: {
    id: 'bathroom',
    label: 'Bathroom',
    emoji: '🚿',
    arasaacId: 15905,
    color: '#54A0FF',
    beaconId: '7777772E-6B6B-6D63-6E2E-636F6D000002',
    rssiThreshold: -60,
    suggestions: [
      { label: 'Toilet' },
      { label: 'Wash hands' },
      { label: 'Brush teeth' },
      { label: 'Shower' },
      { label: 'Towel' },
      { label: 'Help' },
      { label: 'All done' },
      { label: 'Wait' },
      { label: 'Privacy' },
    ],
  },

  bedroom: {
    id: 'bedroom',
    label: 'Bedroom',
    emoji: '🛏️',
    arasaacId: 33068,
    color: '#5F27CD',
    beaconId: '7777772E-6B6B-6D63-6E2E-636F6D000001',
    rssiThreshold: -65,
    suggestions: [
      { label: 'Tired' },
      { label: 'Drink', arasaacId: '6061' },
      { label: 'Wake up' },
      { label: 'Blanket' },
      { label: 'Light on', arasaacId: '8103' },   // ⚠️ wrong pictogram? add: arasaacId: XXXXX
      { label: 'Light off', arasaacId: '8027' },  // ⚠️ wrong pictogram? add: arasaacId: XXXXX
      { label: 'Read' },
      { label: 'Music' },
      { label: 'Quiet' },
      { label: 'Help' },
      { label: 'Scared' },
      { label: 'Hug' },
    ],
  },

  livingRoom: {
    id: 'livingRoom',
    label: 'Living Room',
    emoji: '🛋️',
    arasaacId: 33074,
    color: '#10AC84',
    beaconId: '6E4DF426-8278-4B65-94BA-EC2242693DAA',
    rssiThreshold: -72,
    suggestions: [
      { label: 'Watch TV' },
      { label: 'Play' },
      { label: 'Music' },
      { label: 'Sit' },
      { label: 'Relax', arasaacId: '2571'}, 
      { label: 'Talk' },
      { label: 'Snack' },
      { label: 'Read' },
      { label: 'Loud' },
      { label: 'Quiet' },
      { label: 'Together' },
      { label: 'Help' },
    ],
  },

  classroom: {
    id: 'classroom',
    label: 'Classroom',
    emoji: '🏫',
    arasaacId: 33072,
    color: '#EE5A24',
    beaconId: '426C7565-4368-6172-6D42-6561636F6E01',
    rssiThreshold: -68,
    suggestions: [
      { label: 'Teacher' },
      { label: 'Question' },
      { label: 'Help' },
      { label: 'Yes' },
      { label: 'No', arasaacId: '5526' },
      { label: 'Read' },
      { label: 'Write' },
      { label: 'Listen' },
      { label: 'Break' },
      { label: 'Bathroom',arasaacId: '38625' },
      { label: 'Done' },
      { label: 'More time', arasaacId: '11359' },
    ],
  },

  outside: {
    id: 'outside',
    label: 'Outside',
    emoji: '🌳',
    arasaacId: 33064,
    color: '#2ECC71',
    beaconId: '426C7565-4368-6172-6D42-6561636F6E02',
    rssiThreshold: -80,
    suggestions: [
      { label: 'Walk', arasaacId: '6044' },
      { label: 'Run', arasaacId: '6465' },
      { label: 'Play' },
      { label: 'Swing' },
      { label: 'Hot', arasaacId: '2300' },
      { label: 'Cold' },
      { label: 'Water', arasaacId: '2248' },
      { label: 'Go home' },
      { label: 'Stop' },
      { label: 'Look' },
      { label: 'Fun' },
      { label: 'Help' },
    ],
  },
};

/**
 * Look up a room context by its beacon UUID.
 * This is the function Bluetooth detection will call.
 */
export function getRoomByBeaconId(beaconId) {
  return (
    Object.values(ROOM_CONTEXTS).find((r) => r.beaconId === beaconId) || null
  );
}

function normalizeRoomKey(value) {
  return String(value || '').trim().toLowerCase();
}

export function getRoomByLabel(label) {
  const normalizedLabel = normalizeRoomKey(label);

  if (!normalizedLabel) {
    return null;
  }

  return (
    Object.values(ROOM_CONTEXTS).find((room) => {
      return (
        normalizeRoomKey(room.label) === normalizedLabel ||
        normalizeRoomKey(room.id) === normalizedLabel
      );
    }) || null
  );
}

function normalizeBeaconText(value) {
  return String(value || '').trim().toLowerCase();
}

function normalizeBeaconNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  const parsed = Number.parseInt(String(value || ''), 10);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Match a scanned BLE device to a room by beaconId (device ID or iBeacon UUID)
 * and optional major/minor.
 */
export function getRoomByBeaconDevice(device) {
  if (!device) return null;

  const id = normalizeBeaconText(device.id);
  const iBeaconId = normalizeBeaconText(device.iBeacon?.uuid || device.iBeaconUuid);
  const iBeaconMajor = normalizeBeaconNumber(device.iBeacon?.major ?? device.iBeaconMajor);
  const iBeaconMinor = normalizeBeaconNumber(device.iBeacon?.minor ?? device.iBeaconMinor);

  return (
    Object.values(ROOM_CONTEXTS).find((room) => {
      const roomBeaconIdForIBeacon = normalizeBeaconText(room.beaconId);
      const roomBeaconMajor = normalizeBeaconNumber(room.beaconMajor);
      const roomBeaconMinor = normalizeBeaconNumber(room.beaconMinor);

      if (roomBeaconIdForIBeacon && iBeaconId && roomBeaconIdForIBeacon === iBeaconId) {
        const majorMatches = roomBeaconMajor == null || roomBeaconMajor === iBeaconMajor;
        const minorMatches = roomBeaconMinor == null || roomBeaconMinor === iBeaconMinor;
        if (majorMatches && minorMatches) {
          return true;
        }
      }

      const roomBeaconId = normalizeBeaconText(room.beaconId);
      if (roomBeaconId && id && roomBeaconId === id) {
        return true;
      }

      return false;
    }) || null
  );
}

/**
 * Return every available room (used by the manual room picker).
 */
export function getAllRooms() {
  return Object.values(ROOM_CONTEXTS);
}

export default ROOM_CONTEXTS;