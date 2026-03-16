import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/ProfileStyle";
import { useRouter } from "expo-router";
import { useLocalSearchParams } from "expo-router";

export default function ChildProfile({ user }: { user: { username: string } }) {

    const router = useRouter();
    const { childId } = useLocalSearchParams();
    const [child, setChild] = useState("");

    useEffect(() => {
        fetch(`http://127.0.0.1:8000/api/children/${childId}/`)
        .then(res => res.json())
        .then(data => setChild(data));
    }, []);

    return (
    <View>
    <Text>{user.username}'s Profile</Text>

{/* CHILD MANAGEMENT */}
    <Text style={styles.section}>Child Management</Text>
{/*These buttons should navigate to diff screens that will be later implemented*/}

    <TouchableOpacity style={styles.button} onPress={() => router.push("/editChildGoals")}>
    <Text style={styles.buttonText}>Edit Child Goals</Text>
    </TouchableOpacity>

    <TouchableOpacity style={styles.button} onPress={() => router.push("/editChildProfile")}>
    <Text style={styles.buttonText}>Edit Child Profile</Text>
    </TouchableOpacity>

{/* MONITORING */}
    <Text style={styles.section}>Monitoring</Text>

    <TouchableOpacity style={styles.button}>
    <Text style={styles.buttonText}>View Child Progress</Text>
    </TouchableOpacity>

    <TouchableOpacity style={styles.button} onPress={() => router.push("/unlockAdmin")}>
    <Text style={styles.buttonText}>Back to Admin</Text>
    </TouchableOpacity>

    </View>
);}