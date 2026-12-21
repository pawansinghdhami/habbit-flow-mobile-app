import { Text, View } from "react-native";

type ProgressCardProps = {
  completedCount: number;
  total: number;
};

export default function ProgressCard({
  completedCount,
  total,
}: ProgressCardProps) {
  const percentage = total > 0 ? Math.round((completedCount / total) * 100) : 0;
  const remaining = Math.max(0, total - completedCount);

  const status =
    total === 0
      ? "Add your first habit to get started."
      : remaining === 0
        ? "All habits complete for today."
        : `${remaining} ${remaining === 1 ? "habit" : "habits"} left today.`;

  return (
    <View
      className="mt-6 rounded-2xl border border-brand-outline bg-brand-surface p-5"
      style={{
        elevation: 4,
        shadowColor: "#241833",
        shadowOpacity: 0.12,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
      }}
    >
      <View className="flex-row items-end justify-between">
        <View>
          <Text className="text-xs font-semibold tracking-widest text-brand-muted">
            TODAY
          </Text>
          <View className="mt-1 flex-row items-baseline">
            <Text className="text-3xl font-bold text-brand-text">
              {completedCount}
            </Text>
            <Text className="text-lg font-medium text-brand-muted">
              {" "}
              / {total} done
            </Text>
          </View>
        </View>

        <Text className="pb-1 text-sm font-semibold text-brand-purple">
          {percentage}%
        </Text>
      </View>

      <View
        className="mt-4 h-2 overflow-hidden rounded-full bg-brand-elevated"
        accessible
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: percentage }}
      >
        <View
          className="h-full rounded-full bg-brand-purple-strong"
          style={{ width: `${percentage}%` }}
        />
      </View>

      <Text className="mt-3 text-sm text-brand-muted">{status}</Text>
    </View>
  );
}
