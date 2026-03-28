import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/ProfileStyle";
import { useRouter } from "expo-router";
import RNPickerSelect from "react-native-picker-select";
import { buildApiUrl } from "@/utils/api";
import { logAppEvent } from "@/utils/logging";

export default function AdminProfile({
  user,
  selectedChild,
  setSelectedChild,
  setUser
}: {
  user: {id: any; username: string; role: string; email: string };
  selectedChild: any | null;
  setSelectedChild: (child: any | null) => void;
  setUser: (user: any | null) => void;
}) {
    type Child = {id: number; username: string;};
    const [children, setChildren] = useState<Child[]>([])
    const router = useRouter();
    
    const logout = async () => {
        await logAppEvent("logout", "session");
        await AsyncStorage.removeItem("token");
        setSelectedChild(null);
        setUser(null);
        router.dismissAll();
      };

      useEffect(() => {
        const fetchChildren = async () => {
          try {
            const response = await fetch(buildApiUrl(`/children/?admin_id=${user.id}`));
            const data = await response.json();
            setChildren(data);
            void logAppEvent("admin_children_loaded", "data_load");
          } catch (error) {
            void logAppEvent("admin_children_load_failed", "data_load");
            console.error("Error fetching children:", error);
          }
        };
    
        fetchChildren();
      }, [user.id]);

    return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={styles.title}>Administrator Dashboard</Text>

      <View>
        <Text style={styles.name}>Name: {user.username}</Text>
        <Text style={styles.role}>Role: {user.role}</Text>
        <Text style={styles.email}>Email: {user.email}</Text>
      </View>

    <Text style={styles.section}>Child Management</Text>
    <View style = {styles.buttonContainer}>
      {children.length == 0 ? (
        <Text style={styles.section}>No children registered to account yet.</Text>
      ) : (
        children.map((child) => (
          <Pressable style={styles.button}
            key={child.id}
            onPress={() => setSelectedChild(child)}
          >
            <Text style={styles.buttonText}>{child.username}</Text>
          </Pressable>
        ))
      )}
      <Pressable style={styles.button}
            onPress={() => setSelectedChild(null)}
          >
            <Text style={styles.buttonText}>Clear Selection</Text>
          </Pressable>
    </View>

    <View style={styles.buttonContainer}>
      <Pressable style={styles.button} onPress={() => router.push("/registration/childReg")}>
        <Text style={styles.buttonText}>Add Student Account</Text>
      </Pressable>
    </View>
      {selectedChild && (
        <View style={{width: "100%", marginTop: 20}}>
          <Text style={styles.section}>Selected Child: {selectedChild.username}</Text>
          <Pressable style={styles.button} onPress={() => router.push("/childManage/ChildInterests")}>
            <Text style={styles.buttonText}>Edit Child Interests</Text>
          </Pressable>
        </View>
      )}

    <Text style={styles.section}>Account</Text>
    <View style={styles.buttonContainer}>
      {/* <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Settings</Text>
      </Pressable> */}

      <Pressable style={styles.Logoutbutton} onPress={logout}>
        <Text style={styles.buttonText}>Logout</Text>
      </Pressable>
    </View>


    </ScrollView>
);}
