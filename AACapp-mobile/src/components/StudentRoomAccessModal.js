import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getAllRooms } from '../data/roomContexts';

const ALL_ROOMS = getAllRooms();

export default function StudentRoomAccessModal({
  visible,
  studentProfile,
  onClose,
  onSave,
  isSaving = false,
}) {
  const initialSelectedRooms = useMemo(() => {
    if (!studentProfile?.allowedRoomIds) {
      return ALL_ROOMS.map((room) => room.id);
    }

    return studentProfile.allowedRoomIds;
  }, [studentProfile]);

  const [selectedRoomIds, setSelectedRoomIds] = useState(initialSelectedRooms);

  useEffect(() => {
    setSelectedRoomIds(initialSelectedRooms);
  }, [initialSelectedRooms, visible]);

  const toggleRoom = (roomId) => {
    setSelectedRoomIds((prev) => {
      if (prev.includes(roomId)) {
        return prev.filter((id) => id !== roomId);
      }

      return [...prev, roomId];
    });
  };

  const handleSave = async () => {
    if (!studentProfile?.id) {
      return;
    }

    if (selectedRoomIds.length === 0) {
      Alert.alert('At least one room is required', 'Please keep at least one room enabled.');
      return;
    }

    await onSave(studentProfile.id, selectedRoomIds);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Room Access</Text>
          <Text style={styles.subtitle}>
            {studentProfile?.display_name || 'Student'} can only access selected rooms.
          </Text>

          <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
            {ALL_ROOMS.map((room) => {
              const isSelected = selectedRoomIds.includes(room.id);
              return (
                <Pressable
                  key={room.id}
                  style={[styles.roomRow, isSelected && styles.roomRowActive]}
                  onPress={() => toggleRoom(room.id)}
                >
                  <Text style={[styles.roomName, isSelected && styles.roomNameActive]}>{room.label}</Text>
                  <Text style={[styles.checkmark, isSelected && styles.checkmarkActive]}>
                    {isSelected ? 'ON' : 'OFF'}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.actions}>
            <Pressable style={[styles.button, styles.cancelButton]} onPress={onClose} disabled={isSaving}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.button, styles.saveButton, isSaving && styles.disabled]}
              onPress={handleSave}
              disabled={isSaving}
            >
              <Text style={styles.saveText}>{isSaving ? 'Saving...' : 'Save'}</Text>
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
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    marginTop: 6,
    color: '#4b5563',
    marginBottom: 12,
  },
  list: {
    maxHeight: 320,
  },
  listContent: {
    gap: 8,
  },
  roomRow: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomRowActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  roomName: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '600',
  },
  roomNameActive: {
    color: '#1d4ed8',
  },
  checkmark: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6b7280',
  },
  checkmarkActive: {
    color: '#1d4ed8',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  saveButton: {
    backgroundColor: '#111827',
  },
  cancelText: {
    color: '#111827',
    fontWeight: '700',
  },
  saveText: {
    color: '#fff',
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.7,
  },
});
