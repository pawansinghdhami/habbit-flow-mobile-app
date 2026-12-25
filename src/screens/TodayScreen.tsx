import { useEffect, useState } from "react";
import {
  Alert,
  AppState,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import AddHabitForm from "../components/AddHabitForm";
import HabitCard from "../components/HabitCard";
import DashBoardHero from "../components/DashboardHero";
import { useHabitStore } from "../store/habitStore";
import { getCurrentStreak, getLocalDateKey } from "../utils/date";
import { useThemeStore } from "../store/themeStore";
import {
  syncHabitReminders,
  syncTaskReminders,
} from "../services/notificationService";
import AddTaskForm from "../components/AddTaskForm";
import TaskCard from "../components/TaskCard";
import { useTaskStore } from "../store/taskStore";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { CompositeNavigationProp } from "@react-navigation/native";
import type { MainTabParamList, RootStackParamList } from "../navigation/types";

async function refreshReminderSchedule(askPermission = false) {
  try {
    const result = await syncHabitReminders(
      useHabitStore.getState().habits,
      askPermission,
    );

    if (!result.permissionGranted && askPermission) {
      Alert.alert(
        "Notifications are off",
        "Habit save ho gayi, lekin reminders ke liye device settings mein notifications allow karein.",
      );
    }
    if (result.truncated) {
      Alert.alert(
        "Some reminders were not scheduled",
        "Device ki pending notification limit ki wajah se kuch reminders schedule nahi ho paaye.",
      );
    }
  } catch (error) {
    console.error("Failed to sync habit reminders:", error);
    Alert.alert(
      "Reminder update failed",
      "Habit save ho gayi, lekin reminders update nahi ho paaye.",
    );
  }
}

async function refreshTaskReminderSchedule(askPermission = false) {
  try {
    const result = await syncTaskReminders(
      useTaskStore.getState().tasks,
      askPermission,
    );

    if (!result.permissionGranted && askPermission) {
      Alert.alert(
        "Notifications are off",
        "Task save ho gye, lekin reminders ke liye device settings mein notifications allow karein.",
      );
    }

    if (result.truncated) {
      Alert.alert(
        "Some reminders were not scheduled",
        "Device ki pending notification limit ki wajah se kuch reminders schedule nahi ho paaye.",
      );
    }
  } catch (error) {
    console.error("Failed to sync task reminders:", error);
    Alert.alert(
      "Task reminder update failed",
      "Task list update ho gayi, lekin reminders update nahi ho paaye.",
    );
  }
}

async function refreshAllReminderSchedules() {
  await refreshReminderSchedule();
  await refreshTaskReminderSchedule();
}

export default function TodayScreen() {
  const themeMode = useThemeStore((state) => state.mode);
  const setThemeMode = useThemeStore((state) => state.setMode);

  const habits = useHabitStore((state) => state.habits);
  const addHabit = useHabitStore((state) => state.addHabit);
  const deleteHabit = useHabitStore((state) => state.deleteHabit);
  const updateHabit = useHabitStore((state) => state.updateHabit);

  const tasks = useTaskStore((state) => state.tasks);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const toggleTask = useTaskStore((state) => state.toggleTask);

  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const toggleHabit = useHabitStore((state) => state.toggleHabit);
  const [isAddFormVisible, setIsAddFormVisible] = useState(false);

  const [isAddTaskFormVisible, setIsAddTaskFormVisible] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const navigation =
    useNavigation<
      CompositeNavigationProp<
        BottomTabNavigationProp<MainTabParamList, "Today">,
        NativeStackNavigationProp<RootStackParamList>
      >
    >();

  const [activeTab, setActiveTab] = useState<"habits" | "tasks">("habits");

  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const tomorrowStart = new Date(today);
  tomorrowStart.setHours(0, 0, 0, 0);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);

  const sortByDueAt = (a: (typeof tasks)[number], b: (typeof tasks)[number]) =>
    new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();

  const todayAndOverdueTasks = tasks
    .filter((task) => {
      const dueAt = new Date(task.dueAt);
      const isToday = getLocalDateKey(dueAt) === todayKey;
      const isIncompleteOverdue = !task.completed && dueAt < today;
      return isToday || isIncompleteOverdue;
    })
    .sort(sortByDueAt);

  const upcomingTasks = tasks
    .filter((task) => new Date(task.dueAt) >= tomorrowStart)
    .sort(sortByDueAt);

  function renderTask(task: (typeof tasks)[number]) {
    const isOverdue = !task.completed && new Date(task.dueAt) < new Date();

    return (
      <View key={task.id}>
        <TaskCard
          task={task}
          isOverdue={isOverdue}
          onToggle={(id) => {
            toggleTask(id);
            void refreshTaskReminderSchedule();
          }}
          onDelete={(id) => {
            deleteTask(id);
            void refreshTaskReminderSchedule();
          }}
          onEdit={() => {
            setIsAddTaskFormVisible(false);
            setEditingTaskId(task.id);
          }}
          onOpen={() => navigation.navigate("TaskDetail", { taskId: task.id })}
        />

        {editingTaskId === task.id && (
          <AddTaskForm
            key={`edit-task-${task.id}`}
            initialTitle={task.title}
            initialDetail={task.detail}
            initialDueAt={task.dueAt}
            initialReminderEnabled={task.reminderEnabled}
            submitLabel="Save changes"
            onCancel={() => setEditingTaskId(null)}
            onSave={(title, detail, dueAt, reminderEnabled) => {
              updateTask(task.id, title, detail, dueAt, reminderEnabled);
              void refreshTaskReminderSchedule(reminderEnabled);
              setEditingTaskId(null);
            }}
          />
        )}
      </View>
    );
  }

  const [isHistoryVisible, setIsHistoryVisible] = useState(false);

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    return {
      dateKey: getLocalDateKey(date),
      dayLabel: String(date.getDate()),
    };
  });

  const todayHabits = habits.map((habit) => ({
    ...habit,
    done: habit.completedDates.includes(todayKey),
    currentStreak: getCurrentStreak(habit.completedDates, today),
    weekHistory: weekDays.map(({ dateKey, dayLabel }) => ({
      dateKey,
      dayLabel,
      completed: habit.completedDates.includes(dateKey),
    })),
  }));

  const completedCount = todayHabits.filter((habit) => habit.done).length;

  const weeklyCompletedCount = todayHabits.reduce(
    (count, habit) =>
      count + habit.weekHistory.filter((day) => day.completed).length,
    0,
  );
  const weeklyPossibleCount = habits.length * weekDays.length;
  const weeklyPercentage =
    weeklyPossibleCount > 0
      ? Math.round((weeklyCompletedCount / weeklyPossibleCount) * 100)
      : 0;

  const hour = today.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const dateLabel = today.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  useEffect(() => {
    const syncWhenHydrated = () => {
      if (
        useHabitStore.persist.hasHydrated() &&
        useTaskStore.persist.hasHydrated()
      ) {
        void refreshAllReminderSchedules();
      }
    };

    const unsubscribeHabitHydration =
      useHabitStore.persist.onFinishHydration(syncWhenHydrated);
    const unsubscribeTaskHydration =
      useTaskStore.persist.onFinishHydration(syncWhenHydrated);

    syncWhenHydrated();

    const appStateSubscription = AppState.addEventListener(
      "change",
      (state) => {
        if (state === "active") syncWhenHydrated();
      },
    );

    return () => {
      unsubscribeHabitHydration();
      unsubscribeTaskHydration();
      appStateSubscription.remove();
    };
  }, []);

  return (
    <ScrollView
      className="flex-1 bg-brand-background"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <View className="px-6 pt-6">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-bold tracking-widest text-brand-purple">
            HABBITFLOW
          </Text>
          <Pressable
            onPress={() =>
              setThemeMode(themeMode === "dark" ? "light" : "dark")
            }
            accessibilityRole="button"
            accessibilityLabel={`Switch to ${themeMode === "dark" ? "light" : "dark"} mode`}
            className="h-10 w-10 items-center justify-center rounded-full bg-brand-elevated"
          >
            <Text className="text-xl text-brand-text">
              {themeMode === "dark" ? "☀︎" : "☾"}
            </Text>
          </Pressable>
        </View>

        <View className="mt-6 flex-row rounded-xl bg-brand-elevated p-1">
          {(["habits", "tasks"] as const).map((tab) => {
            const isActive = activeTab === tab;

            return (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                className={`flex-1 items-center rounded-lg py-3 ${
                  isActive ? "bg-brand-purple-strong" : ""
                }`}
              >
                <Text
                  className={`font-semibold capitalize ${
                    isActive ? "text-white" : "text-brand-muted"
                  }`}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {activeTab === "habits" && (
          <>
            <DashBoardHero
              greeting={greeting}
              dateLabel={dateLabel}
              completedCount={completedCount}
              totalHabits={habits.length}
              weeklyPercentage={weeklyPercentage}
            />

            <Pressable
              onPress={() => navigation.navigate("History")}
              accessibilityRole="button"
              className="mt-4 items-center rounded-xl border border-brand-outline bg-brand-surface py-3"
              style={{
                elevation: 3,
                shadowColor: "#241833",
                shadowOpacity: 0.1,
                shadowRadius: 7,
                shadowOffset: { width: 0, height: 3 },
              }}
            >
              <Text className="font-semibold text-brand-purple">
                View calendar & history
              </Text>
            </Pressable>

            <View className="mt-9 flex-row items-center justify-between">
              <Text className="text-xl font-bold text-brand-text">
                Your habits
              </Text>
              <Pressable
                onPress={() => {
                  setEditingHabitId(null);
                  setIsAddFormVisible((visible) => !visible);
                }}
                className="rounded-full bg-brand-purple-strong px-4 py-2"
              >
                <Text className="text-sm font-semibold text-white">
                  {isAddFormVisible ? "Cancel" : "+ Add Habit"}
                </Text>
              </Pressable>
            </View>

            {isAddFormVisible && (
              <AddHabitForm
                onCancel={() => setIsAddFormVisible(false)}
                onSave={(title, detail, reminderTime) => {
                  addHabit(title, detail, reminderTime);
                  setIsAddFormVisible(false);
                  void refreshReminderSchedule(reminderTime !== null);
                }}
              />
            )}

            <View className="mt-4 gap-3">
              {todayHabits.map((habit) => (
                <View key={habit.id}>
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    onToggle={(id) => {
                      toggleHabit(id, todayKey);
                      void refreshReminderSchedule();
                    }}
                    onDelete={(id) => {
                      deleteHabit(id);
                      void refreshReminderSchedule();
                    }}
                    onEdit={() => {
                      setIsAddFormVisible(false);
                      setEditingHabitId(habit.id);
                    }}
                    currentStreak={habit.currentStreak}
                    weekHistory={habit.weekHistory}
                    onOpen={() =>
                      navigation.navigate("HabitDetail", { habitId: habit.id })
                    }
                  />
                  {editingHabitId === habit.id && (
                    <AddHabitForm
                      key={`edit-${habit.id}`}
                      initialTitle={habit.title}
                      initialDetail={habit.detail}
                      initialReminderTime={habit.reminderTime}
                      submitLabel="Save changes"
                      onCancel={() => setEditingHabitId(null)}
                      onSave={(title, detail, reminderTime) => {
                        updateHabit(habit.id, title, detail, reminderTime);
                        setEditingHabitId(null);
                        void refreshReminderSchedule(reminderTime !== null);
                      }}
                    />
                  )}
                </View>
              ))}
            </View>
          </>
        )}

        {activeTab === "tasks" && (
          <View className="mt-10">
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-bold text-brand-text">Tasks</Text>

              <Pressable
                onPress={() => {
                  setEditingTaskId(null);
                  setIsAddTaskFormVisible((visible) => !visible);
                }}
                className="rounded-full bg-brand-purple-strong px-4 py-2"
              >
                <Text className="text-sm font-semibold text-white">
                  {isAddTaskFormVisible ? "Cancel" : "+ Add Task"}
                </Text>
              </Pressable>
            </View>

            {isAddTaskFormVisible && (
              <AddTaskForm
                onCancel={() => setIsAddTaskFormVisible(false)}
                onSave={(title, detail, dueAt, reminderEnabled) => {
                  addTask(title, detail, dueAt, reminderEnabled);
                  void refreshTaskReminderSchedule(reminderEnabled);
                  setIsAddTaskFormVisible(false);
                }}
              />
            )}

            <Text className="mb-3 mt-5 text-base font-semibold text-brand-text">
              Today & overdue
            </Text>

            <View className="gap-3">
              {todayAndOverdueTasks.length > 0 ? (
                todayAndOverdueTasks.map(renderTask)
              ) : (
                <Text className="text-sm text-brand-muted">
                  No tasks due today.
                </Text>
              )}
            </View>

            <Text className="mb-3 mt-6 text-base font-semibold text-brand-text">
              Upcoming
            </Text>

            <View className="gap-3">
              {upcomingTasks.length > 0 ? (
                upcomingTasks.map(renderTask)
              ) : (
                <Text className="text-sm text-brand-muted">
                  No upcoming tasks.
                </Text>
              )}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
