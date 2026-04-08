import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useLocationDetection, {
  getRssiThresholdForRoomRadius,
  getRoomRadiusPreset,
} from '../src/hooks/useLocationDetection';

const mockRooms = [
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'living_room', label: 'Living Room' },
];

jest.mock('../src/data/roomContexts', () => ({
  getAllRooms: jest.fn(() => mockRooms),
  getRoomByBeaconId: jest.fn(),
}));

jest.mock('../src/services/roomRepository', () => ({
  fetchRoomsWithSuggestions: jest.fn(async () => []),
  updateRoomRadius: jest.fn(async (roomId, radius) => ({ id: roomId, label: 'Kitchen', radius })),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => null),
}));

describe('useLocationDetection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('initial state has no current room', () => {
    const { result } = renderHook(() => useLocationDetection());

    expect(result.current.currentRoom).toBeNull();
  });

  test('detectionMode is "manual"', () => {
    const { result } = renderHook(() => useLocationDetection());

    expect(result.current.detectionMode).toBe('manual');
  });

  test('allRooms returns all room definitions from the data layer', () => {
    const { result } = renderHook(() => useLocationDetection());

    expect(result.current.allRooms).toEqual(mockRooms);
  });

  test('setRoomManually sets the current room by matching ID', () => {
    const { result } = renderHook(() => useLocationDetection());

    act(() => result.current.setRoomManually('kitchen'));

    expect(result.current.currentRoom).toEqual({ id: 'kitchen', label: 'Kitchen' });
  });

  test('setRoomManually switches between rooms correctly', () => {
    const { result } = renderHook(() => useLocationDetection());

    act(() => result.current.setRoomManually('kitchen'));
    expect(result.current.currentRoom.id).toBe('kitchen');

    act(() => result.current.setRoomManually('bedroom'));
    expect(result.current.currentRoom.id).toBe('bedroom');
  });

  test('setRoomManually with an unknown ID sets currentRoom to null', () => {
    const { result } = renderHook(() => useLocationDetection());

    act(() => result.current.setRoomManually('nonexistent_room'));

    expect(result.current.currentRoom).toBeNull();
  });

  test('setRoomManually with null clears the current room', () => {
    const { result } = renderHook(() => useLocationDetection());

    act(() => result.current.setRoomManually('kitchen'));
    expect(result.current.currentRoom).not.toBeNull();

    act(() => result.current.setRoomManually(null));
    expect(result.current.currentRoom).toBeNull();
  });

  test('setRoomManually does not throw for any input', () => {
    const { result } = renderHook(() => useLocationDetection());

    expect(() => {
      act(() => result.current.setRoomManually(undefined));
      act(() => result.current.setRoomManually(''));
      act(() => result.current.setRoomManually(null));
    }).not.toThrow();
  });

  test('defaults room detection radius to the standard preset', () => {
    const { result } = renderHook(() => useLocationDetection());

    expect(result.current.roomDetectionRadius).toBe(3);
    expect(result.current.roomDetectionRadiusLabel).toBe('Standard');
    expect(result.current.roomDetectionRadiusDescription).toBe('Balanced room detection range.');
  });

  test('loads the saved room detection radius from storage', async () => {
    AsyncStorage.getItem.mockResolvedValueOnce('5');

    const { result } = renderHook(() => useLocationDetection());

    await waitFor(() => {
      expect(result.current.roomDetectionRadius).toBe(5);
    });

    expect(result.current.roomDetectionRadiusLabel).toBe('Very large');
  });

  test('setRoomDetectionRadius clamps to the supported range and persists it', async () => {
    const { result } = renderHook(() => useLocationDetection());

    await waitFor(() => {
      expect(AsyncStorage.getItem).toHaveBeenCalled();
    });

    act(() => result.current.setRoomDetectionRadius(99));

    expect(result.current.roomDetectionRadius).toBe(5);

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('roomDetectionRadius', '5');
    });
  });

  test('room radius presets map to weaker RSSI thresholds as radius grows', () => {
    expect(getRoomRadiusPreset(1).label).toBe('Very small');
    expect(getRssiThresholdForRoomRadius(1)).toBe(-75);
    expect(getRssiThresholdForRoomRadius(3)).toBe(-85);
    expect(getRssiThresholdForRoomRadius(5)).toBe(-95);
  });

  test('saveRoomRadius updates the active room list immediately after a successful save', async () => {
    const { result } = renderHook(() => useLocationDetection());

    await waitFor(() => {
      expect(AsyncStorage.getItem).toHaveBeenCalled();
    });

    let savedRoom;
    await act(async () => {
      savedRoom = await result.current.saveRoomRadius('kitchen', 2.5);
    });

    expect(savedRoom.radius).toBe(2.5);
    expect(result.current.allRooms.find((room) => room.id === 'kitchen')?.radius).toBe(2.5);
  });
});
