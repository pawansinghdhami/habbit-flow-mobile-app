import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { getLocalDateKey } from "../utils/date";

type ReminderHabit = {
  id: string;
  title: string;
  reminderTime: string | null;
  completedDates: string[];
};

const REMINDER_SOURCE = "habbitflow-reminder";
const REMINDER_OFFSETS = [30, 15, 5] as const;
const DAYS_AHEAD = 7;

export type ReminderSyncResult = {
  permissionGranted: boolean;
  scheduledCount: number;
  truncated: boolean;
};

async function cancelManagedReminders() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();

  for (const request of scheduled) {
    const data = request.content.data;
    if (
      typeof data === "object" &&
      data !== null &&
      "source" in data &&
      data.source === REMINDER_SOURCE
    ) {
      await Notifications.cancelScheduledNotificationAsync(request.identifier);
    }
  }
}

export async function syncHabitReminders(
  habits: ReminderHabit[],
  askPermission = false,
): Promise<ReminderSyncResult> {
  const enabledHabits = habits.filter((habit) => habit.reminderTime !== null);

  if (enabledHabits.length === 0) {
    await cancelManagedReminders();
    return { permissionGranted: true, scheduledCount: 0, truncated: false };
  }

  const permission = askPermission
    ? await Notifications.requestPermissionsAsync()
    : await Notifications.getPermissionsAsync();

  if (!permission.granted) {
    await cancelManagedReminders();
    return { permissionGranted: false, scheduledCount: 0, truncated: false };
  }

  await cancelManagedReminders();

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
  const platformLimit = Platform.OS === "ios" ? 60 : 450;
  const selectedRequests = requests.slice(0, platformLimit);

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
