import AsyncStorage from "@react-native-async-storage/async-storage";
import { buildApiUrl } from "@/utils/api";

const GUEST_ID_STORAGE_KEY = "guestId";
const TOKEN_STORAGE_KEY = "token";

function createGuestId(): string {
  return `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

async function getGuestId(): Promise<string> {
  const existingGuestId = await AsyncStorage.getItem(GUEST_ID_STORAGE_KEY);

  if (existingGuestId) {
    return existingGuestId;
  }

  const newGuestId = createGuestId();
  await AsyncStorage.setItem(GUEST_ID_STORAGE_KEY, newGuestId);
  return newGuestId;
}

export async function logAppEvent(eventLabel: string, eventType: string): Promise<void> {
  const trimmedEventLabel = eventLabel.trim();
  const trimmedEventType = eventType.trim();

  if (!trimmedEventLabel || !trimmedEventType) {
    return;
  }

  try {
    const [guestId, token] = await Promise.all([
      getGuestId(),
      AsyncStorage.getItem(TOKEN_STORAGE_KEY),
    ]);

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers.Authorization = `Token ${token}`;
    }

    const response = await fetch(buildApiUrl("/logs/app-events/"), {
      method: "POST",
      headers,
      body: JSON.stringify({
        eventLabel: trimmedEventLabel,
        eventType: trimmedEventType,
        guestId,
      }),
    });

    if (!response.ok) {
      throw new Error(`App event logging failed with status ${response.status}`);
    }
  } catch (error) {
    console.error("Failed to log app event:", error);
  }
}
