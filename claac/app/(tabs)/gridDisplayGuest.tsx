import AACBoard from "@/components/AACBoard";
import PreferredWords from "@/components/PreferredWords";
import SentenceBar, { SentenceWord } from "@/components/SentenceBar";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ImageSourcePropType, StyleSheet, View, Image } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import * as Speech from 'expo-speech';
import Profile from "../profiles/GuestProfile";
import { sendLog } from "@/utils/logger";

const Tab = createBottomTabNavigator();

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
  },
  navtab: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    tintColor: "#000000",
    width: 50,
    height: 50,
  },
});

export function GridGuest() {
  const [words, setWords] = useState([]);
  const [sentence, setSentence] = useState<SentenceWord[]>([]);

  const addWord = (word: string, image: ImageSourcePropType) =>
    setSentence(prev => [...prev, { word, image }]);
  const removeWord = (index: number) => setSentence(prev => prev.filter((_, i) => i !== index));
  const clearSentence = () => setSentence([]);
  const speakSentence = () => {
    const text = sentence.map(s => s.word).join(' ');
    console.log(`Speaking: ${text}`);
    sendLog(`Speaking sentence: ${text}`);
    Speech.speak(text, { rate: 0.8 });
  };

  // just for proof of concept right now
  // obviously we will change this once auth and profile management is implemented
  const userId = 1;

  return (
    <View style={styles.container}>
      <SentenceBar words={sentence} onRemoveWord={removeWord} onClear={clearSentence} onSpeak={speakSentence} />
      <AACBoard onWordAdded={addWord} />
    </View>
  );
}

export default function Tabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen 
        name="Grid Display" 
        component={GridGuest} 
        options={{
          tabBarIcon: () => (
            <Image
              source={require("../../assets/images/gridIcon.png")}
              style={styles.navtab}
            />
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={Profile} 
        options={{
          tabBarIcon: () => (
            <Image
              source={require("../../assets/images/profileIcon.png")}
              style={styles.navtab}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}