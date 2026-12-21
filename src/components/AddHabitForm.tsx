import { useState } from "react";
import { Platform, Pressable, Text, TextInput, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

type AddHabitFormProps = {
  onSave: (title: string, detail: string, reminder: string | null) => void;
  onCancel: () => void;
  initialTitle?: string;
  initialDetail?: string;
  initialReminderTime?: string | null;
  submitLabel?: string;
};

function makeTimeDate(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export default function AddHabitForm({
  onSave,
  onCancel,
  initialTitle = "",
  initialDetail = "",
  initialReminderTime = null,
  submitLabel = "Save habit",
}: AddHabitFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [detail, setDetail] = useState(initialDetail);

  const [reminderEnabled, setReminderEnabled] = useState(
    initialReminderTime !== null,
  );

  const [reminderTime, setReminderTime] = useState(
    initialReminderTime ?? "08:00",
  );
  const [pickerDate, setPickerDate] = useState(() =>
    makeTimeDate(initialReminderTime ?? "08:00"),
  );
  const [showTimePicker, setShowTimePicker] = useState(false);

  function handleSubmit() {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) return;

    onSave(
      trimmedTitle,
      detail.trim() || "Daily",
      reminderEnabled ? reminderTime : null,
    );
  }

  return (
    <View className="mt-4 gap-3 rounded-2xl border border-brand-outline bg-brand-surface p-4">
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Habit name (e.g. Meditate)"
        placeholderTextColor="#A1A1AA"
        className="rounded-xl border border-brand-outline bg-brand-background px-4 py-3 text-brand-text"
        returnKeyType="next"
      />
      <TextInput
        value={detail}
        onChangeText={setDetail}
        placeholder="Small goal (e.g. 10 minutes)"
        placeholderTextColor="#A1A1AA"
        className="rounded-xl border border-brand-outline bg-brand-background px-4 py-3 text-brand-text"
        onSubmitEditing={handleSubmit}
        returnKeyType="done"
      />

      <Pressable
        onPress={() => {
          setReminderEnabled((enabled) => !enabled);
          setShowTimePicker(false);
        }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: reminderEnabled }}
        className="rounded-xl border border-brand-outline px-4 py-3"
      >
        <Text className="font-medium text-brand-text">
          {reminderEnabled ? "☑" : "☐"} Set Daily reminder time
        </Text>
      </Pressable>

      {reminderEnabled && (
        <>
          <Pressable
            onPress={() => setShowTimePicker(true)}
            className="rounded-xl border border-brand-outline bg-brand-background px-4 py-3"
          >
            <Text className="text-brand-text">
              Daily time:{" "}
              {pickerDate.toLocaleTimeString(undefined, {
                hour: "numeric",
                minute: "2-digit",
              })}
            </Text>
          </Pressable>
          {showTimePicker && (
            <View>
              <DateTimePicker
                value={pickerDate}
                mode="time"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onValueChange={(_, selectedDate) => {
                  if (selectedDate) {
                    setPickerDate(selectedDate);

                    const hours = String(selectedDate.getHours()).padStart(
                      2,
                      "0",
                    );
                    const minutes = String(selectedDate.getMinutes()).padStart(
                      2,
                      "0",
                    );
                    setReminderTime(`${hours}:${minutes}`);
                  }

                  if (Platform.OS !== "ios") {
                    setShowTimePicker(false);
                  }
                }}
                onDismiss={() => setShowTimePicker(false)}
              />

              {Platform.OS === "ios" && (
                <Pressable
                  onPress={() => setShowTimePicker(false)}
                  className="items-center rounded-xl bg-brand-elevated py-3"
                >
                  <Text className="font-semibold text-brand-text">Done</Text>
                </Pressable>
              )}
            </View>
          )}
        </>
      )}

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
