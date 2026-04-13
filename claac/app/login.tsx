import React, { useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text, View, Image, StyleSheet, Pressable, TextInput, TouchableOpacity } from "react-native";
import { styles } from "../styles/loginPageStyle";
import { Button } from "@react-navigation/elements";
import { router, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { sendLog } from "@/utils/logger";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const router = useRouter();

  const login = async () => {

    try {
      // production URL - https://caprifoliaceous-dessie-postpositively.ngrok-free.dev/api/login/admin/
      const response = await fetch("http://localhost:8000/api/login/admin/", {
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
      console.log("LOGIN RESPONSE:", data);
      sendLog(`LOGIN RESPONSE: ${JSON.stringify(data)}`);


      

      if (data.token) {
        await AsyncStorage.setItem("token", data.token);
        router.replace("/(tabs)/profile");
      } else {
        alert("Invalid login");
      }

    } catch (error) {
      console.error("Login error:", error);
      sendLog(`Login error: ${JSON.stringify(error)}`);
    }

  };
  return (
    <View style={styles.container}>

      <Text style={styles.title}>Login</Text>

      <TextInput
        testID="login-email-input"
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#888"
        onChangeText={setEmail}
      />

      <TextInput
        testID="login-password-input"
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#888"
        secureTextEntry
        onChangeText={setPassword}
      />

      <Pressable
        testID="login-register-button"
        style={styles.registerButton}
        onPress={() => router.replace("/registration/adminReg")}
      >
        <Text style={styles.registerButtonText}>
          Don't have an account? Register
        </Text>
      </Pressable>

      <View style={styles.buttonContainer}>
        <Pressable
          testID="login-button"
          style={styles.loginButton}
          onPress={login}
        >
          <Text style={styles.loginButtonText}>Login</Text>
        </Pressable>

        <Pressable style={styles.loginButton} onPress={() => router.back()}>
          <Text style={styles.loginButtonText}>Back</Text>
        </Pressable>
      </View>

    </View>
  );
}