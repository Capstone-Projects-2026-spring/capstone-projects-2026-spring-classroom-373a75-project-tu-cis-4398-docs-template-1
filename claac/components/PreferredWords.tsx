import React from 'react';
import { View, Text, StyleSheet, FlatList, ImageSourcePropType } from 'react-native';
import GridButton from './GridButton'

const styles = StyleSheet.create({
    container: {
        paddingTop: 0,
        paddingHorizontal: 10,
        paddingBottom: 10,
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
    },
});

interface PreferredWordsProps {
    words: string[];
    images: ImageSourcePropType[];
    onWordAdded?: (word: string, image: ImageSourcePropType) => void;
}


export default function PreferredWords( props: PreferredWordsProps) {
    const words = props.words;
    const numColumns = 1;
    return (
        <View style={styles.container}>
            <FlatList
                key={numColumns}
                data={words}
                numColumns={numColumns}
                renderItem={({ index }) => (
                    <GridButton 
                        key={words[index]} 
                        word={words[index]} 
                        image={props.images[index]} 
                        onPress={() => props.onWordAdded?.(words[index], props.images[index])} 
                        backgroundColor="#9DC183"
                    />
                )}
                keyExtractor={(item, index) => index.toString()}
            />
        </View>
    );
}