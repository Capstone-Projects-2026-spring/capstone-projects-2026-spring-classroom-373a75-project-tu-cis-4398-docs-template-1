import React, { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { buildApiUrl } from "@/utils/api";
import { styles } from "../../styles/registerPageStyle";
import { logAppEvent } from "@/utils/logging";

export default function AdminRegisterScreen() {

  const [username, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const createAdmin = async () => {
    try {
      await logAppEvent("admin_register_submit", "registration_attempt");

      const response = await fetch(buildApiUrl("/register/admin/"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: username,
          email: email,
          password: password,
          role: "admin"
        })
      });

      const data = await response.json();
      if (data.token) {
        await AsyncStorage.setItem("token", data.token);
        await logAppEvent("admin_register_success", "registration_result");
        router.replace("/profile");
      } else {
        await logAppEvent("admin_register_failed", "registration_result");
      }
    } catch (error) {
      void logAppEvent("admin_register_request_failed", "registration_result");
      console.error("Error creating admin:", error);
    }
  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Create Administrator Account</Text>

      <TextInput
        style={styles.input}
        placeholder="Full Name"
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Email"
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        onChangeText={setPassword}
      />
      <View style={styles.buttonContainer}>
        <Pressable
          style={styles.button}
          onPress={createAdmin}
        >
          <Text style={styles.buttonText}>Create Account</Text>
        </Pressable>

        <Pressable style={styles.button}
                  onPress={() => {
                    void logAppEvent("admin_register_go_back", "navigation");
                    router.back();
                  }}>
                <Text style={styles.buttonText}>Back</Text>
        </Pressable>
      </View>


    </View>
  );
}
