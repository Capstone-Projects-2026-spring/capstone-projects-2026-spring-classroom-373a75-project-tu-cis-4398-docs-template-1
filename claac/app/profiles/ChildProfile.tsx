import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/ProfileStyle";
import { useRouter } from "expo-router";

export default function ChildProfile({ user }: { user: { username: string } }) {

    const router = useRouter();
    return (
    <View>
      <Text>Welcome {user.username}!</Text>

    <TouchableOpacity style={styles.button} onPress={() => router.push("/editChildProfile")}>
        <Text style={styles.buttonText}>Edit Child Profile</Text>
    </TouchableOpacity>

    <TouchableOpacity style={styles.button} onPress={() => router.push("/viewChildGoals")}>
        <Text style={styles.buttonText}>Edit Child Goals</Text>
      </TouchableOpacity>

    <TouchableOpacity style={[styles.button, styles.logout]}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );

}