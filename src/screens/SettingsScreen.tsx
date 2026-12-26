import { Pressable, Text, View } from "react-native";
import { useThemeStore } from "../store/themeStore";

export default function SettingsScreen() {
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);

  return (
    <View className="flex-1 bg-brand-background px-6 pt-6">
      <Text className="text-3xl font-bold text-brand-text">Settings</Text>
      <Text className="mt-2 text-base text-brand-muted">
        Choose your app appearance
      </Text>

      {(["light", "dark"] as const).map((option) => {
        const selected = mode === option;

        return (
          <Pressable
            key={option}
            onPress={() => setMode(option)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            className={`mt-4 rounded-2xl border p-5 ${
              selected
                ? "border-brand-purple bg-brand-elevated"
                : "border-brand-outline bg-brand-surface"
            }`}
          >
            <Text className="text-base font-semibold capitalize text-brand-text">
              {option} theme {selected ? "· Selected" : ""}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
