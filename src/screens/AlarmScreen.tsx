import React, { useState } from 'react';
import { View, ImageBackground } from 'react-native';
import { Button, Text, Dialog, Portal } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUserProfile } from '@/hooks/useUserProfile';
import { logDoseTaken, scheduleSnoozeInMinutes } from '@/services/data';
import { useNavigation } from '@react-navigation/native';

export default function AlarmScreen() {
  const navigation = useNavigation();
  const { profile } = useUserProfile();
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [secondaryVisible, setSecondaryVisible] = useState(false);

  const snooze = async () => {
    await scheduleSnoozeInMinutes(10);
    navigation.goBack();
  };

  const dismiss = () => {
    setConfirmVisible(true);
  };

  const onYes = async () => {
    await logDoseTaken('taken');
    setConfirmVisible(false);
    navigation.navigate('History' as never);
  };

  const onNo = () => {
    setConfirmVisible(false);
    setSecondaryVisible(true);
  };

  const onSkipLog = () => {
    setSecondaryVisible(false);
    navigation.navigate('History' as never);
  };

  const onSnoozeFromNo = async () => {
    setSecondaryVisible(false);
    await scheduleSnoozeInMinutes(10);
    navigation.navigate('History' as never);
  };

  const doseText = profile ? `${profile.dosesPerReminder} ${profile.medType === 'pill' ? 'pill(s)' : 'drop(s)'}` : '';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'black' }}>
      <ImageBackground
        source={profile?.photoUrl ? { uri: profile.photoUrl } : undefined}
        style={{ flex: 1, justifyContent: 'flex-end', padding: 24 }}
        imageStyle={{ opacity: profile?.photoUrl ? 1 : 0 }}
      >
        {!profile?.photoUrl && (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="headlineLarge" style={{ color: 'white', textAlign: 'center' }}>Time to take your medication</Text>
          </View>
        )}
        <View style={{ backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 12, padding: 16 }}>
          <Text variant="titleLarge" style={{ color: 'white', marginBottom: 12, textAlign: 'center' }}>
            Time to take your medication — {doseText}
          </Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Button mode="outlined" textColor="#fff" style={{ flex: 1 }} onPress={snooze}>Snooze +10m</Button>
            <Button mode="contained" style={{ flex: 1 }} onPress={dismiss}>Dismiss</Button>
          </View>
        </View>
      </ImageBackground>

      <Portal>
        <Dialog visible={confirmVisible} onDismiss={() => setConfirmVisible(false)}>
          <Dialog.Title>Did you take your medication?</Dialog.Title>
          <Dialog.Actions>
            <Button mode="contained" buttonColor="#2ecc71" onPress={onYes}>Yes</Button>
            <Button mode="contained" buttonColor="#e74c3c" onPress={onNo}>No</Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={secondaryVisible} onDismiss={() => setSecondaryVisible(false)}>
          <Dialog.Title>What would you like to do?</Dialog.Title>
          <Dialog.Actions>
            <Button onPress={onSnoozeFromNo}>Snooze +10m</Button>
            <Button onPress={onSkipLog}>Skip</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}