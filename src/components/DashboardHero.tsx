import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

type DashboardHeroProps = {
  greeting: string;
  dateLabel: string;
  completedCount: number;
  totalHabits: number;
  weeklyPercentage: number;
};

export default function DashboardHero({
  greeting,
  dateLabel,
  completedCount,
  totalHabits,
  weeklyPercentage,
}: DashboardHeroProps) {
  const percentage =
    totalHabits > 0 ? Math.round((completedCount / totalHabits) * 100) : 0;
  const remaining = Math.max(0, totalHabits - completedCount);

  const size = 84;
  const center = size / 2;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;

  return (
    <View
      className="mt-6 rounded-3xl bg-brand-purple-strong p-5"
      style={{
        elevation: 5,
        shadowColor: "#241833",
        shadowOpacity: 0.18,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
      }}
    >
      <Text className="text-xl font-bold text-white">{greeting}</Text>
      <Text className="mt-1 text-sm text-white/75">{dateLabel}</Text>

      <View className="mt-5 flex-row items-center">
        <View style={{ width: size, height: size }}>
          <Svg width={size} height={size}>
            <Circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.25)"
              strokeWidth={8}
            />
            <Circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference * (1 - percentage / 100)}
              rotation={-90}
              originX={center}
              originY={center}
            />
          </Svg>

          <View className="absolute inset-0 items-center justify-center">
            <Text className="text-xl font-bold text-white">{percentage}%</Text>
            <Text className="text-[10px] text-white/80">today</Text>
          </View>
        </View>

        <View className="ml-5 flex-1 gap-4">
          <View className="flex-row justify-between">
            <View>
              <Text className="text-xl font-bold text-white">
                {totalHabits}
              </Text>
              <Text className="text-xs text-white/75">Active</Text>
            </View>
            <View>
              <Text className="text-xl font-bold text-white">
                {completedCount}
              </Text>
              <Text className="text-xs text-white/75">Done today</Text>
            </View>
          </View>

          <View className="flex-row justify-between">
            <View>
              <Text className="text-xl font-bold text-white">{remaining}</Text>
              <Text className="text-xs text-white/75">Remaining</Text>
            </View>
            <View>
              <Text className="text-xl font-bold text-white">
                {weeklyPercentage}%
              </Text>
              <Text className="text-xs text-white/75">Last 7 days</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
