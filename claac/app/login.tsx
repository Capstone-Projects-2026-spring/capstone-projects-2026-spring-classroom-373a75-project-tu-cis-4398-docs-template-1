import React, { useState } from "react";
import { Text, View, Pressable, TextInput } from "react-native";
import { styles } from "../styles/loginPageStyle";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { buildApiUrl } from "@/utils/api";
import { logAppEvent } from "@/utils/logging";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const router = useRouter();

  const login = async () => {
    try {
      await logAppEvent("login_submit", "auth_attempt");

      const response = await fetch(buildApiUrl("/login/admin/"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      const data = await response.json();

      if (data.token) {
        await AsyncStorage.setItem("token", data.token);
        await logAppEvent("login_success", "auth_result");
        router.replace("/profile");
      } else {
        await logAppEvent("login_invalid_credentials", "auth_result");
        alert("Invalid login");
      }

    } catch (error) {
      void logAppEvent("login_request_failed", "auth_result");
      console.error("Login error:", error);
    }
  };
  return (
    <View style={styles.container}>

      <Text style={styles.title}>Login</Text>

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

      <Pressable
        style={styles.registerButton}
        onPress={() => {
          void logAppEvent("login_open_register", "navigation");
          router.replace("/registration/register");
        }}
      >
        <Text style={styles.registerButtonText}>
          Do not have an account? Register
        </Text>
      </Pressable>

      <View style={styles.buttonContainer}>
        <Pressable
          style={styles.loginButton}
          onPress={login}
        >
          <Text style={styles.loginButtonText}>Login</Text>
        </Pressable>

        <Pressable
          style={styles.loginButton}
          onPress={() => {
            void logAppEvent("login_go_back", "navigation");
            router.back();
          }}
        >
          <Text style={styles.loginButtonText}>Back</Text>
        </Pressable>
      </View>

    </View>
  );
}
