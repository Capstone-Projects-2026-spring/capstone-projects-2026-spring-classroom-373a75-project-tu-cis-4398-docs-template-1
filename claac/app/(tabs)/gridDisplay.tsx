import AACBoard from "@/components/AACBoard";
import PreferredWords from "@/components/PreferredWords";
import SentenceBar, { SentenceWord } from "@/components/SentenceBar";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ImageSourcePropType, StyleSheet, View, Image } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import * as Speech from 'expo-speech';
import Profile from "../profile";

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

export function Grid() {
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sentence, setSentence] = useState<SentenceWord[]>([]);

  const addWord = (word: string, image: ImageSourcePropType) =>
    setSentence(prev => [...prev, { word, image }]);
  const removeWord = (index: number) => setSentence(prev => prev.filter((_, i) => i !== index));
  const clearSentence = () => setSentence([]);
  const speakSentence = () => {
    const text = sentence.map(s => s.word).join(' ');
    console.log(`Speaking: ${text}`);
    Speech.speak(text, { rate: 0.8 });
  };

  // just for proof of concept right now
  // obviously we will change this once auth and profile management is implemented
  const userId = 1;

  useEffect(() => {
    fetchPreferredWords();
  }, []);

  const fetchPreferredWords = async () => {
    try {
      console.log("Fetching preferred words for user:", userId);
      const response = await fetch(`https://caprifoliaceous-dessie-postpositively.ngrok-free.dev/api/users/${userId}/preferred-words/`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail);
      }
      setWords(data.preferred_words);
      console.log("Preferred words fetched:", data.preferred_words);
    } catch (error) {
      console.error("Error fetching preferred words:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator testID="loading-indicator" size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SentenceBar words={sentence} onRemoveWord={removeWord} onClear={clearSentence} onSpeak={speakSentence} />
      <AACBoard onWordAdded={addWord} />
      <PreferredWords words={words} onWordAdded={addWord} />
    </View>
  );
}

export default function Tabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen 
        name="Grid Display" 
        component={Grid} 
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