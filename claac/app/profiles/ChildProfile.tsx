import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "../../styles/ProfileStyle";

export default function ChildProfile({ user }: { user: { username: string } }) {

  return (
    <View>
      <Text>Welcome {user.username}!</Text>

      <TouchableOpacity>
        <Text>Start Learning</Text>
      </TouchableOpacity>

      <TouchableOpacity>
        <Text>View Progress</Text>
      </TouchableOpacity>
    </View>
  );

}