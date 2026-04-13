import { sendLog } from "@/utils/logger";
import { useLocalSearchParams } from "expo-router";

export default function EditChildProfile() {

  const { childId } = useLocalSearchParams();

  console.log("Editing child:", childId);
  sendLog(`Editing child: ${childId}`);

}