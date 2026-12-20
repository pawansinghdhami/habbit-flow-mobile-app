import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import AddHabitForm from "../components/AddHabitForm";
import HabitCard from "../components/HabitCard";
import ProgressCard from "../components/ProgressCard";
import { useHabitStore } from "../store/habitStore";
import { getCurrentStreak, getLocalDateKey } from "../utils/date";
import { useThemeStore } from "../store/themeStore";

export default function TodayScreen() {
  const themeMode = useThemeStore((state) => state.mode);
  const setThemeMode = useThemeStore((state) => state.setMode);

  const habits = useHabitStore((state) => state.habits);
  const todayKey = getLocalDateKey();
  const today = new Date();

  const addHabit = useHabitStore((state) => state.addHabit);
  const deleteHabit = useHabitStore((state) => state.deleteHabit);
  const updateHabit = useHabitStore((state) => state.updateHabit);

  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);

  const toggleHabit = useHabitStore((state) => state.toggleHabit);
  const [isAddFormVisible, setIsAddFormVisible] = useState(false);

  const todayHabits = habits.map((habit) => ({
    ...habit,
    done: habit.completedDates.includes(todayKey),
    currentStreak: getCurrentStreak(habit.completedDates, today),
  }));

  const completedCount = todayHabits.filter((habit) => habit.done).length;

  return (
    <ScrollView
      className="flex-1"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <View className="px-6 pt-6">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-bold tracking-widest text-brand-purple">
            HABBITFLOW
          </Text>
          <View className="flex-row gap-2">
            {(["light", "dark"] as const).map((mode) => {
              const selected = themeMode === mode;

              return (
                <Pressable
                  key={mode}
                  onPress={() => setThemeMode(mode)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  className={`rounded-full px-3 py-2 ${
                    selected ? "bg-brand-purple-strong" : "bg-brand-elevated"
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      selected ? "text-white" : "text-brand-text"
                    }`}
                  >
                    {mode === "light" ? "Light" : "Dark"}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text className="mt-8 text-3xl font-bold text-brand-text">
          Your day, your way.
        </Text>
        <Text className="mt-2 text-base text-brand-muted">
          A little progress adds up.
        </Text>

        <ProgressCard completedCount={completedCount} total={habits.length} />

        <View className="mt-9 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-brand-text">Your habits</Text>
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
            onSave={(title, detail) => {
              addHabit(title, detail);
              setIsAddFormVisible(false);
            }}
          />
        )}

        <View className="mt-4 gap-3">
          {todayHabits.map((habit) => (
            <View key={habit.id}>
              <HabitCard
                key={habit.id}
                habit={habit}
                onToggle={(id) => toggleHabit(id, todayKey)}
                onDelete={deleteHabit}
                onEdit={() => {
                  setIsAddFormVisible(false);
                  setEditingHabitId(habit.id);
                }}
                currentStreak={habit.currentStreak}
              />
              {editingHabitId === habit.id && (
                <AddHabitForm
                  key={`edit-${habit.id}`}
                  initialTitle={habit.title}
                  initialDetail={habit.detail}
                  submitLabel="Save changes"
                  onCancel={() => setEditingHabitId(null)}
                  onSave={(title, detail) => {
                    updateHabit(habit.id, title, detail);
                    setEditingHabitId(null);
                  }}
                />
              )}
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
