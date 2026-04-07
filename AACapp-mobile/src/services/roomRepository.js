import { supabase } from './supabaseClient';

const ROOMS_TABLE = 'rooms';

function mapLabel(link) {
  const wordLabel = Array.isArray(link.word_labels)
    ? link.word_labels[0]
    : link.word_labels;

  if (!wordLabel?.label) {
    return null;
  }

  return {
    label: wordLabel.label,
    ...(wordLabel.arasaac_id ? { arasaacId: String(wordLabel.arasaac_id) } : {}),
  };
}

function mapRoomRow(row) {
  const orderedLinks = [...(row.room_word_labels ?? [])].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  );
  const parsedRadius = Number.parseFloat(String(row.radius));

  return {
    id: row.id,
    label: row.label,
    emoji: row.emoji ?? '📍',
    color: row.color ?? '#6C63FF',
    beaconId: row.beacon_id ?? null,
    radius:
      row.radius == null || row.radius === '' || !Number.isFinite(parsedRadius)
        ? null
        : parsedRadius,
    suggestions: orderedLinks.map(mapLabel).filter(Boolean),
  };
}

const ROOM_SELECT = `
  id,
  label,
  emoji,
  color,
  beacon_id,
  radius,
  room_word_labels (
    position,
    word_labels (
      label,
      arasaac_id
    )
  )
`;

export async function fetchRoomsWithSuggestions() {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase.from(ROOMS_TABLE).select(ROOM_SELECT);

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapRoomRow).sort((a, b) => a.label.localeCompare(b.label));
}

export async function updateRoomRadius(roomId, radius) {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from(ROOMS_TABLE)
    .update({ radius })
    .eq('id', roomId)
    .select(ROOM_SELECT);

  if (error) {
    throw error;
  }

  if (!Array.isArray(data) || data.length !== 1) {
    throw new Error(
      'Unable to save beacon radius. Confirm the room exists and that Supabase row-level policies allow updates for this client.'
    );
  }

  return mapRoomRow(data[0]);
}
