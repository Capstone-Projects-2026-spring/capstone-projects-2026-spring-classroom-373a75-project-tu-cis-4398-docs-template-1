import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../styles/ProfileStyle";

import AdminProfile from "./profiles/AdminProfile";
import ChildProfile from "./profiles/ChildProfile";
import GuestProfile from "./profiles/GuestProfile";

export default function Profile() {

  const [user, setUser] = useState<any>(undefined);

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
      const response = await fetch("http://127.0.0.1:8000/api/profile/", {
        headers: {
          Authorization: `Token ${token}`
        }
      });

      const data = await response.json();
      setUser(data);

    } catch {
      setUser(null);
    }
  };

  if (user === undefined) return <Text>Loading...</Text>;

  if (user === null) return <GuestProfile />;

  if (user.role === "admin") return <AdminProfile user={user} />;

  if (user.role === "child") return <ChildProfile user={user} />;

  return <Text>Unknown user type</Text>;
}