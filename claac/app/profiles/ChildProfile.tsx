import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/ProfileStyle";
import { useRouter } from "expo-router";
import { useLocalSearchParams } from "expo-router";

export default function ChildProfile({ user, selectedChild }: { user: { username: string; role: string }, selectedChild: any}) {

    const router = useRouter();
    //const { childId } = useLocalSearchParams();
    //const [child, setChild] = useState<any>(null);

    /*useEffect(() => {
        fetch(`http://127.0.0.1:8000/api/children/${childId}/`)
        .then(res => res.json())
        .then(data => setChild(data));
    }, []);*/

    if (!selectedChild) {
        return (
            <View>
            <Text>No child selected</Text>
            <Text>Please select or register a child from the Admin tab.</Text>
            </View>
    );}

    return (
    <View>
    <Text>{selectedChild.username}'s Profile</Text>

{/* CHILD MANAGEMENT */}
    <Text style={styles.section}>Child Management</Text>

    <TouchableOpacity style={styles.button} onPress={() => router.push("/childManage/editChildGoals")}>
    <Text style={styles.buttonText}>Edit Child Goals</Text>
    </TouchableOpacity>

    <TouchableOpacity style={styles.button} onPress={() => router.push("/childManage/editChildProfile")}>
    <Text style={styles.buttonText}>Edit Child Profile</Text>
    </TouchableOpacity>

{/* MONITORING */}
    <Text style={styles.section}>Monitoring</Text>

    <TouchableOpacity style={styles.button}>
    <Text style={styles.buttonText}>View Child Progress</Text>
    </TouchableOpacity>

    </View>
);}