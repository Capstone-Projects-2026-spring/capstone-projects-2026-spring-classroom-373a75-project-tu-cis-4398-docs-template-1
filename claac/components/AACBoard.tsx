import React, { useState } from 'react';
import { Button, FlatList, ImageSourcePropType, StyleSheet, View, useWindowDimensions} from 'react-native';
import { AACNode, initialVocabulary } from '../data/vocabulary';
import GridButton from './GridButton';
import { sendLog } from '@/utils/logger';

type AACBoardProps = {
  onWordAdded?: (word: string, image: ImageSourcePropType) => void;
  onButtonWidthChange?: (width: number) => void; // optional callback fuction to be passed on to GridButtons and be used on the width of a buttion. 
};

export default function AACBoard({ onWordAdded, onButtonWidthChange }: AACBoardProps) {
  const [currentWords, setCurrentWords] = useState<AACNode[]>(initialVocabulary);
  const [history, setHistory] = useState<AACNode[][]>([]);
  const [height, setHeight] = useState(0);


  const handlePress = (node: AACNode) => {
    if (node.type === 'category' && node.subWords) {
      setHistory([...history, currentWords]);
      setCurrentWords(node.subWords);
    } else {
      console.log(`Speaking: ${node.word}`);
      sendLog(`Selected word: ${node.word}`);
      
      onWordAdded?.(node.word, node.image);
    }
  };

  const goBack = () => {
    const prev = history.pop();
    if (prev) {
      setCurrentWords(prev);
      setHistory([...history]);
    }
  };

  const rows = height > 0 ? Math.floor(height / 140) : 1; // calculate the number of rows we can fit in the contatiner. 
  const numColumns = Math.ceil(currentWords.length / rows + 1) ; // calculate the number of columns based on the number of rows we can fit. 

  return (
    // get the height of the container
    <View style={styles.boardContainer} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {history.length > 0 && <Button title="Go Back" onPress={goBack} />}
      <FlatList
        data={currentWords}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        key={numColumns}
        renderItem={({ item, index }) => (
          <GridButton 
            word={item.word} 
            image={item.image} 
            onPress={() => handlePress(item)} 
            // if it's a category, make it yellow otherwise leave it blue.
            backgroundColor={item.type === 'category' ? '#FFD700' : '#007AFF'}
            onMeasuredWidth={index === 0 && history.length === 0 ? onButtonWidthChange : undefined} // only pass funciton from gridDisplay to GridButton if it is the first button to be rendered, and not after a categor is pressed. 
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  boardContainer: { flex: 1, width: '100%' },
});