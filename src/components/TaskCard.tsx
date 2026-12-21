import { Alert, Pressable, Text, View } from "react-native";
import type { Task } from "../store/taskStore";

type TaskCardProps = {
  task: Task;
  isOverdue: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: () => void;
};

export default function TaskCard({
  task,
  isOverdue,
  onToggle,
  onDelete,
  onEdit,
}: TaskCardProps) {
  function confirmDelete() {
    Alert.alert("Delete task?", `“${task.title}” will be deleted.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDelete(task.id),
      },
    ]);
  }

  const dueAt = new Date(task.dueAt);

  return (
    <View className="flex-row items-center rounded-2xl border border-brand-outline bg-brand-surface p-3">
      <Pressable
        onPress={() => onToggle(task.id)}
        accessibilityRole="button"
        accessibilityLabel={`${task.completed ? "Mark incomplete" : "Mark complete"}: ${task.title}`}
        className="flex-1 flex-row items-center"
      >
        <View
          className={`h-6 w-6 items-center justify-center rounded-full border ${
            task.completed
              ? "border-brand-purple bg-brand-purple"
              : "border-brand-outline"
          }`}
        >
          {task.completed && (
            <Text className="text-xs font-bold text-brand-background">✓</Text>
          )}
        </View>

        <View className="ml-3 flex-1">
          <Text
            className={`text-base font-semibold ${
              task.completed ? "text-brand-muted" : "text-brand-text"
            }`}
          >
            {task.title}
          </Text>
          {task.detail.length > 0 && (
            <Text className="mt-1 text-sm text-brand-muted">{task.detail}</Text>
          )}

          <Text className="mt-1 text-xs text-brand-muted">
            {dueAt.toLocaleDateString()} ·{" "}
            {dueAt.toLocaleTimeString(undefined, {
              hour: "numeric",
              minute: "2-digit",
            })}
          </Text>

          {isOverdue && (
            <Text className="mt-1 text-xs font-semibold text-red-400">
              Overdue
            </Text>
          )}
        </View>
      </Pressable>

      <View className="ml-2 gap-2">
        <Pressable
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${task.title}`}
          className="items-center rounded-lg bg-brand-elevated px-3 py-2"
        >
          <Text className="text-sm font-semibold text-brand-text">Edit</Text>
        </Pressable>

        <Pressable
          onPress={confirmDelete}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${task.title}`}
          className="items-center rounded-lg bg-brand-elevated px-3 py-2"
        >
          <Text className="text-sm font-semibold text-red-400">Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}
