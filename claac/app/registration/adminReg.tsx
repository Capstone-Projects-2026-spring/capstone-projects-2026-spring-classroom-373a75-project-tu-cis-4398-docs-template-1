import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { styles } from "../../styles/registerPageStyle";
import { sendLog } from "@/utils/logger";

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
      sendLog(`SERVER RESPONSE: ${data}`);

      if (data.token) {
        await AsyncStorage.setItem("token", data.token);
        router.replace("/profile");
        console.log("Admin created:", data);
        sendLog(`Admin created: ${data}`);
      } else {
        console.log("Registration error:", data);
        sendLog(`Registration error: ${data}`);
      }
    } catch (error) {
      console.error("Error creating admin:", error);
      sendLog(`Error creating admin: ${JSON.stringify(error)}`);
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
                    router.back();
                  }}>
                <Text style={styles.buttonText}>Back</Text>
        </Pressable>
      </View>


    </View>
  );
}