import React, { useState, useEffect } from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { styles } from "../../styles/loginPageStyle";
import AsyncStorage from "@react-native-async-storage/async-storage";
import RNPickerSelect from "react-native-picker-select";
import { sendLog } from "@/utils/logger";

export default function ChildRegisterScreen() {
  const [username, setName] = useState("");
  const [guardian, setGuardian] = useState("");
  const [admins, setAdmins] = useState<any[]>([]);
  const router = useRouter();
  const params = useLocalSearchParams();

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        // production url - https://caprifoliaceous-dessie-postpositively.ngrok-free.dev/api/admins/
        const response = await fetch("http://localhost:8000/api/admins/");
        const data = await response.json();
        setAdmins(data);
      } catch (error) {
        console.error("Error fetching admins:", error);
        sendLog(`Error fetching admins: ${JSON.stringify(error)}`);
      }
    };

    fetchAdmins();

    if (params.adminId) {
      const adminId = Array.isArray(params.adminId) ? params.adminId[0] : params.adminId;
      console.log("Received adminId from params:", adminId);
      setGuardian(adminId);
    }
  }, []);

  const createChild = async () => {

    try {
      // production url - https://caprifoliaceous-dessie-postpositively.ngrok-free.dev/api/register/child/
      const response = await fetch("http://localhost:8000/api/register/child/", { //run server from backend folder using 'python manage.py runserver'
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          guardian_id: guardian,
          role: "child"
        })
      });

      const data = await response.json();
      console.log("SERVER RESPONSE:", data);
      sendLog(`SERVER RESPONSE: ${JSON.stringify(data)}`);
      if (data.user) {
        console.log("Child created successfully, token received:", data.token);
        sendLog(`Child created successfully, token received: ${data.token}`);
        router.replace("/profile");
        console.log("Child created:", data);
        sendLog(`Child created: ${JSON.stringify(data)}`);
      } else {
        console.log("Registration error:", data);
        sendLog(`Registration error: ${JSON.stringify(data)}`);
      }
    } catch (error) {
      console.error("Error creating child:", error);
      sendLog(`Error creating child: ${JSON.stringify(error)}`);
    } 

  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Create Child Account</Text>

      <TextInput
        style={styles.input}
        placeholder="Child Name"
        placeholderTextColor="#888"
        onChangeText={setName}
      />

      {/* <View style={{ zIndex: 1000, width: "100%", elevation: 5 }}>
      <RNPickerSelect
        onValueChange={(value) => { setGuardian(value); console.log("Selected Guardian:", value); }}
        items={admins.map((admin) => ({ label: admin.username, value: admin.id }))}
        placeholder={{ label: "Select Administrator", value: null }}
        style={{
          inputIOS: {
          fontSize: 16,
          paddingVertical: 12,
          paddingHorizontal: 10,
          borderWidth: 1,
          borderColor: "gray",
          borderRadius: 6,
          color: "black",
          marginBottom: 10,
          },
          inputAndroid: {
          fontSize: 16,
          paddingHorizontal: 10,
          paddingVertical: 8,
          borderWidth: 1,
          borderColor: "gray",
          borderRadius: 6,
          color: "black",},
        }}
        useNativeAndroidPickerStyle={false}
        fixAndroidTouchableBug={true}
        Icon={() => (
          <Text style={{ fontSize: 18 }}>▼</Text>
        )}
      />
      </View> */}
      <View style={styles.buttonContainer}>
        <Pressable
          style={styles.loginButton}
          onPress={createChild}
        >
          <Text style={styles.loginButtonText}>Create Account</Text>
        </Pressable>

        <Pressable
          style={styles.loginButton}
          onPress={() => router.back()}
        >
          <Text style={styles.loginButtonText}>Back</Text>
        </Pressable>
      </View>

    </View>
  );
}
