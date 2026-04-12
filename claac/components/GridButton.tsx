import { Text, StyleSheet, Pressable, ImageSourcePropType, View } from 'react-native';
import { Image } from 'expo-image';

type GridButtonProps = {
  word: string;
  image: ImageSourcePropType;
  onPress: () => void;
  backgroundColor?: string; 
  onMeasuredWidth?: (width: number) => void; // optional callback to be used on the width of a button. 
};

export default function GridButton({ word, image, onPress, backgroundColor, onMeasuredWidth }: GridButtonProps) {
  return (
    <Pressable
      testID="grid-button"
      style={({ pressed }) => [
        styles.box,
        { backgroundColor: backgroundColor || '#007AFF' },
        pressed && styles.pressed
      ]}
      onPress={onPress}
      onLayout={(e) => onMeasuredWidth?.(e.nativeEvent.layout.width)} // if the onMeasuredWidth function is provided, call it with the width of this button when it's measured, this is passed down from the AACBoard and gridDisplay to find the right width for the preferred words column.
    >
      <Image source={image} style={styles.icon} contentFit="contain" />
      <Text style={styles.text}>{word}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    margin: 8,
    height: 140,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
   
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  pressed: {
    opacity: 0.7,
    backgroundColor: '#0056b3',
  },
  icon: {
    width: 70,
    height: 70,
    marginBottom: 8,
    resizeMode: 'contain',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});