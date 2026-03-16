import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/ProfileStyle";
import { useRouter } from "expo-router";
import RNPickerSelect from "react-native-picker-select";

export default function AdminProfile({ user }: { user: { username: string; role: string; email: string } }) {
    const [child, setChild] = useState("");
    const [children, setChildren] = useState<any[]>([])
    const router = useRouter();

      useEffect(() => {
        const fetchChildren = async () => {
          try {
            const response = await fetch("http://127.0.0.1:8000/api/children/");
            const data = await response.json();
            setChildren(data);
          } catch (error) {
            console.error("Error fetching children:", error);
          }
        };
    
        fetchChildren();
      }, []);
    

    return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={styles.title}>Admin Dashboard</Text>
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
        onValueChange={(value) => {if (!value) return;

        setChild(value);
        router.push({
            pathname: "/ChildProfile",
            params: { childId: value }
    });}}
        items={children.map((child) => ({ label: child.username, value: child.id }))}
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
    </View>

    <TouchableOpacity style={styles.button} onPress={() => router.push("./registration/childReg")}> {/* make the navigate to child registration but automatically fill in guardian? and maybe somehow not logged in */}
    <Text style={styles.buttonText}>Add Student Account</Text>
    </TouchableOpacity>

    {/* ACCOUNT */}
    <Text style={styles.section}>Account</Text>

    <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Settings</Text>
    </TouchableOpacity>

    <TouchableOpacity style={[styles.button, styles.logout]}>
        <Text style={styles.buttonText}>Logout</Text>
    </TouchableOpacity>
    </ScrollView>
);}