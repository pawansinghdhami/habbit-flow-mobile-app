import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { syncTaskReminders } from "../services/notificationService";
import { useTaskStore } from "../store/taskStore";
import type { RootStackParamList } from "../navigation/types";

type Props = NativeStackScreenProps<RootStackParamList, "TaskDetail">;

export default function TaskDetailScreen({ route, navigation }: Props) {
  const task = useTaskStore((state) =>
    state.tasks.find((item) => item.id === route.params.taskId),
  );
  const toggleTask = useTaskStore((state) => state.toggleTask);

  if (!task) {
    return (
      <View className="flex-1 items-center justify-center bg-brand-background p-6">
        <Text className="text-brand-text">Task nahi mila.</Text>
        <Pressable onPress={() => navigation.goBack()} className="mt-4">
          <Text className="font-semibold text-brand-purple">Go back</Text>
        </Pressable>
      </View>
    );
  }

  const taskId = task.id;

  const dueAt = new Date(task.dueAt);

  async function handleToggle() {
    toggleTask(taskId);

    try {
      await syncTaskReminders(useTaskStore.getState().tasks);
    } catch (error) {
      console.error("Failed to sync task reminders:", error);
      Alert.alert(
        "Reminder update failed",
        "Task update ho gaya, lekin reminders update nahi ho paaye.",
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
        {task.title}
      </Text>

      <View className="mt-6 rounded-2xl bg-brand-surface p-4">
        <Text className="text-sm text-brand-muted">Due</Text>
        <Text className="mt-2 text-lg font-semibold text-brand-text">
          {dueAt.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </Text>
        <Text className="mt-1 text-base text-brand-muted">
          {dueAt.toLocaleTimeString(undefined, {
            hour: "numeric",
            minute: "2-digit",
          })}
        </Text>
      </View>

      <View className="mt-4 rounded-2xl bg-brand-surface p-4">
        <Text className="text-sm text-brand-muted">Details</Text>
        <Text className="mt-2 text-base text-brand-text">
          {task.detail || "No additional details."}
        </Text>
      </View>

      <View className="mt-4 rounded-2xl bg-brand-surface p-4">
        <Text className="text-sm text-brand-muted">Reminders</Text>
        <Text className="mt-2 text-base text-brand-text">
          {task.reminderEnabled ? "30, 15, and 5 minutes before" : "Off"}
        </Text>
      </View>

      <Pressable
        onPress={() => void handleToggle()}
        className="mt-6 items-center rounded-xl bg-brand-purple-strong py-4"
      >
        <Text className="font-semibold text-white">
          {task.completed ? "Mark incomplete" : "Mark complete"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}
