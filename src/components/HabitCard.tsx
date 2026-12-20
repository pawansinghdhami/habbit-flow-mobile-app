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
};

export default function HabitCard({
  habit,
  onToggle,
  onDelete,
  currentStreak,
  onEdit,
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
    <View className="flex-row items-center rounded-2xl border border-brand-outline bg-brand-surface p-3">
      <Pressable
        onPress={() => onToggle(habit.id)}
        accessibilityRole="button"
        accessibilityLabel={`${habit.done ? "Mark incomplete" : "Mark complete"}: ${habit.title}`}
        className="flex-1 flex-row items-center"
      >
        <View className="h-12 w-12 items-center justify-center rounded-xl bg-brand-elevated">
          <Text className="text-lg font-bold text-brand-purple">
            {habit.title.charAt(0)}
          </Text>
        </View>

        <View className="ml-4 flex-1">
          <Text className="text-base font-semibold text-brand-text">
            {habit.title}
          </Text>
          <Text className="mt-1 text-sm text-brand-muted">{habit.detail}</Text>

          {currentStreak > 0 && (
            <Text className="mt-1 text-xs font-medium text-brand-purple">
              {currentStreak} day{currentStreak === 1 ? "" : "s"} streak
            </Text>
          )}
        </View>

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
