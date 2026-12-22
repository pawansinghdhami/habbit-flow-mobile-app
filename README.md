# HabbitFlow

HabbitFlow is a local-first habit and task tracker built with Expo and React Native. Track daily habits, manage one-time tasks, and get reminders before scheduled times.

> The app is under active development. Data is currently stored on the device; there is no account system or cloud sync.

## Features

- **Daily habits** — create, edit, and delete habits; check in each day; view streaks and recent completion history.
- **Habit reminders** — optionally set a daily reminder time. The app schedules notifications 30, 15, and 5 minutes beforehand.
- **One-time tasks** — create tasks with a due date and time, and view them in Today & overdue or Upcoming.
- **Task reminders** — optionally schedule notifications 30, 15, and 5 minutes before a task is due.
- **Completion-aware reminders** — completing a habit or task cancels its remaining reminders for that occurrence.
- **History and details** — review habit history and open habit/task detail screens.
- **Light and dark themes** — choose a theme that suits your preference.
- **On-device persistence** — habits, tasks, and theme preference are saved locally with AsyncStorage.

## Tech stack

- React Native and Expo
- TypeScript
- NativeWind
- Zustand
- AsyncStorage
- Expo Notifications
- React Navigation
- React Native Community DateTimePicker

## Requirements

- Node.js and npm
- Expo Go on a device or emulator for local development
- Android Studio for an Android emulator
- macOS with Xcode to run the iOS simulator

## Getting started

Install dependencies:

```bash
npm install
```

Start the Expo development server:

```bash
npm run start
```

Then scan the QR code with Expo Go, or launch a platform directly:

```bash
npm run android
npm run ios
```

The iOS simulator command requires macOS and Xcode. On Windows, use an Android emulator or scan the Expo Go QR code with a physical device.

Type-check the project:

```bash
npx tsc --noEmit
```

## Notifications

HabbitFlow uses local scheduled notifications. Notification permission is requested when a reminder-enabled habit or task is saved. If permission is denied, reminders cannot be delivered; allow notifications in the device settings and try again.

Habit reminders are scheduled for the next seven days and refreshed when the app starts or returns to the foreground. Task reminders are scheduled against each task's due date and time. Completed items are excluded from reminder scheduling.

Expo Go supports local notifications. Remote push notifications are not part of the current app; Expo Go on Android requires a development build for remote push notification functionality.

## Data and privacy

App data is persisted locally using AsyncStorage. There is currently no backend, account login, cloud backup, or cross-device synchronization. Removing the app or clearing its storage may delete locally saved data.

## Project structure

```text
.
├── App.tsx
├── src
│   ├── components     # Habit/task cards, forms, and progress UI
│   ├── navigation     # Typed React Navigation stack
│   ├── screens        # Today, history, habit details, and task details
│   ├── services       # Local notification scheduling
│   ├── store          # Persisted Zustand stores
│   └── utils          # Date and streak helpers
└── README.md
```

## Development notes

- Reminder times use the device's local time zone.
- The app reschedules managed reminders when habits or tasks change.
- Notification delivery timing and presentation can be affected by device permissions, operating-system settings, and battery restrictions.