import AACBoard from "@/components/AACBoard";
import PreferredWords from "@/components/PreferredWords";
import SentenceBar, { SentenceWord } from "@/components/SentenceBar";
import React, { useCallback, useState } from "react";
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, ImageSourcePropType, StyleSheet, View, Image } from "react-native";
import * as Speech from 'expo-speech';
import { GridGuest } from "./gridDisplayGuest";
import { sendLog } from "@/utils/logger";
import { styles } from "../../styles/gridDisplayStyle";


interface GridProps {
  selectedChild: any;
}

const GRID_BUTTON_MARGIN = 8; // preset margin for GridButtons
const PREFERRED_SIDE_PADDING = 10; // preset horizontal padding of PreferredWords column.

export default function Grid( {selectedChild} : GridProps) {
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sentence, setSentence] = useState<SentenceWord[]>([]);
  const [preferredImages, setPreferredImages] = useState<ImageSourcePropType[]>([]);
  const [boardButtonWidth, setBoardButtonWidth] = useState(0);

  const preferredColumnWidth =
    words.length > 0 && boardButtonWidth > 0
      ? boardButtonWidth + (2 * GRID_BUTTON_MARGIN) + (2 * PREFERRED_SIDE_PADDING)
      : 0; //if there are interest, make the preferred column with as the buttons plus the padding, making all the buttons the same size.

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
  const BoardButtonWidthChange = (width: number) => { // function to find the right width for the preferred words column. Changes the state in ths file to narrow down on right width. 
    if (Math.abs(width - boardButtonWidth) > 0.5) {
      setBoardButtonWidth(width);
    }
  };

  // just for proof of concept right now
  // obviously we will change this once auth and profile management is implemented
  let userId = selectedChild ? selectedChild.id : 0; // Default to 0 for guests


  useFocusEffect(
    useCallback(() => {
      if (selectedChild) {
        console.log("Selected Child:", selectedChild);
        sendLog(`Selected Child: ${JSON.stringify(selectedChild)}`);

        fetchPreferredWords();
      } else {
        setLoading(false);
        setSentence([]);
      }
    }, [selectedChild])
  );

  async function getPreferredWordImage(word: string): Promise<void> {
    // Returns the image associated with the word
    console.log(`Fetching image for word: ${word}`);

    // fetching the best image from the arasaac api
    const response = await fetch(`https://api.arasaac.org/api/pictograms/en/bestsearch/${word}`)
    const data = await response.json();
    if (data.length > 0) {
        
        // and if there is an image, use the _id field to get the image from the same api
        console.log(`Image found for word "${word}": id = ${data[0]._id}`);
        const imageUri = `https://api.arasaac.org/api/pictograms/${data[0]._id}`
        setPreferredImages(prev => [...prev, { uri: imageUri }]);
        
    } else {
        console.log(`No image found for word: ${word}`);
        setPreferredImages(prev => [...prev, require('../../assets/images/placeholder.jpg')]);
    }
  }


  const fetchPreferredWords = async () => {
    try {
      console.log("Fetching preferred words for user:", userId);
      sendLog(`Fetching preferred words for user: ${userId}`);
      // production URL - https://caprifoliaceous-dessie-postpositively.ngrok-free.dev/api/users/${userId}/preferred-words/
      const response = await fetch(`http://localhost:8000/api/users/${userId}/preferred-words/`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail);
      }
      setWords(data.preferred_words);
      console.log("Preferred words fetched:", data.preferred_words);
      sendLog(`Preferred words fetched: ${JSON.stringify(data.preferred_words)}`);
      // Clear previous images before fetching new ones
      setPreferredImages([]);
      for (const word of data.preferred_words) {
        await getPreferredWordImage(word);
      }
    } catch (error) {
      console.error("Error fetching preferred words:", error);
      sendLog(`Error fetching preferred words: ${JSON.stringify(error)}`);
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
    sendLog("No user authenticated, showing guest grid");
    return <GridGuest />;
  }

  return (
    <View style={styles.container}>
      <SentenceBar words={sentence} onRemoveWord={removeWord} onClear={clearSentence} onSpeak={speakSentence} />
      <View style={styles.contentRow}>
        <View style={styles.boardContainer}>
          {/*pass the function on to the AACBoard, which is really just to pass on to the GridButtons */}
          <AACBoard onWordAdded={addWord} onButtonWidthChange={BoardButtonWidthChange} />
        </View>
        {/* make the width of the preferered words to the one we calculated */}
        <View style={{ width: preferredColumnWidth }}>
          <PreferredWords words={words} images={preferredImages} onWordAdded={addWord} />
        </View>
      </View>
    </View>
  );
}