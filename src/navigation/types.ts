export type MainTabParamList = {
  Today: undefined;
  Insights: undefined;
  History: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  HabitDetail: { habitId: string };
  TaskDetail: { taskId: string };
};
