import React, { useEffect, useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter, router } from "expo-router";
import { sendLog } from "@/utils/logger";

type Props = {
    initialInterests?: string[];
    onSave?: (data: { interests: string[]; preferredWords: string[] }) => void;
};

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

export default function ChildInterests({
    initialInterests = [],
    onSave = () => {},
}: Props) {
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
    };
/*
    const saveInterests = async () { interests, preferredWords } => {
        try {
            // production url - https://caprifoliaceous-dessie-postpositively.ngrok-free.dev/api/
            const response = await fetch("http://localhost:8000/api/", //Replace with actual link
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ preferred_words: preferredWords }),
                }
            );
            onSave({ interests, preferredWords });
        } catch (error) {
            console.error("Error saving interests:", error);
        }
    };
*/
    const saveInterests = () => {
        onSave({ interests, preferredWords });
    };

    const handleSave = () => {
        saveInterests();
    };

    return (
        <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
            Child Interests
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
        <Text style={{ fontSize: 16, marginBottom: 5 }}>
            Preferred Words:
        </Text>

        {preferredWords.length === 0 ? (
            <Text style={{ fontStyle: "italic" }}>None</Text>
        ) : (
            <View style={{ marginBottom: 20 }}>
            {preferredWords.map((word) => (
                <Text key={word}>• {word}</Text>
            ))}
            </View>
        )}
{/* Save Button */}
        <Pressable
            onPress={() => {handleSave();
            console.log("Save button pressed with interests:", interests);
            sendLog(`Save button pressed with interests: ${JSON.stringify(interests)}`);
            console.log("Preferred words:", preferredWords);
            sendLog(`Preferred words: ${JSON.stringify(preferredWords)}`);
            }}
            style={{
            backgroundColor: "#2196F3",
            padding: 12,
            borderRadius: 6,
            alignItems: "center",
            }}>

            <Text style={{ color: "white", fontWeight: "bold" }}>Save</Text>
        </Pressable>

        <Pressable
            onPress={() => router.back()}
            style={{
            backgroundColor: "#2196F3",
            padding: 12,
            borderRadius: 6,
            alignItems: "center",
            }}>

            <Text style={{ color: "white", fontWeight: "bold" }}>Back to Profile Page</Text>
        </Pressable>
    </View>
  );
}