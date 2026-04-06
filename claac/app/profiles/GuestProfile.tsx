import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Pressable, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/loginPageStyle";

export default function GuestProfile() {

  const router = useRouter();

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Welcome Guest</Text>
      
      <View style={styles.buttonContainer}>
        <Pressable style={styles.loginButton} onPress={() => router.dismissAll()}>
          <Text style={styles.loginButtonText}>Return to Start Screen</Text>
        </Pressable>
      </View>

    </View>
  );

}