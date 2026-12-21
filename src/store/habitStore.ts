import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getLocalDateKey } from "../utils/date";

type Habit = {
  id: string;
  title: string;
  detail: string;
  completedDates: string[];
  reminderTime: string | null;
};

type HabitStore = {
  habits: Habit[];
  addHabit: (
    title: string,
    detail: string,
    reminderTime: string | null,
  ) => void;
  deleteHabit: (id: string) => void;
  toggleHabit: (id: string, dateKey: string) => void;
  updateHabit: (
    id: string,
    title: string,
    detail: string,
    reminderTime: string | null,
  ) => void;
};

const initialHabits: Habit[] = [
  {
    id: "water",
    title: "Drink water",
    detail: "8 glasses",
    completedDates: [],
    reminderTime: null,
  },
  {
    id: "walk",
    title: "Morning walk",
    detail: "20 minutes",
    completedDates: [],
    reminderTime: null,
  },
  {
    id: "reading",
    title: "Read a book",
    detail: "10 pages",
    completedDates: [],
    reminderTime: null,
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readPersistedHabits(persistedState: unknown): Habit[] | null {
  if (!isRecord(persistedState) || !Array.isArray(persistedState.habits)) {
    return null;
  }
  const today = getLocalDateKey();
  const habits: Habit[] = [];

  for (const savedHabit of persistedState.habits) {
    if (
      !isRecord(savedHabit) ||
      typeof savedHabit.id !== "string" ||
      typeof savedHabit.title !== "string" ||
      typeof savedHabit.detail !== "string"
    ) {
      continue;
    }

    const completedDates = Array.isArray(savedHabit.completedDates)
      ? savedHabit.completedDates.filter(
          (date): date is string => typeof date === "string",
        )
      : savedHabit.done === true
        ? [today]
        : [];

    habits.push({
      id: savedHabit.id,
      title: savedHabit.title,
      detail: savedHabit.detail,
      completedDates,
      reminderTime:
        typeof savedHabit.reminderTime === "string" &&
        /^\d{2}:\d{2}$/.test(savedHabit.reminderTime)
          ? savedHabit.reminderTime
          : null,
    });
  }
  return habits;
}

export const useHabitStore = create<HabitStore>()(
  persist(
    (set) => ({
      habits: initialHabits,

      addHabit: (title, detail, reminderTime) =>
        set((state) => ({
          habits: [
            ...state.habits,
            {
              id: Date.now().toString(),
              title,
              detail,
              completedDates: [],
              reminderTime,
            },
          ],
        })),

      deleteHabit: (id) =>
        set((state) => ({
          habits: state.habits.filter((habit) => habit.id !== id),
        })),

      toggleHabit: (id, dateKey) =>
        set((state) => ({
          habits: state.habits.map((habit) => {
            if (habit.id !== id) return habit;

            const isCompleted = habit.completedDates.includes(dateKey);

            return {
              ...habit,
              completedDates: isCompleted
                ? habit.completedDates.filter((date) => date !== dateKey)
                : [...habit.completedDates, dateKey],
            };
          }),
        })),

      updateHabit: (id, title, detail, reminderTime) =>
        set((state) => ({
          habits: state.habits.map((habit) =>
            habit.id === id ? { ...habit, title, detail, reminderTime } : habit,
          ),
        })),
    }),
    {
      name: "habbitflow-habits",
      storage: createJSONStorage(() => AsyncStorage),

      merge: (persistedState, currentState) => {
        const habits = readPersistedHabits(persistedState);

        return habits === null ? currentState : { ...currentState, habits };
      },
    },
  ),
);
