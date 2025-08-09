import React, { useEffect } from 'react';
import { Provider as PaperProvider, MD3LightTheme } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from '@/navigation/RootNavigator';
import * as Notifications from 'expo-notifications';
import { attachNotificationNavigationListeners, registerNotificationChannel, requestNotificationPermissions } from '@/services/notifications';
import { initializeFirebase } from '@/services/firebase';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { navigationRef } from '@/navigation/navigationRef';

const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#0077CC',
  },
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  useEffect(() => {
    initializeFirebase();
    registerNotificationChannel();
    requestNotificationPermissions();
    const detach = attachNotificationNavigationListeners();
    return () => detach();
  }, []);

  return (
    <PaperProvider theme={theme}>
      <SafeAreaProvider>
        <NavigationContainer ref={navigationRef} linking={{
          prefixes: ['medreminder://'],
        }}>
          <RootNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </PaperProvider>
  );
}