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
              ? { ...task, title, detail, dueAt, reminderEnabled }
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
            task.id === id ? { ...task, completed: !task.completed } : task,
          ),
        })),
    }),
    {
      name: "habbitflow-tasks",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
