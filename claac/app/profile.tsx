import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Text } from "react-native";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { buildApiUrl } from "@/utils/api";
import { logAppEvent } from "@/utils/logging";
import AdminProfile from "./profiles/AdminProfile";
import ChildProfile from "./profiles/ChildProfile";
import GuestProfile from "./profiles/GuestProfile";

const Tab = createMaterialTopTabNavigator();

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
      void logAppEvent("profile_loaded_guest", "session");
      return;
    }

    try {
      const response = await fetch(buildApiUrl("/profile/"), {
        headers: {
          Authorization: `Token ${token}`
        }
      });

      if (!response.ok) {
        setUser(null);
        void logAppEvent("profile_loaded_guest", "session");
        return;
      }

      const data = await response.json();
      setUser(data);
      void logAppEvent("profile_loaded_user", "session");
    } catch {
      setUser(null);
      void logAppEvent("profile_load_failed", "session");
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
