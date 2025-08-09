import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SetupScreen from '@/screens/SetupScreen';
import AlarmScreen from '@/screens/AlarmScreen';
import HistoryScreen from '@/screens/HistoryScreen';
import { useAuthReady } from '@/services/auth';
import { useUserProfile } from '@/hooks/useUserProfile';
import { View, ActivityIndicator } from 'react-native';

export type RootStackParamList = {
  Setup: undefined;
  Alarm: { notificationId?: string } | undefined;
  History: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const authReady = useAuthReady();
  const { isLoading, profile } = useUserProfile();

  if (!authReady || isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const initialRoute = profile ? 'History' : 'Setup';

  return (
    <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Setup" component={SetupScreen} />
      <Stack.Screen name="Alarm" component={AlarmScreen} options={{ presentation: 'fullScreenModal' }} />
      <Stack.Screen name="History" component={HistoryScreen} />
    </Stack.Navigator>
  );
}