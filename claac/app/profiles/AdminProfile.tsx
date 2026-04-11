import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/ProfileStyle";
import { useRouter } from "expo-router";
import RNPickerSelect from "react-native-picker-select";
import { sendLog } from "@/utils/logger";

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
        await AsyncStorage.removeItem("token");
        setSelectedChild(null);
        setUser(null);
        router.dismissAll();
      };

      useEffect(() => {
        const fetchChildren = async () => {
          try {
            const token = await AsyncStorage.getItem("token");
            // production URL - https://caprifoliaceous-dessie-postpositively.ngrok-free.dev/api/children/?admin_id=${user.id}
            const response = await fetch(`http://localhost:8000/api/children/?admin_id=${user.id}`,);
            const data = await response.json();
            console.log("CHILDREN DATA:", data);
            sendLog(`CHILDREN DATA: ${JSON.stringify(data)}`);
            setChildren(data);
          } catch (error) {
            console.error("Error fetching children:", error);
            sendLog(`Error fetching children: ${JSON.stringify(error)}`);
          }
        };
    
        fetchChildren();
      }, []);

    return (
    <ScrollView style={{ flex: 1, backgroundColor: "#d2e6f8" }} 
        contentContainerStyle={styles.scrollContent}>
      <Text style={styles.title}>Administrator Dashboard</Text>

      <View style={styles.card}>
        <Text style={styles.name}>Name: {user.username}</Text>
        <Text style={styles.role}>Role: {user.role}</Text>
        <Text style={styles.email}>Email: {user.email}</Text>
      </View>

    <Text style={styles.section}>Child Management</Text>
    <View style={styles.childSelectionContainer}>
        {children.length == 0 ? (
          <Text style={styles.section}>No children registered to account yet.</Text>
        ) : (
          children.map((child) => (
            <Pressable style={styles.childButton}
              key={child.id}
              onPress={() => setSelectedChild(child)}
            >
              <Text style={styles.childButtonText}>{child.username}</Text>
            </Pressable>
          ))
        )}
        <Pressable style={styles.childButton}
              onPress={() => setSelectedChild(null)}
            >
              <Text style={styles.childButtonText}>Clear Selection</Text>
            </Pressable>
    </View>

    <View style={styles.buttonContainer}>
      <Pressable style={styles.button} onPress={() => router.push({ pathname: "/registration/childReg", params: { adminId: user.id } })}>
        <Text style={styles.buttonText}>Add Student Account</Text>
      </Pressable>
    </View>
      {selectedChild && (
        <View style={styles.selectedCard}>
          <Text style={styles.selectedCardTitle}>Selected Child: {selectedChild.username}</Text>
          <Pressable style={styles.button} onPress={() => router.push({ pathname: "/childManage/ChildInterests", params: { childId: selectedChild.id } })}>
            <Text style={styles.buttonText}>Edit Child Interests</Text>
          </Pressable>
        </View>
      )}

    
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