import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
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
        setUser(null);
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
{/*USER INFO*/}
      <View>
        <Text style={styles.name}>Name: {user.username}</Text>
        <Text style={styles.role}>Role: {user.role}</Text>
        <Text style={styles.email}>Email: {user.email}</Text>
      </View>

{/* CHILD MANAGEMENT */}
    <Text style={styles.section}>Child Management</Text>
{/*These buttons should navigate to diff screens that will be later implemented*/}
    <View style={{ zIndex: 1000, width: "100%", elevation: 5 }}>
    <RNPickerSelect
        onValueChange={(value) => {
            const found = children.find(child => child.id === value);
            setSelectedChild(found);
        }}
        items={(Array.isArray(children) ? children : []).map((child) => ({ label: child.username, value: child.id }))}
        placeholder={{ label: "Select Child", value: null }}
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
      {selectedChild && (
        <Text style={{ marginBottom: 10 }}>Selected Child: {selectedChild.username}</Text>
      )}
    </View>

    <TouchableOpacity style={styles.button} onPress={() => {
      void logAppEvent("admin_open_child_registration", "navigation");
      router.push("/registration/childReg");
    }}>
    <Text style={styles.buttonText}>Add Child Account</Text>
    </TouchableOpacity>

    {/* ACCOUNT */}
    <Text style={styles.section}>Account</Text>

    <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Settings</Text>
    </TouchableOpacity>

    <TouchableOpacity style={[styles.button, styles.logout]} onPress={logout}>
        <Text style={styles.buttonText}>Logout</Text>
    </TouchableOpacity>
    </ScrollView>
);}
