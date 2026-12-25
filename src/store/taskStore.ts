import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Task = {
  id: string;
  title: string;
  detail: string;
  dueAt: string;
  reminderEnabled: boolean;
  completed: boolean;
  snoozedUntil?: string | null;
};

type TaskStore = {
  tasks: Task[];
  addTask: (
    title: string,
    detail: string,
    dueAt: string,
    reminderEnabled: boolean,
  ) => void;
  updateTask: (
    id: string,
    title: string,
    detail: string,
    dueAt: string,
    reminderEnabled: boolean,
  ) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  setTaskCompleted: (id: string, completed: boolean) => void;
  setTaskSnoozedUntil: (id: string, snoozedUntil: string) => void;
};

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: [],

      addTask: (title, detail, dueAt, reminderEnabled) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              id: Date.now().toString(),
              title,
              detail,
              dueAt,
              reminderEnabled,
              completed: false,
            },
          ],
        })),

      updateTask: (id, title, detail, dueAt, reminderEnabled) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? {
                  ...task,
                  title,
                  detail,
                  dueAt,
                  reminderEnabled,
                  snoozedUntil: null,
                }
              : task,
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        })),

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, completed: !task.completed, snoozedUntil: null }
              : task,
          ),
        })),

      setTaskCompleted: (id, completed) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, completed, snoozedUntil: null } : task,
          ),
        })),

      setTaskSnoozedUntil: (id, snoozedUntil) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id && !task.completed
              ? { ...task, snoozedUntil }
              : task,
          ),
        })),
    }),
    {
      name: "habbitflow-tasks",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
