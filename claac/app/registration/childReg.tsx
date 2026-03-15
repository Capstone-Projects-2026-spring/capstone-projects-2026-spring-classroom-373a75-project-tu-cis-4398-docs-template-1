import React, { useState, useEffect } from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { styles } from "../../styles/registerPageStyle";
import AsyncStorage from "@react-native-async-storage/async-storage";
import RNPickerSelect from "react-native-picker-select";

export default function ChildRegisterScreen() {
  const [username, setName] = useState("");
  const [password, setPassword] = useState("");
  const [guardian, setGuardian] = useState("");
  const [admins, setAdmins] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/admins/");
        const data = await response.json();
        setAdmins(data);
      } catch (error) {
        console.error("Error fetching admins:", error);
      }
    };

    fetchAdmins();
  }, []);

  const createChild = async () => {

    try {

      const response = await fetch("http://127.0.0.1:8000/api/register/child/", { //run server from backend folder using 'python manage.py runserver'
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: username,
          guardian_id: guardian, //create new parameter for guardian in backend and frontend
          password: password,
          role: "child"
        })
      });

      const data = await response.json();
      console.log("SERVER RESPONSE:", data);
      if (data.token) {
        await AsyncStorage.setItem("token", data.token);
        router.replace("/profile");
        console.log("Child created:", data);
      } else {
        console.log("Registration error:", data);
      }
    } catch (error) {
      console.error("Error creating child:", error);
    } 

  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Create Child Account</Text>

      <TextInput
        style={styles.input}
        placeholder="Child Name"
        onChangeText={setName}
      />

      <View style={{ zIndex: 1000, width: "100%", elevation: 5 }}>
      <RNPickerSelect
        onValueChange={(value) => setGuardian(value)}
        items={admins.map((admin) => ({ label: admin.username, value: admin.id }))}
        placeholder={{ label: "Select Guardian", value: null }}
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
      </View>

      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        onChangeText={setPassword}
      />

      <Pressable
        style={styles.button}
        onPress={createChild}
      >
        <Text style={styles.buttonText}>Create Account</Text>
      </Pressable>

    </View>
  );
}
