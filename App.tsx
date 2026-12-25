import "./global.css";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import RootNavigator from "./src/navigation/RootNavigator";
import { vars } from "nativewind";
import { useThemeStore } from "./src/store/themeStore";
import { useEffect } from "react";
import { useTaskStore } from "./src/store/taskStore";
import {
  syncTaskReminders,
  TASK_DONE_ACTION,
  TASK_REMINDER_SOURCE,
  TASK_SNOOZE_ACTION,
} from "./src/services/notificationService";

import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const themeVariables = {
  dark: vars({
    "--color-brand-background": "18 16 24", // #121018
    "--color-brand-surface": "28 25 37", // #1C1925
    "--color-brand-elevated": "41 36 53", // #292435
    "--color-brand-purple": "167 139 250", // #A78BFA
    "--color-brand-purple-strong": "139 92 246", // #8B5CF6
    "--color-brand-text": "245 242 250", // #F5F2FA
    "--color-brand-muted": "164 157 177", // #A49DB1
    "--color-brand-outline": "58 52 70", // #3A3446
    "--color-brand-success": "74 222 128", // #4ADE80
  }),
  light: vars({
    "--color-brand-background": "250 249 252", // #FFFFFF
    "--color-brand-surface": "255 255 255", // #FFFFFF
    "--color-brand-elevated": "238 234 245", // #EEEAF5
    "--color-brand-purple": "139 92 246", // #8B5CF6
    "--color-brand-purple-strong": "139 92 246",
    "--color-brand-text": "23 20 33", // #171421
    "--color-brand-muted": "112 107 124",
    "--color-brand-outline": "229 225 236",
    "--color-brand-success": "34 197 94", // #22C55E
  }),
};

const handledTaskActions = new Set<string>();

function waitForTaskStoreHydration(): Promise<void> {
  if (useTaskStore.persist.hasHydrated()) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const unsubscribe = useTaskStore.persist.onFinishHydration(() => {
      unsubscribe();
      resolve();
    });
  });
}

async function handleTaskNotificationResponse(
  response: Notifications.NotificationResponse,
) {
  const { actionIdentifier, notification } = response;
  const data = notification.request.content.data;

  const isDone = actionIdentifier === TASK_DONE_ACTION;
  const isSnooze = actionIdentifier === TASK_SNOOZE_ACTION;

  if (
    (!isDone && !isSnooze) ||
    data?.source !== TASK_REMINDER_SOURCE ||
    typeof data?.taskId !== "string"
  ) {
    return;
  }

  const responseKey = `${notification.request.identifier}:${actionIdentifier}`;
  if (handledTaskActions.has(responseKey)) return;
  handledTaskActions.add(responseKey);

  await waitForTaskStoreHydration();

  const store = useTaskStore.getState();
  if (!store.tasks.some((task) => task.id === data.taskId)) return;

  if (isDone) {
    store.setTaskCompleted(data.taskId, true);
  } else {
    store.setTaskSnoozedUntil(
      data.taskId,
      new Date(Date.now() + 10 * 60_000).toISOString(),
    );
  }

  await syncTaskReminders(useTaskStore.getState().tasks);

}

export default function App() {
  const themeMode = useThemeStore((state) => state.mode);

  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        void handleTaskNotificationResponse(response).catch((error) => {
          console.error("Failed to handle task notification action:", error);
        });
      },
    );

    void Notifications.getLastNotificationResponseAsync()
      .then(async (response) => {
        if (!response) return;

        await handleTaskNotificationResponse(response);
        await Notifications.clearLastNotificationResponseAsync();
      })
      .catch((error) => {
        console.error("Failed to read the last notification response:", error);
      });

    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView
        className="flex-1 bg-brand-background"
        style={themeVariables[themeMode]}
      >
        <StatusBar style={themeMode === "dark" ? "light" : "dark"} />
        <RootNavigator />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
