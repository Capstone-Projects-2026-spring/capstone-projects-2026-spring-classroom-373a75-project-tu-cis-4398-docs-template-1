import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { styles } from "../../styles/loginPageStyle";
import { logAppEvent } from "@/utils/logging";

export default function GuestProfile() {

  const router = useRouter();

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Welcome Guest</Text>
      
      <View style={styles.buttonContainer}>
        <Pressable style={styles.loginButton} onPress={() => router.dismissAll()}>
          <Text style={styles.loginButtonText}>Return to Start Screen</Text>
        </Pressable>
      </View>

    </View>
  );

}
