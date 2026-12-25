import { ScrollView, Text, View } from "react-native";
import { useHabitStore } from "../store/habitStore";
import { getLocalDateKey } from "../utils/date";

export default function InsightsScreen() {
  const habits = useHabitStore((state) => state.habits);

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const dateKey = getLocalDateKey(date);
    const completed = habits.filter((habit) =>
      habit.completedDates.includes(dateKey),
    ).length;

    return {
      dateKey,
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      completed,
    };
  });

  const completedThisWeek = days.reduce((sum, day) => sum + day.completed, 0);
  const possibleThisWeek = habits.length * days.length;
  const percentage = possibleThisWeek
    ? Math.round((completedThisWeek / possibleThisWeek) * 100)
    : 0;

  return (
    <ScrollView
      className="flex-1 bg-brand-background"
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <View className="px-6 pt-6">
        <Text className="text-3xl font-bold text-brand-text">Insights</Text>
        <Text className="mt-2 text-base text-brand-muted">
          Your habit progress over the last 7 days
        </Text>

        <View className="mt-6 rounded-2xl border border-brand-outline bg-brand-surface p-5">
          <Text className="text-sm text-brand-muted">Weekly completion</Text>
          <Text className="mt-2 text-3xl font-bold text-brand-purple">
            {percentage}%
          </Text>
          <Text className="mt-1 text-sm text-brand-muted">
            {completedThisWeek} of {possibleThisWeek} habit check-ins
          </Text>
        </View>

        <View className="mt-4 rounded-2xl border border-brand-outline bg-brand-surface p-5">
          <Text className="text-lg font-bold text-brand-text">
            Daily check-ins
          </Text>

          <View className="mt-5 flex-row items-end justify-between">
            {days.map((day) => {
              const ratio = habits.length ? day.completed / habits.length : 0;
              const barHeight = Math.max(6, Math.round(ratio * 72));

              return (
                <View key={day.dateKey} className="items-center">
                  <Text className="mb-2 text-xs text-brand-muted">
                    {day.completed}
                  </Text>
                  <View
                    className="w-6 rounded-t-md bg-brand-purple"
                    style={{ height: barHeight }}
                  />
                  <Text className="mt-2 text-xs text-brand-muted">
                    {day.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {habits.length === 0 && (
          <Text className="mt-4 text-sm text-brand-muted">
            Add a habit to start seeing your insights.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}
