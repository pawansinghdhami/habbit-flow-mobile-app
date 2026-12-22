import "./global.css";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import RootNavigator from "./src/navigation/RootNavigator";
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
    "--color-brand-surface": "28 25 36",
    "--color-brand-elevated": "39 34 49",
    "--color-brand-purple": "167 139 250",
    "--color-brand-purple-strong": "124 58 237",
    "--color-brand-text": "245 243 255",
    "--color-brand-muted": "161 161 170",
    "--color-brand-outline": "49 42 60",
    "--color-brand-success": "134 239 172",
  }),
  light: vars({
    "--color-brand-background": "240 242 255",
    "--color-brand-surface": "248 244 252",
    "--color-brand-elevated": "236 228 246",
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
        <RootNavigator />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
