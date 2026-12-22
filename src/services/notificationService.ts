import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { getLocalDateKey } from "../utils/date";

type ReminderHabit = {
  id: string;
  title: string;
  reminderTime: string | null;
  completedDates: string[];
};

type ReminderTask = {
  id: string;
  title: string;
  dueAt: string;
  reminderEnabled: boolean;
  completed: boolean;
};

const REMINDER_SOURCE = "habbitflow-reminder";
const TASK_REMINDER_SOURCE = "habbitflow-task-reminder";

const REMINDER_OFFSETS = [30, 15, 5] as const;
const DAYS_AHEAD = 7;

export type ReminderSyncResult = {
  permissionGranted: boolean;
  scheduledCount: number;
  truncated: boolean;
};

async function cancelManagedReminders(source: string) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();

  for (const request of scheduled) {
    const data = request.content.data;

    if (
      typeof data === "object" &&
      data !== null &&
      "source" in data &&
      data.source === source
    ) {
      await Notifications.cancelScheduledNotificationAsync(request.identifier);
    }
  }
}

async function getAvailableNotificationSlots(limit: number) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return Math.max(0, limit - scheduled.length);
}

function getPlatformNotificationLimit() {
  return Platform.OS === "ios" ? 60 : 450;
}

export async function syncHabitReminders(
  habits: ReminderHabit[],
  askPermission = false,
): Promise<ReminderSyncResult> {
  const enabledHabits = habits.filter((habit) => habit.reminderTime !== null);

  if (enabledHabits.length === 0) {
    await cancelManagedReminders(REMINDER_SOURCE);
    return { permissionGranted: true, scheduledCount: 0, truncated: false };
  }

  const permission = askPermission
    ? await Notifications.requestPermissionsAsync()
    : await Notifications.getPermissionsAsync();

  if (!permission.granted) {
    await cancelManagedReminders(REMINDER_SOURCE);
    return { permissionGranted: false, scheduledCount: 0, truncated: false };
  }

  await cancelManagedReminders(REMINDER_SOURCE);

  const now = new Date();
  const requests: {
    habit: ReminderHabit;
    targetDate: Date;
    fireAt: Date;
    minutesBefore: number;
  }[] = [];

  for (let dayOffset = 0; dayOffset < DAYS_AHEAD; dayOffset += 1) {
    for (const habit of enabledHabits) {
      const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(habit.reminderTime!);

      if (!match) {
        throw new Error(`Invalid reminder time for habit "${habit.title}".`);
      }

      const targetDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + dayOffset,
        12,
      );
      targetDate.setHours(Number(match[1]), Number(match[2]), 0, 0);

      const targetDateKey = getLocalDateKey(targetDate);
      if (habit.completedDates.includes(targetDateKey)) continue;

      for (const minutesBefore of REMINDER_OFFSETS) {
        const fireAt = new Date(targetDate.getTime() - minutesBefore * 60_000);

        if (fireAt <= now) continue;

        requests.push({ habit, targetDate, fireAt, minutesBefore });
      }
    }
  }

  requests.sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime());
  const platformLimit = getPlatformNotificationLimit();
  const availableSlots = await getAvailableNotificationSlots(platformLimit);
  const selectedRequests = requests.slice(0, availableSlots);

  for (const request of selectedRequests) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: request.habit.title,
        body: `Start in ${request.minutesBefore} minutes. Target time: ${request.habit.reminderTime}.`,
        sound: true,
        data: {
          source: REMINDER_SOURCE,
          habitId: request.habit.id,
          dateKey: getLocalDateKey(request.targetDate),
          minutesBefore: request.minutesBefore,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: request.fireAt,
      },
    });
  }

  return {
    permissionGranted: true,
    scheduledCount: selectedRequests.length,
    truncated: requests.length > selectedRequests.length,
  };
}

export async function syncTaskReminders(
  tasks: ReminderTask[],
  askPermission = false,
): Promise<ReminderSyncResult> {
  const enabledTasks = tasks.filter(
    (task) => task.reminderEnabled && !task.completed,
  );

  const tasksWithDates = enabledTasks.map((task) => {
    const targetDate = new Date(task.dueAt);

    if (Number.isNaN(targetDate.getTime())) {
      throw new Error(`Invalid due date for task "${task.title}".`);
    }

    return { task, targetDate };
  });

  if (enabledTasks.length === 0) {
    await cancelManagedReminders(TASK_REMINDER_SOURCE);
    return { permissionGranted: true, scheduledCount: 0, truncated: false };
  }

  const permission = askPermission
    ? await Notifications.requestPermissionsAsync()
    : await Notifications.getPermissionsAsync();

  if (!permission.granted) {
    await cancelManagedReminders(TASK_REMINDER_SOURCE);
    return { permissionGranted: false, scheduledCount: 0, truncated: false };
  }

  await cancelManagedReminders(TASK_REMINDER_SOURCE);

  const now = new Date();
  const requests: {
    task: ReminderTask;
    targetDate: Date;
    fireAt: Date;
    minutesBefore: number;
  }[] = [];

  for (const { task, targetDate } of tasksWithDates) {
    for (const minutesBefore of REMINDER_OFFSETS) {
      const fireAt = new Date(targetDate.getTime() - minutesBefore * 60_000);

      if (fireAt > now) {
        requests.push({ task, targetDate, fireAt, minutesBefore });
      }
    }
  }

  requests.sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime());

  const platformLimit = getPlatformNotificationLimit();
  const availableSlots = await getAvailableNotificationSlots(platformLimit);
  const selectedRequests = requests.slice(0, availableSlots);

  for (const request of selectedRequests) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: request.task.title,
        body: `Task due at ${request.targetDate.toLocaleTimeString(undefined, {
          hour: "numeric",
          minute: "2-digit",
        })}. Reminder: ${request.minutesBefore} minutes before.`,
        sound: true,
        data: {
          source: TASK_REMINDER_SOURCE,
          taskId: request.task.id,
          minutesBefore: request.minutesBefore,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: request.fireAt,
      },
    });
  }

  return {
    permissionGranted: true,
    scheduledCount: selectedRequests.length,
    truncated: requests.length > selectedRequests.length,
  };
}
