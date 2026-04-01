import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View, Image } from "react-native";
import { styles } from "../../styles/ProfileStyle";
import { useRouter } from "expo-router";
import { useLocalSearchParams } from "expo-router";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Grid from "./gridDisplay";

const Tab = createBottomTabNavigator();;

import AdminProfile from "../profiles/AdminProfile";
import ChildProfile from "../profiles/ChildProfile";
import GuestProfile from "../profiles/GuestProfile";
import { sendLog } from "@/utils/logger";

export default function Profile() {

  const [user, setUser] = useState<any>(undefined);
  const [selectedChild, setSelectedChild] = useState<any>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const token = await AsyncStorage.getItem("token");

    if (!token) {
      setUser(null);
      return;
    }

    try {
      // production url - https://caprifoliaceous-dessie-postpositively.ngrok-free.dev/api/profile/
      const response = await fetch("http://localhost:8000/api/profile/", {
        headers: {
          Authorization: `Token ${token}`
        }
      });

      const data = await response.json();
      console.log("PROFILE DATA:", data);
      sendLog(`PROFILE DATA: ${JSON.stringify(data)}`);
      setUser(data);
    } catch {
      setUser(null);
    }
  };
  if (user === undefined) return <Text>Loading...</Text>;

  if (user === null) return <GuestProfile />;

  const AdminProfileAny: any = AdminProfile;

  return (
    <Tab.Navigator initialRouteName="Profile">
      <Tab.Screen
        name="Grid Display"
        children={() => (
          <Grid
            selectedChild={selectedChild}
          />
        )}
        options={{
          tabBarIcon: () => (
            <Image
              source={require("../../assets/images/gridIcon.png")}
              style={styles.navtab}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        children={() => (
          <AdminProfile
            user={user}
            selectedChild={selectedChild}
            setSelectedChild={setSelectedChild}
            setUser={setUser}
          />
        )}
        options={{
          tabBarIcon: () => (
            <Image
              source={require("../../assets/images/profileIcon.png")}
              style={styles.navtab}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
  }