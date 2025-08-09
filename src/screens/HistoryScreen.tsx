import React, { useMemo } from 'react';
import { View, FlatList } from 'react-native';
import { Text, List, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useDoseLogs } from '@/hooks/useDoseLogs';
import { eachDayOfInterval, format } from 'date-fns';

export default function HistoryScreen() {
  const { profile } = useUserProfile();
  const { logs } = useDoseLogs();

  const days = useMemo(() => eachDayOfInterval({ start: new Date(Date.now() - 29 * 86400000), end: new Date() }).reverse(), []);

  const scheduledPerDay = profile?.times.length ?? 0;

  const adherence = (numDays: number) => {
    const cutoff = new Date(Date.now() - (numDays - 1) * 86400000);
    const relevantLogs = logs.filter((l) => l.timestamp.toDate() >= cutoff && l.status === 'taken');
    const takenCount = relevantLogs.length;
    const scheduledCount = scheduledPerDay * numDays;
    if (scheduledCount === 0) return 0;
    return Math.round((takenCount / scheduledCount) * 100);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ padding: 16 }}>
        <Text variant="headlineMedium" style={{ marginBottom: 4 }}>History</Text>
        <Text variant="bodyLarge" style={{ marginBottom: 12 }}>Adherence: 7d {adherence(7)}% • 30d {adherence(30)}%</Text>
      </View>
      <Divider />
      <FlatList
        data={days}
        keyExtractor={(d) => d.toISOString()}
        renderItem={({ item: day }) => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const dayLogs = logs.filter((l) => format(l.timestamp.toDate(), 'yyyy-MM-dd') === dateKey);
          const takenCount = dayLogs.filter((l) => l.status === 'taken').length;
          const missedCount = Math.max((scheduledPerDay - takenCount), 0);
          return (
            <List.Item
              title={format(day, 'EEEE, MMM d')}
              description={`Taken: ${takenCount}  •  Missed: ${missedCount}`}
              left={(props) => <List.Icon {...props} icon={takenCount >= scheduledPerDay ? 'check-circle' : 'close-circle'} />}
            />
          );
        }}
      />
    </SafeAreaView>
  );
}