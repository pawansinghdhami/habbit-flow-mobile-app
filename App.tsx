import "./global.css";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import TodayScreen from "./src/screens/TodayScreen";
import { vars } from "nativewind";
import { useThemeStore } from "./src/store/themeStore";

import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const themeVariables = {
  dark: vars({
    "--color-brand-background": "11 10 16",
    "--color-brand-surface": "21 19 29",
    "--color-brand-elevated": "33 29 43",
    "--color-brand-purple": "167 139 250",
    "--color-brand-purple-strong": "124 58 237",
    "--color-brand-text": "245 243 255",
    "--color-brand-muted": "161 161 170",
    "--color-brand-outline": "49 42 60",
    "--color-brand-success": "134 239 172",
  }),
  light: vars({
    "--color-brand-background": "248 247 252",
    "--color-brand-surface": "255 255 255",
    "--color-brand-elevated": "240 236 248",
    "--color-brand-purple": "109 40 217",
    "--color-brand-purple-strong": "109 40 217",
    "--color-brand-text": "24 19 33",
    "--color-brand-muted": "107 101 117",
    "--color-brand-outline": "221 214 232",
    "--color-brand-success": "22 101 52",
  }),
};

export default function App() {
  const themeMode = useThemeStore((state) => state.mode);

  return (
    <SafeAreaProvider>
      <SafeAreaView
        className="flex-1 bg-brand-background"
        style={themeVariables[themeMode]}
      >
        <StatusBar style={themeMode === "dark" ? "light" : "dark"} />
        <TodayScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
