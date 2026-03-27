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
        <Pressable style={styles.loginButton} onPress={() => {
          void logAppEvent("guest_open_login", "navigation");
          router.push("/login");
        }}>
          <Text style={styles.loginButtonText}>Login</Text>
        </Pressable>

        <Pressable style={styles.loginButton} onPress={() => {
          void logAppEvent("guest_open_register", "navigation");
          router.push("/registration/register");
        }}>
          <Text style={styles.loginButtonText}>Create Account</Text>
        </Pressable>
      </View>

    </View>
  );

}
