import { NavigationContainer, DarkTheme } from "@react-navigation/native"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { Mic, History } from "lucide-react-native"
import { HomeScreen } from "@/screens/HomeScreen"
import { HistoryScreen } from "@/screens/HistoryScreen"
import { colors } from "@/theme/colors"

export type RootTabParamList = {
  Home: undefined
  History: undefined
}

const Tab = createBottomTabNavigator<RootTabParamList>()

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.surface,
    border: colors.border,
    text: colors.foreground,
    primary: colors.amber,
  },
}

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
          tabBarActiveTintColor: colors.amber,
          tabBarInactiveTintColor: colors.muted,
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: "Speak",
            tabBarIcon: ({ color, size }) => <Mic size={size} color={color} />,
          }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{
            tabBarLabel: "Notes",
            tabBarIcon: ({ color, size }) => <History size={size} color={color} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  )
}
