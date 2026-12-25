import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import TodayScreen from "../screens/TodayScreen";
import InsightsScreen from "../screens/InsightsScreen";
import HistoryScreen from "../screens/HistoryScreen";
import SettingsScreen from "../screens/SettingsScreen";
import { useThemeStore } from "../store/themeStore";
import type { MainTabParamList } from "./types";

const Tab = createBottomTabNavigator<MainTabParamList>();

const icons = {
  Today: "today-outline",
  Insights: "stats-chart-outline",
  History: "calendar-outline",
  Settings: "settings-outline",
} as const;

export default function MainTabNavigator() {
  const mode = useThemeStore((state) => state.mode);
  const isDark = mode === "dark";

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: isDark ? "#A78BFA" : "#8B5CF6",
        tabBarInactiveTintColor: isDark ? "#A49DB1" : "#706B7C",
        tabBarStyle: {
          backgroundColor: isDark ? "#1C1925" : "#FFFFFF",
          borderTopColor: isDark ? "#3A3446" : "#E5E1EC",
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={icons[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Today" component={TodayScreen} />
      <Tab.Screen name="Insights" component={InsightsScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
