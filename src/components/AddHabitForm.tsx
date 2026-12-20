import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

type AddHabitFormProps = {
  onSave: (title: string, detail: string) => void;
  onCancel: () => void;
  initialTitle?: string;
  initialDetail?: string;
  submitLabel?: string;
};

export default function AddHabitForm({
  onSave,
  onCancel,
  initialTitle = "",
  initialDetail = "",
  submitLabel = "Save habit",
}: AddHabitFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [detail, setDetail] = useState(initialDetail);

  function handleSubmit() {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) return;

    onSave(trimmedTitle, detail.trim() || "Daily");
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
