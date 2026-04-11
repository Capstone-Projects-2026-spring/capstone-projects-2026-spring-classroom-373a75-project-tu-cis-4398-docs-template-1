import { sendLog } from "@/utils/logger";
import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { styles } from "../../styles/loginPageStyle";

export default function AdminRegisterScreen() {

  const [username, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const createAdmin = async () => {

    try {
      // production url - https://caprifoliaceous-dessie-postpositively.ngrok-free.dev/api/register/admin/
      const response = await fetch("http://localhost:8000/api/register/admin/", { //run server from backend folder using 'python manage.py runserver'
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
      console.log("SERVER RESPONSE:", data);
      //sendLog(`SERVER RESPONSE: ${JSON.stringify(data)}`);

      if (data.token) {
        await AsyncStorage.setItem("token", data.token);
        router.replace("/profile");
        console.log("Admin created:", data);
        //sendLog(`Admin created: ${JSON.stringify(data)}`);
      } else {
        console.log("Registration error:", data);
        alert(data.error || "Failed to create admin account. Please try again. An account with this email may already exist.");
      }
    } catch (error) {
      console.error("Error creating admin:", error);
      //sendLog(`Error creating admin: ${JSON.stringify(error)}`);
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
          style={styles.loginButton}
          onPress={createAdmin}
        >
          <Text style={styles.loginButtonText}>Create Account</Text>
        </Pressable>

        <Pressable style={styles.loginButton}
                  onPress={() => {
                    router.back();
                  }}>
                <Text style={styles.loginButtonText}>Back</Text>
        </Pressable>
      </View>


    </View>
  );
}