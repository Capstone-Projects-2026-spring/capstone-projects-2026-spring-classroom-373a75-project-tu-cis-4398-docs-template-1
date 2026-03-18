import { useState } from "react";
import { View, Text, TextInput, Pressable, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { styles } from "@/styles/loginPageStyle";

export default function UnlockAdmin() {

  const [password, setPassword] = useState("");
  const router = useRouter();

  const verifyAdmin = async () => {
    const token = await AsyncStorage.getItem("token");

    const response = await fetch("http://127.0.0.1:8000/api/unlock_admin/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`
      },
      body: JSON.stringify({ password:password, })
    });

    const data = await response.json();

    if (data.success) {
      router.replace("/profiles/AdminProfile"); 
    } else {
      alert("Incorrect admin password");
    }
  };

  return (
    <View>

      <Text>Admin Password Required</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter Admin Password"
        secureTextEntry
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.loginButton}onPress={verifyAdmin}>
        <Text>Unlock Admin</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.loginButton} onPress={() => router.back()}>
        <Text>Back</Text>
      </TouchableOpacity>

    </View>
  );
}