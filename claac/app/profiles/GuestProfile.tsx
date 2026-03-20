import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/ProfileStyle";

export default function GuestProfile() {

  const router = useRouter();

  return (
    <View>

      <Text>Welcome Guest</Text>

      <TouchableOpacity onPress={() => router.push("/login")}>
        <Text>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/registration/register")}>
        <Text>Create Account</Text>
      </TouchableOpacity>

    </View>
  );

}