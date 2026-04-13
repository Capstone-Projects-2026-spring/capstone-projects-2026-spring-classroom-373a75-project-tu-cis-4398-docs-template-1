import { sendLog } from "@/utils/logger";
import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { styles } from "../../styles/loginPageStyle";

export default function AdminRegisterScreen() {

  const [username, setName] = useState("");
  const [validUsername, setValidUsername] = useState(false);
  const [touchUsername, setTouchUsername] = useState(false);

  const [email, setEmail] = useState("");
  const [validEmail, setValidEmail] = useState(false);
  const [touchEmail, setTouchEmail] = useState(false);

  const [password, setPassword] = useState("");
  const [validPassword, setValidPassword] = useState(false);
  const [touchPassword, setTouchPassword] = useState(false);

  const router = useRouter();

  const PWD_REGEX = /^^(?=.*[a-zA-Z])(?=.*[0-9]).{8,24}$$/;
  const EMAIL_REGEX = /^[a-zA-Z0-9._]+@(?:[a-zA-Z0-9]+\.)+[A-Za-z]+$/;

  useEffect(() => {
    setValidEmail(EMAIL_REGEX.test(email)); //check if email is valid
  }, [email]);

  useEffect(() => {
    setValidPassword(PWD_REGEX.test(password)); //check if password is valid
  }, [password]);

  useEffect(() => {
    setValidUsername(username.length > 0); //check if username is valid
  }, [username]);

  const createAdmin = async () => {

    if (!validEmail || !validPassword || !validUsername) {
      if (!validEmail && !validPassword && !validUsername) {
        alert("Invalid email format, password must be 8-24 characters and include letters and numbers, and username cannot be empty");
      }
      else if (!validEmail && !validPassword) {
        alert("Invalid email format and password must be 8-24 characters and include letters and numbers");
      }
      else if (!validEmail && !validUsername) {
        alert("Invalid email format and username cannot be empty");
      }
      else if (!validPassword && !validUsername) {
        alert("Password must be 8-24 characters and include letters and numbers, and username cannot be empty");
      }
      else if (!validEmail) {
        alert("Invalid email format");
      }
      else if (!validPassword) {
        alert("Password must be 8-24 characters and include letters and numbers");
      }
      else {
        alert("Username cannot be empty");
      }
      return;
    }
    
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
      alert("Failed to create admin account. Please try again.");
      //sendLog(`Error creating admin: ${JSON.stringify(error)}`);
    } 

  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Create Administrator Account</Text>

      <TextInput
        style={styles.input}
        placeholder="Full Name"
        placeholderTextColor="#888"
        onChangeText={setName}
        onFocus={() => setTouchUsername(true)}
      />
      {touchUsername && !validUsername && (
        <Text style={styles.errorText}>Username cannot be empty</Text>
      )}

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#888"
        onChangeText={setEmail}
        onFocus={() => setTouchEmail(true)}
      />
      {touchEmail && !validEmail && (
        <Text style={styles.errorText}>Invalid email format</Text>
      )}

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#888"
        secureTextEntry
        onChangeText={setPassword}
        onFocus={() => setTouchPassword(true)}
      />
      {touchPassword && !validPassword && (
        <Text style={styles.errorText}>Password must be 8-24 characters and include letters and numbers</Text>
      )}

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