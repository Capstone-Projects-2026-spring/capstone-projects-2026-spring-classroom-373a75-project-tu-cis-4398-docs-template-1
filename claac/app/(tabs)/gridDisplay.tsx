import AACBoard from "@/components/AACBoard";
import PreferredWords from "@/components/PreferredWords";
import SentenceBar, { SentenceWord } from "@/components/SentenceBar";
import { buildApiUrl } from "@/utils/api";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ImageSourcePropType, StyleSheet, View, Image } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import * as Speech from 'expo-speech';
import { GridGuest } from "./gridDisplayGuest";
import { logAppEvent } from "@/utils/logging";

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

export default function Grid({selectedChild}: {selectedChild: any}) {
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sentence, setSentence] = useState<SentenceWord[]>([]);

  const addWord = (word: string, image: ImageSourcePropType) =>
    setSentence(prev => [...prev, { word, image }]);
  const removeWord = (index: number) => setSentence(prev => prev.filter((_, i) => i !== index));
  const clearSentence = () => setSentence([]);
  const speakSentence = () => {
    const text = sentence.map(s => s.word).join(' ');
    if (!text) {
      return;
    }

    void logAppEvent("grid_speak_sentence", "speech");
    Speech.speak(text, { rate: 0.8 });
  };

  // just for proof of concept right now
  // obviously we will change this once auth and profile management is implemented
  let userId = 0;

  if (selectedChild) {
    userId = 1; // Replace with actual user ID from selectedChild when available
  }

  useEffect(() => {
    if (selectedChild) {
      fetchPreferredWords();
    } else {
      setLoading(false);
    }
  }, [selectedChild]);

  const fetchPreferredWords = async () => {
    try {
      const response = await fetch(buildApiUrl(`/users/${userId}/preferred-words/`));
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail ?? "Unable to load preferred words");
      }
      setWords(data.preferred_words);
      void logAppEvent("grid_preferred_words_loaded", "data_load");
    } catch (error) {
      void logAppEvent("grid_preferred_words_load_failed", "data_load");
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

  if (userId === 0) {
    console.log("No user authenticated, showing guest grid");
    return <GridGuest />;
  }

  return (
    <View style={styles.container}>
      <SentenceBar words={sentence} onRemoveWord={removeWord} onClear={clearSentence} onSpeak={speakSentence} />
      <AACBoard onWordAdded={addWord} />
      <PreferredWords words={words} onWordAdded={addWord} />
    </View>
  );
}
