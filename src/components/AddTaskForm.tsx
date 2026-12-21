import { useState } from "react";
import { Platform, Pressable, Text, TextInput, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

type AddTaskFormProps = {
  onSave: (
    title: string,
    detail: string,
    dueAt: string,
    reminderEnabled: boolean,
  ) => void;
  onCancel: () => void;
  initialTitle?: string;
  initialDetail?: string;
  initialDueAt?: string;
  initialReminderEnabled?: boolean;
  submitLabel?: string;
};

function getInitialDueAt(value?: string) {
  if (value) {
    const parsedDate = new Date(value);
    if (!Number.isNaN(parsedDate.getTime())) return parsedDate;
  }

  return new Date(Date.now() + 60 * 60 * 1000);
}

export default function AddTaskForm({
  onSave,
  onCancel,
  initialTitle = "",
  initialDetail = "",
  initialDueAt,
  initialReminderEnabled = true,
  submitLabel = "Save task",
}: AddTaskFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [detail, setDetail] = useState(initialDetail);
  const [dueAt, setDueAt] = useState(() => getInitialDueAt(initialDueAt));
  const [reminderEnabled, setReminderEnabled] = useState(
    initialReminderEnabled,
  );
  const [showPicker, setShowPicker] = useState<"date" | "time" | null>(null);

  function handleSubmit() {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    onSave(trimmedTitle, detail.trim(), dueAt.toISOString(), reminderEnabled);
  }

  return (
    <View className="mt-4 gap-3 rounded-2xl border border-brand-outline bg-brand-surface p-4">
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Task name (e.g. Submit assignment)"
        placeholderTextColor="#A1A1AA"
        className="rounded-xl border border-brand-outline bg-brand-background px-4 py-3 text-brand-text"
        returnKeyType="next"
      />

      <TextInput
        value={detail}
        onChangeText={setDetail}
        placeholder="Details (optional)"
        placeholderTextColor="#A1A1AA"
        className="rounded-xl border border-brand-outline bg-brand-background px-4 py-3 text-brand-text"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
      />
      <Pressable
        onPress={() => setShowPicker("date")}
        className="rounded-xl border border-brand-outline bg-brand-background px-4 py-3"
      >
        <Text className="text-brand-text">
          Due date:{" "}
          {dueAt.toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => setShowPicker("time")}
        className="rounded-xl border border-brand-outline bg-brand-background px-4 py-3"
      >
        <Text className="text-brand-text">
          Due time:{" "}
          {dueAt.toLocaleTimeString(undefined, {
            hour: "numeric",
            minute: "2-digit",
          })}
        </Text>
      </Pressable>

      {showPicker && (
        <View>
          <DateTimePicker
            value={dueAt}
            mode={showPicker}
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onValueChange={(_, selectedDate) => {
              if (selectedDate) {
                setDueAt((currentDate) => {
                  const updatedDate = new Date(currentDate);

                  if (showPicker === "date") {
                    updatedDate.setFullYear(
                      selectedDate.getFullYear(),
                      selectedDate.getMonth(),
                      selectedDate.getDate(),
                    );
                  } else {
                    updatedDate.setHours(
                      selectedDate.getHours(),
                      selectedDate.getMinutes(),
                      0,
                      0,
                    );
                  }

                  return updatedDate;
                });
              }

              if (Platform.OS !== "ios") {
                setShowPicker(null);
              }
            }}
            onDismiss={() => setShowPicker(null)}
          />

          {Platform.OS === "ios" && (
            <Pressable
              onPress={() => setShowPicker(null)}
              className="items-center rounded-xl bg-brand-elevated py-3"
            >
              <Text className="font-semibold text-brand-text">Done</Text>
            </Pressable>
          )}
        </View>
      )}

      <Pressable
        onPress={() => setReminderEnabled((enabled) => !enabled)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: reminderEnabled }}
        className="rounded-xl border border-brand-outline px-4 py-3"
      >
        <Text className="font-medium text-brand-text">
          {reminderEnabled ? "☑" : "☐"} Reminders (30, 15, 5 min before)
        </Text>
      </Pressable>

      <Pressable
        onPress={onCancel}
        className="items-center rounded-xl border border-brand-outline py-3"
      >
        <Text className="font-semibold text-brand-text">Cancel</Text>
      </Pressable>

      <Pressable
        onPress={handleSubmit}
        disabled={!title.trim()}
        className={`items-center rounded-xl bg-brand-purple-strong py-3 ${
          title.trim() ? "" : "opacity-50"
        }`}
      >
        <Text className="font-semibold text-white">{submitLabel}</Text>
      </Pressable>
    </View>
  );
}
