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

  return (
    <View className="mt-8 rounded-3xl border border-brand-outline bg-brand-surface p-5">
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-sm font-medium text-brand-muted">
            TODAY&apos;S PROGRESS
          </Text>
          <Text className="mt-2 text-xl font-bold text-brand-text">
            {completedCount} of {total} completed
          </Text>
        </View>

        <Text className="text-lg font-bold text-brand-purple">
          {percentage}%
        </Text>
      </View>

      <View className="mt-5 h-2 overflow-hidden rounded-full bg-brand-elevated">
        <View
          className="h-full rounded-full bg-brand-purple-strong"
          style={{ width: `${percentage}%` }}
        ></View>
      </View>
    </View>
  );
}
