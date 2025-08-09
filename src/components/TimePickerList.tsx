import React from 'react';
import { View } from 'react-native';
import { Button, TextInput, Text } from 'react-native-paper';

type Props = {
  times: string[];
  onChange: (times: string[]) => void;
};

export default function TimePickerList({ times, onChange }: Props) {
  const addTime = () => onChange([...times, '12:00']);
  const removeTime = (index: number) => onChange(times.filter((_, i) => i !== index));
  const updateTime = (index: number, value: string) => {
    const sanitized = value.replace(/[^0-9:]/g, '').slice(0, 5);
    const parts = sanitized.split(':');
    if (parts.length === 2) {
      const hh = Math.min(23, parseInt(parts[0] || '0', 10)).toString().padStart(2, '0');
      const mm = Math.min(59, parseInt(parts[1] || '0', 10)).toString().padStart(2, '0');
      const fixed = `${hh}:${mm}`;
      const next = [...times];
      next[index] = fixed;
      onChange(next);
    } else {
      const next = [...times];
      next[index] = sanitized;
      onChange(next);
    }
  };

  return (
    <View>
      <Text variant="titleMedium" style={{ marginBottom: 8 }}>Reminder Times</Text>
      {times.map((t, idx) => (
        <View key={`${t}-${idx}`} style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <TextInput
            label={`Time ${idx + 1} (HH:MM)`}
            value={t}
            onChangeText={(v) => updateTime(idx, v)}
            keyboardType="numeric"
            mode="outlined"
            style={{ flex: 1 }}
          />
          <Button onPress={() => removeTime(idx)} mode="outlined">Remove</Button>
        </View>
      ))}
      <Button onPress={addTime} mode="contained">Add Time</Button>
    </View>
  );
}