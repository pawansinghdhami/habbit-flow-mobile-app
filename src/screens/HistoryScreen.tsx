import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useHabitStore } from "../store/habitStore";
import { getLocalDateKey } from "../utils/date";
import { useThemeStore } from "../store/themeStore";

type CalendarDay = {
  day: number;
  dateKey: string;
  completedCount: number;
};

type HistoryScreenProps = {
  onBack?: () => void;
};

export default function HistoryScreen({ onBack }: HistoryScreenProps) {
  const themeMode = useThemeStore((state) => state.mode);

  const habits = useHabitStore((state) => state.habits);

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const date = new Date();
    date.setDate(1);
    date.setHours(12, 0, 0, 0);
    return date;
  });

  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    getLocalDateKey(),
  );

  const todayKey = getLocalDateKey();
  const currentMonth = new Date();

  const isCurrentMonth =
    visibleMonth.getFullYear() === currentMonth.getFullYear() &&
    visibleMonth.getMonth() === currentMonth.getMonth();

  function changeMonth(offset: number) {
    const nextMonth = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth() + offset,
      1,
      12,
    );

    setVisibleMonth(nextMonth);
    setSelectedDateKey(getLocalDateKey(nextMonth));
  }

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDay = new Date(year, month, 1, 12);
  const numberOfDays = new Date(year, month + 1, 0).getDate();

  const calendarCells: (CalendarDay | null)[] = [
    ...Array.from({ length: firstDay.getDay() }, () => null),
    ...Array.from({ length: numberOfDays }, (_, index) => {
      const day = index + 1;
      const date = new Date(year, month, day, 12);
      const dateKey = getLocalDateKey(date);

      return {
        day,
        dateKey,
        completedCount: habits.filter((habit) =>
          habit.completedDates.includes(dateKey),
        ).length,
      };
    }),
  ];

  while (calendarCells.length % 7 !== 0) {
    calendarCells.push(null);
  }

  const [selectedYear, selectedMonth, selectedDay] = selectedDateKey
    .split("-")
    .map(Number);
  const selectedDate = new Date(
    selectedYear,
    selectedMonth - 1,
    selectedDay,
    12,
  );

  const selectedHabits = habits.map((habit) => ({
    ...habit,
    done: habit.completedDates.includes(selectedDateKey),
  }));

  const selectedCompletedCount = selectedHabits.filter(
    (habit) => habit.done,
  ).length;

  return (
    <ScrollView
      className="flex-1 bg-brand-background"
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <View className="px-6 pt-6">
        {onBack && (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            className="self-start rounded-full bg-brand-elevated px-4 py-2"
          >
            <Text className="font-semibold text-brand-text">‹ Today</Text>
          </Pressable>
        )}

        <Text className="mt-6 text-3xl font-bold text-brand-text">
          Habit history
        </Text>
        <Text className="mt-2 text-base text-brand-muted">
          Review your daily progress
        </Text>

        <View className="mt-8 rounded-3xl border border-brand-outline bg-brand-surface p-4">
          <View className="mb-5 flex-row items-center justify-between">
            <Pressable
              onPress={() => changeMonth(-1)}
              accessibilityRole="button"
              accessibilityLabel="Previous Month"
              className="rounded-full bg-brand-elevated px-4 py-2"
            >
              <Text className="text-lg font-semibold text-brand-text">‹</Text>
            </Pressable>

            <Text className="text-lg font-bold text-brand-text">
              {visibleMonth.toLocaleDateString(undefined, {
                month: "long",
                year: "numeric",
              })}
            </Text>

            <Pressable
              onPress={() => changeMonth(1)}
              disabled={isCurrentMonth}
              accessibilityRole="button"
              accessibilityLabel="Next Month"
              className={`rounded-full bg-brand-elevated px-4 py-2 ${
                isCurrentMonth ? "opacity-40" : ""
              }`}
            >
              <Text className="text-lg font-semibold text-brand-text">›</Text>
            </Pressable>
          </View>

          <View className="mb-2 flex-row">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <Text
                key={day}
                className="flex-1 text-center text-xs font-medium text-brand-muted"
              >
                {day}
              </Text>
            ))}
          </View>
          {Array.from({ length: calendarCells.length / 7 }, (_, weekIndex) => (
            <View key={weekIndex} className="flex-row">
              {calendarCells
                .slice(weekIndex * 7, weekIndex * 7 + 7)
                .map((cell, dayIndex) => {
                  if (!cell) {
                    return (
                      <View
                        key={`empty-${weekIndex}-${dayIndex}`}
                        className="h-12 flex-1"
                      />
                    );
                  }

                  const selected = cell.dateKey === selectedDateKey;
                  const futureDate = cell.dateKey > todayKey;
                  const hasCheckIn = cell.completedCount > 0;

                  return (
                    <View
                      key={cell.dateKey}
                      className="h-12 flex-1 items-center justify-center"
                    >
                      <Pressable
                        onPress={() => setSelectedDateKey(cell.dateKey)}
                        disabled={futureDate}
                        accessibilityRole="button"
                        accessibilityLabel={`${cell.dateKey}, ${cell.completedCount} of ${habits.length} habits completed`}
                        accessibilityState={{ selected, disabled: futureDate }}
                        android_ripple={{
                          color: "transparent",
                          borderless: false,
                        }}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 16,
                          overflow: "hidden",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: selected
                            ? themeMode === "dark"
                              ? "#7C3AED"
                              : "#6D28D9"
                            : "transparent",
                        }}
                      >
                        <Text
                          className={`text-sm ${
                            selected
                              ? "font-bold text-white"
                              : futureDate
                                ? "text-brand-outline"
                                : "text-brand-text"
                          }`}
                        >
                          {cell.day}
                        </Text>
                      </Pressable>

                      <View
                        className={`mt-1 h-1.5 w-1.5 rounded-full ${
                          hasCheckIn ? "bg-brand-purple" : "bg-brand-outline"
                        }`}
                      />
                    </View>
                  );
                })}
            </View>
          ))}
        </View>
        <View className="mt-6 rounded-2xl border border-brand-outline bg-brand-surface p-5">
          <Text className="text-lg font-bold text-brand-text">
            {selectedDate.toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </Text>

          <Text className="mt-2 text-sm text-brand-muted">
            {selectedCompletedCount} of {habits.length} habits completed
          </Text>

          <View className="mt-4 gap-3">
            {selectedHabits.length === 0 ? (
              <Text className="text-sm text-brand-muted">
                No habits to show yet.
              </Text>
            ) : (
              selectedHabits.map((habit) => (
                <View
                  key={habit.id}
                  className="flex-row items-center justify-between"
                >
                  <Text className="flex-1 text-sm text-brand-text">
                    {habit.title}
                  </Text>
                  <Text
                    className={`text-sm font-semibold ${
                      habit.done ? "text-brand-purple" : "text-brand-muted"
                    }`}
                  >
                    {habit.done ? "Completed" : "Not completed"}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
