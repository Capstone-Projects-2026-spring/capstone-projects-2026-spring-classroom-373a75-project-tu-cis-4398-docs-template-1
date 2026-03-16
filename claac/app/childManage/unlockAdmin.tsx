import { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function UnlockAdmin() {

  const [password, setPassword] = useState("");
  const router = useRouter();

  const verifyAdmin = async () => {
    const token = await AsyncStorage.getItem("token");

    const response = await fetch("http://127.0.0.1:8000/api/unlock-admin/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`
      },
      body: JSON.stringify({ password })
    });

    const data = await response.json();

    if (data.success) {
      router.replace("/profile"); 
    } else {
      alert("Incorrect admin password");
    }
  };

  return (
    <View>

      <Text>Admin Password Required</Text>

      <TextInput
        placeholder="Enter Admin Password"
        secureTextEntry
        onChangeText={setPassword}
      />

      <Pressable onPress={verifyAdmin}>
        <Text>Unlock Admin</Text>
      </Pressable>

    </View>
  );
}