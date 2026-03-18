import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { SafeAreaView } from "react-native-safe-area-context";
import ChildRegisterScreen from "./childReg";
import AdminRegisterScreen from "./adminReg";

const Tab = createMaterialTopTabNavigator();

export default function RegisterScreen() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
    <Tab.Navigator>

      <Tab.Screen 
        name="Adult" 
        component={AdminRegisterScreen} 
      />

      <Tab.Screen 
        name="Child" 
        component={ChildRegisterScreen} 
      />

    </Tab.Navigator>
    </SafeAreaView>
  );
}