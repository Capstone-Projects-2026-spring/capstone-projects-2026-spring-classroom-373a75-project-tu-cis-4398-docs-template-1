import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../styles/ProfileStyle";
import { useRouter } from "expo-router";
import { useLocalSearchParams } from "expo-router";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";

const Tab = createMaterialTopTabNavigator();

import AdminProfile from "./profiles/AdminProfile";
import ChildProfile from "./profiles/ChildProfile";
import GuestProfile from "./profiles/GuestProfile";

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
      const response = await fetch("https://caprifoliaceous-dessie-postpositively.ngrok-free.dev/api/profile/", {
        headers: {
          Authorization: `Token ${token}`
        }
      });

      const data = await response.json();
      console.log("PROFILE DATA:", data);
      setUser(data);
    } catch {
      setUser(null);
    }
  };
  if (user === undefined) return <Text>Loading...</Text>;

  if (user === null) return <GuestProfile />;

  const AdminProfileAny: any = AdminProfile;
  const ChildProfileAny: any = ChildProfile;

  return (
      <Tab.Navigator>
  
        <Tab.Screen name="Adult">
          {() => user.role === "admin" ?
          (<AdminProfileAny 
          user={user}
          selectedChild = {selectedChild}
          setSelectedChild = {setSelectedChild}
          setUser={setUser}
          />
          ):( <GuestProfile />
          )}
        </Tab.Screen>
  
        <Tab.Screen name="Child">
          {() => (<ChildProfileAny 
            user={user}
            selectedChild = {selectedChild}
          />
          )}
        </Tab.Screen>
      </Tab.Navigator>
    );
  }