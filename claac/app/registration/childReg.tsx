import React, { useState, useEffect } from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { buildApiUrl } from "@/utils/api";
import { styles } from "../../styles/registerPageStyle";
import RNPickerSelect from "react-native-picker-select";
import { logAppEvent } from "@/utils/logging";

export default function ChildRegisterScreen() {
  const [username, setName] = useState("");
  const [guardian, setGuardian] = useState("");
  const [admins, setAdmins] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const response = await fetch(buildApiUrl("/admins/"));
        const data = await response.json();
        setAdmins(data);
        void logAppEvent("child_register_admins_loaded", "data_load");
      } catch (error) {
        void logAppEvent("child_register_admins_load_failed", "data_load");
        console.error("Error fetching admins:", error);
      }
    };

    fetchAdmins();
  }, []);

  const createChild = async () => {
    try {
      await logAppEvent("child_register_submit", "registration_attempt");

      const response = await fetch(buildApiUrl("/register/child/"), {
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
      if (data.user) {
        await logAppEvent("child_register_success", "registration_result");
        router.replace("/profile");
      } else {
        await logAppEvent("child_register_failed", "registration_result");
      }
    } catch (error) {
      void logAppEvent("child_register_request_failed", "registration_result");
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
      </View>

      <Pressable
        style={styles.button}
        onPress={createChild}
      >
        <Text style={styles.buttonText}>Create Account</Text>
      </Pressable>

      <Pressable
        style={styles.button}
        onPress={() => router.back()}
      >
        <Text style={styles.buttonText}>Back to Profile Page</Text>
      </Pressable>

    </View>
  );
}
