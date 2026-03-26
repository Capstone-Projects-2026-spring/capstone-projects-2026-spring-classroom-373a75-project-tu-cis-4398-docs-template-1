import { Stack } from "expo-router";

export default function RootLayout() {
  return (
          <Stack>

            <Stack.Screen name="(tabs)/index" options={{ headerShown: false }} />

            <Stack.Screen name="(tabs)/gridDisplay" options={{ headerShown: false }} />

            <Stack.Screen name="(tabs)/gridDisplayGuest" options={{ headerShown: false }} />

            <Stack.Screen name="login" options={{ headerShown: false }} />

            <Stack.Screen name="registration/register" options={{ headerShown: false }} />

            <Stack.Screen name="profile" options={{ headerShown: false }} />


          </Stack>

          )
}
