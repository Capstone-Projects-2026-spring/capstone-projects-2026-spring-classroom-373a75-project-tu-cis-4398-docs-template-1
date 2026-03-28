import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text, View, Image, Pressable } from "react-native";
import GridDisplayScreen from "./gridDisplay";
import { styles } from "../../styles/homePageStyle";
import { router } from "expo-router";
import Profile from "./profile";
import { logAppEvent } from "@/utils/logging";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style = {styles.title}>Welcome to Co-Location Aware AAC (CLAAC)!</Text>
      <Image
        style={styles.logo}
        source={require("../../assets/images/propellerhat.png")}
      />
      <Text style = {styles.subtitle}>CLAAC is an AAC grid app that uses BLE beacons to gain location information
         about a user. Using this location information, the AAC keyboard will connect the user to other users in the area. With this, 
         AAC device will suggest interests of the users around your location. This will in turn encourage users to socialize, engage in
          new interests, and possibly facilitate activities that is interesting to other users and themself.</Text>
      <View style={styles.buttonContainer}>
        <Pressable style={styles.button}
          onPress={() => {
            void logAppEvent("home_open_login", "navigation");
            router.push("/login");
          }}>
        <Text style={styles.buttonText}>Login</Text>
      </Pressable>
      <Pressable style={styles.button}
        onPress={() => {
          void logAppEvent("home_open_register", "navigation");
          router.push("/registration/register");
        }}>
        <Text style={styles.buttonText}>Register</Text>
      </Pressable>
      </View>
      <View style={styles.buttonContainer}>
        <Pressable style={styles.button}
        onPress={() => {
          console.log("Continue as Guest button pressed");
          router.push("/gridDisplayGuest");
        }}>
        <Text style={styles.buttonText}>Continue as Guest</Text>
      </Pressable>
      </View>
    </View>
  );
}

