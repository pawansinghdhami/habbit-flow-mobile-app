import { Alert, Pressable, Text, View } from "react-native";

type HabitCardProps = {
  habit: {
    id: string;
    title: string;
    detail: string;
    done: boolean;
  };
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  currentStreak: number;
  onEdit: () => void;
  weekHistory: {
    dateKey: string;
    dayLabel: string;
    completed: boolean;
  }[];
  onOpen: () => void;
};

export default function HabitCard({
  habit,
  onToggle,
  onDelete,
  currentStreak,
  onEdit,
  weekHistory,
  onOpen,
}: HabitCardProps) {
  function confirmDelete() {
    Alert.alert(
      "Delete habit?",
      `“${habit.title}” and its completion history will be deleted.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => onDelete(habit.id),
        },
      ],
    );
  }

  return (
    <View
      className="flex-row items-center rounded-2xl border border-brand-outline bg-brand-surface p-3"
      style={{
        elevation: 4,
        shadowColor: "#241833",
        shadowOpacity: 0.12,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
      }}
    >
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`View details: ${habit.title}`}
        className="flex-1"
      >
        <View>
          <View className="flex-row items-center">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-brand-elevated">
              <Text className="text-lg font-bold text-brand-purple">
                {habit.title.charAt(0)}
              </Text>
            </View>

            <View className="ml-4 flex-1">
              <Text className="text-base font-semibold text-brand-text">
                {habit.title}
              </Text>
              <Text className="mt-1 text-sm text-brand-muted">
                {habit.detail}
              </Text>

              {currentStreak > 0 && (
                <Text className="mt-1 text-xs font-medium text-brand-purple">
                  {currentStreak} day{currentStreak === 1 ? "" : "s"} streak
                </Text>
              )}
            </View>
          </View>

          <View className="mt-3">
            <Text className="mb-1 text-[10px] text-brand-muted">
              LAST 7 DAYS
            </Text>

            <View className="flex-row justify-between">
              {weekHistory.map((day) => (
                <View
                  key={day.dateKey}
                  accessible
                  accessibilityLabel={`${day.dayLabel}: ${
                    day.completed ? "completed" : "not completed"
                  }`}
                  className="items-center"
                >
                  <Text className="text-[10px] text-brand-muted">
                    {day.dayLabel}
                  </Text>
                  <View
                    className={`mt-1 h-3 w-3 rounded-full border ${
                      day.completed
                        ? "border-brand-purple bg-brand-purple"
                        : "border-brand-outline"
                    }`}
                  />
                </View>
              ))}
            </View>
          </View>
        </View>
      </Pressable>

      <Pressable
        onPress={() => onToggle(habit.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: habit.done }}
        accessibilityLabel={`${habit.done ? "Mark incomplete" : "Mark complete"}: ${habit.title}`}
        className="ml-2 h-10 w-10 items-center justify-center"
      >
        <View
          className={`h-6 w-6 items-center justify-center rounded-full border ${
            habit.done
              ? "border-brand-purple bg-brand-purple"
              : "border-brand-outline"
          }`}
        >
          {habit.done && (
            <Text className="text-xs font-bold text-brand-background">✓</Text>
          )}
        </View>
      </Pressable>

      <View className="ml-2 gap-2">
        <Pressable
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${habit.title}`}
          className="items-center rounded-lg bg-brand-elevated px-3 py-2"
        >
          <Text className="text-sm font-semibold text-brand-text">Edit</Text>
        </Pressable>

        <Pressable
          onPress={confirmDelete}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${habit.title}`}
          className="items-center rounded-lg bg-brand-elevated px-3 py-2"
        >
          <Text className="text-sm font-semibold text-red-400">Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}
