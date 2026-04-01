import React, { useEffect, useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter, router, useLocalSearchParams } from "expo-router";
import { StyleSheet } from "react-native";
import { sendLog } from "@/utils/logger";

const INTEREST_OPTIONS = ["doll", "cat", "cars", "sports", "music", "books", "lego", "dog"];

const INTEREST_WORD_MAP: Record<string, string[]> = {
    doll: ["doll", "toy"],
    cat: ["cat", "kitten"],
    cars: ["car", "truck", "racecar"],
    sports: ["ball", "game", "team"],
    music: ["song", "sing", "dance"],
    books: ["book", "story", "read"],
    lego: ["lego", "blocks", "build"],
    dog: ["dog", "puppy"],
};

function unique(arr: string[]): string[] {
    return Array.from(new Set(arr));
}

const styles = StyleSheet.create({
    heading: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 5,
        fontFamily: "Helvetica",
    },
    subheading: {
        fontSize: 14,
        marginBottom: 15,
        fontFamily: "Helvetica",
    },
    PreferredWord: {
        fontStyle: "italic",
        fontSize: 16,
        marginBottom: 5,
        fontFamily: "Helvetica",
    },
    buttonContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    saveButton: {
        width: "48%",
        backgroundColor: "#2196F3",
        padding: 12,
        borderRadius: 6,
        alignItems: "center",
        marginTop: 10,
    },
    backButton: {
        width: "48%",
        backgroundColor: "#888",
        padding: 12,
        borderRadius: 6,
        alignItems: "center",
        marginTop: 10,
    },
});

type Props = {
    initialInterests: string[];
    onSave(data: { interests: string[]; preferredWords: string[] }): void;
};

export default function ChildInterests({ 
    initialInterests = [],
    onSave = () => {} 
}: Props) {

    const params = useLocalSearchParams();
    // Access the childId from the URL parameters in AdminProfile.tsx
    const userId = params.childId;

    const [interests, setInterests] = useState<string[]>(() =>
    unique(initialInterests)
  );
    const [preferredWords, setPreferredWords] = useState<string[]>(() => {
        const words = initialInterests.flatMap(
            (i) => INTEREST_WORD_MAP[i] || []
        );
    return unique(words);
  });

    useEffect(() => {
        const words = interests.flatMap((i) => INTEREST_WORD_MAP[i] || []);
        setPreferredWords(unique(words));
    }, [interests]);

    const toggleInterest = (interest: string) => {
        setInterests((prev) => {
            if (prev.includes(interest)) {
                return prev.filter((i) => i !== interest);
            }
            return [...prev, interest];
        });
    };;
    
    const savePreferredWords = async () => {
        try {
            // production url - https://caprifoliaceous-dessie-postpositively.ngrok-free.dev/api/
            const response = await fetch(`http://localhost:8000/api/users/${userId}/preferred-words/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ preferred_words: preferredWords, interests: interests }),
                }
            );

            if (!response.ok) {
                // Handle HTTP errors
                const errorData = await response.json();
                console.error("Failed to save preferred words:", errorData);
                alert("Failed to save preferred words. Please try again.");
                return;
            }
    
            const responseData = await response.json();
            console.log("Preferred words saved successfully:", responseData);

            onSave({ interests, preferredWords });
        } catch (error) {
            console.error("Error saving interests:", error);
            alert("An error occurred while saving your preferences. We're very sorry.");
        }
    };

    const handleSave = () => {
        savePreferredWords();
        router.back();
    };

    return (
        <View style={{ padding: 50 }}>
        <Text style={styles.heading}>
            Preset User Interests
        </Text>
        <Text style={styles.subheading}>
            Here are some common interests that you can select to help us suggest words for you. You can select multiple interests, and we'll use them to recommend words that match your preferences.
        </Text>
{/* Interest buttons */}
        <View style={{ marginBottom: 20 }}>
            {INTEREST_OPTIONS.map((opt) => {
                const selected = interests.includes(opt);
            return (
            <Pressable
                key={opt}
                onPress={() => toggleInterest(opt)}
                style={{
                    padding: 10,
                    marginVertical: 4,
                    borderRadius: 6,
                    backgroundColor: selected ? "#4CAF50" : "#ddd",
                }}>
            <Text style={{ color: selected ? "white" : "black" }}>
                {opt}
            </Text>
        </Pressable>
        );})}
        </View>

{/* Preferred Words */}
        <Text style={styles.heading}>
            Preferred Words:
        </Text>

        {preferredWords.length === 0 ? (
            <Text style={styles.PreferredWord}>None</Text>
        ) : (
            <View style={{ marginBottom: 20 }}>
            {preferredWords.map((word) => (
                <Text key={word}>• {word}</Text>
            ))}
            </View>
        )}
        <View style={styles.buttonContainer}>
{/* Save Button */}
            <Pressable
                onPress={() => {handleSave();
                    console.log("Save button pressed with interests:", interests);
                    sendLog(`Save button pressed with interests: ${JSON.stringify(interests)}`);
                    console.log("Preferred words:", preferredWords);
                    sendLog(`Preferred words: ${JSON.stringify(preferredWords)}`);
                }}
                style={styles.saveButton}>

                <Text style={{ color: "white", fontWeight: "bold" }}>Save</Text>
            </Pressable>
{/* Back Button */}
            <Pressable
                onPress={() => {
                    console.log("Back button pressed, returning to profile page");
                    sendLog("Back button pressed, returning to profile page");
                    router.back()}
                }
                style={styles.backButton}>

                <Text style={{ color: "white", fontWeight: "bold" }}>Back to Profile Page</Text>
            </Pressable>
        </View>
    </View>
  );
}