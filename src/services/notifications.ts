import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { navigate } from '@/navigation/navigationRef';

export async function registerNotificationChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('med-reminders', {
      name: 'Medication Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
      vibrationPattern: [250, 250, 500, 250],
      lightColor: '#FF231F7C',
      bypassDnd: true,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }
}

export async function requestNotificationPermissions() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus !== 'granted') {
    await Notifications.requestPermissionsAsync();
  }
}

export function attachNotificationNavigationListeners() {
  // Handle if app opened from a tapped notification while quit/background
  Notifications.getLastNotificationResponseAsync().then((res) => {
    if (res) navigate('Alarm', {});
  });

  const receivedSub = Notifications.addNotificationReceivedListener(() => {
    navigate('Alarm', {});
  });
  const responseSub = Notifications.addNotificationResponseReceivedListener(() => {
    navigate('Alarm', {});
  });
  return () => {
    receivedSub.remove();
    responseSub.remove();
  };
}

export async function scheduleDailyNotification(hour: number, minute: number, title: string, body: string) {
  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: 'default',
    },
    trigger: {
      channelId: Platform.OS === 'android' ? 'med-reminders' : undefined,
      hour,
      minute,
      repeats: true,
    },
  });
}

export async function scheduleOneOffInMinutes(minutes: number, title: string, body: string) {
  const seconds = minutes * 60;
  return Notifications.scheduleNotificationAsync({
    content: { title, body, sound: 'default' },
    trigger: { seconds },
  });
}