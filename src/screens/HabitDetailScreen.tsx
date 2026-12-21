import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useHabitStore } from "../store/habitStore";
import { getCurrentStreak, getLocalDateKey } from "../utils/date";
import { syncHabitReminders } from "../services/notificationService";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "HabitDetail">;

export default function HabitDetailScreen({ route, navigation }: Props) {
  const habit = useHabitStore((state) =>
    state.habits.find((item) => item.id === route.params.habitId),
  );
  const toggleHabit = useHabitStore((state) => state.toggleHabit);

  if (!habit) {
    return (
      <View className="flex-1 items-center justify-center bg-brand-background p-6">
        <Text className="text-brand-text">Habit nahi mila.</Text>
        <Pressable onPress={() => navigation.goBack()} className="mt-4">
          <Text className="font-semibold text-brand-purple">Go back</Text>
        </Pressable>
      </View>
    );
  }

  const habitId = habit.id;

  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const completedSet = new Set(habit.completedDates);

  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const dateKey = getLocalDateKey(date);
    return {
      dateKey,
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      completed: completedSet.has(dateKey),
    };
  });

  const completedCount = lastSevenDays.filter((day) => day.completed).length;
  const streak = getCurrentStreak(habit.completedDates, today);
  const isDoneToday = completedSet.has(todayKey);

  async function handleToggleToday() {
    toggleHabit(habitId, todayKey);

    try {
      await syncHabitReminders(useHabitStore.getState().habits);
    } catch (error) {
      console.error("Failed to sync habit reminders:", error);
      Alert.alert(
        "Reminder update failed",
        "Habit update ho gayi, lekin reminders update nahi ho paaye.",
      );
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-brand-background"
      contentContainerStyle={{ padding: 24, paddingBottom: 36 }}
    >
      <Pressable onPress={() => navigation.goBack()}>
        <Text className="font-semibold text-brand-purple">‹ Back</Text>
      </Pressable>

      <Text className="mt-6 text-3xl font-bold text-brand-text">
        {habit.title}
      </Text>
      <Text className="mt-2 text-base text-brand-muted">{habit.detail}</Text>

      <View className="mt-6 flex-row gap-3">
        <View className="flex-1 rounded-2xl bg-brand-surface p-4">
          <Text className="text-sm text-brand-muted">Current streak</Text>
          <Text className="mt-2 text-2xl font-bold text-brand-purple">
            {streak} days
          </Text>
        </View>

        <View className="flex-1 rounded-2xl bg-brand-surface p-4">
          <Text className="text-sm text-brand-muted">Last 7 days</Text>
          <Text className="mt-2 text-2xl font-bold text-brand-purple">
            {completedCount}/7
          </Text>
        </View>
      </View>

      <View className="mt-6 rounded-2xl bg-brand-surface p-4">
        <Text className="text-lg font-semibold text-brand-text">
          Weekly progress
        </Text>

        <View className="mt-5 h-32 flex-row items-end justify-between">
          {lastSevenDays.map((day) => (
            <View key={day.dateKey} className="items-center">
              <View
                className={`w-5 rounded-t-full ${
                  day.completed ? "bg-brand-purple-strong" : "bg-brand-elevated"
                }`}
                style={{ height: day.completed ? 88 : 10 }}
              />
              <Text className="mt-2 text-xs text-brand-muted">{day.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <Pressable
        onPress={() => void handleToggleToday()}
        className="mt-6 items-center rounded-xl bg-brand-purple-strong py-4"
      >
        <Text className="font-semibold text-white">
          {isDoneToday ? "Mark today incomplete" : "Mark today complete"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}
