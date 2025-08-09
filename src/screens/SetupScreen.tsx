import React, { useState, useEffect } from 'react';
import { View, Image, ScrollView } from 'react-native';
import { Button, Text, TextInput, SegmentedButtons, Card } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import TimePickerList from '@/components/TimePickerList';
import { saveUserProfile, scheduleDailyReminders } from '@/services/data';
import { uploadImageAsync } from '@/services/storage';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/RootNavigator';

export default function SetupScreen() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [name, setName] = useState('');
  const [medName, setMedName] = useState('');
  const [medType, setMedType] = useState<'pill' | 'drops'>('drops');
  const [dosesPerReminder, setDosesPerReminder] = useState<string>('1');
  const [times, setTimes] = useState<string[]>(['08:00', '20:00']);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      await ImagePicker.requestCameraPermissionsAsync();
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    })();
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const onSave = async () => {
    if (!name || !medName || !dosesPerReminder || times.length === 0) return;
    setSaving(true);
    try {
      let photoUrl: string | undefined;
      if (imageUri) {
        photoUrl = await uploadImageAsync(imageUri);
      }
      const profile = {
        name,
        medName,
        medType,
        dosesPerReminder: parseInt(dosesPerReminder, 10),
        times,
        photoUrl: photoUrl || undefined,
      } as const;
      await saveUserProfile(profile);
      await scheduleDailyReminders(profile);
      navigation.reset({ index: 0, routes: [{ name: 'History' }] });
    } catch (e) {
      console.warn(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text variant="headlineMedium" style={{ marginBottom: 16 }}>Welcome</Text>
        <TextInput label="Your Name" value={name} onChangeText={setName} style={{ marginBottom: 12 }} mode="outlined" />
        <TextInput label="Medication Name" value={medName} onChangeText={setMedName} style={{ marginBottom: 12 }} mode="outlined" />
        <Text style={{ marginTop: 8, marginBottom: 4 }}>Medication Type</Text>
        <SegmentedButtons
          value={medType}
          onValueChange={(val) => setMedType(val as 'pill' | 'drops')}
          buttons={[
            { value: 'pill', label: 'Pill' },
            { value: 'drops', label: 'Drops' },
          ]}
          style={{ marginBottom: 12 }}
        />
        <TextInput
          label="Number of doses per reminder"
          value={dosesPerReminder}
          onChangeText={setDosesPerReminder}
          keyboardType="number-pad"
          mode="outlined"
          style={{ marginBottom: 12 }}
        />

        <TimePickerList times={times} onChange={setTimes} />

        <Card style={{ marginTop: 16, padding: 12 }}>
          <Text variant="titleMedium" style={{ marginBottom: 8 }}>Medication Photo</Text>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={{ width: '100%', height: 200, borderRadius: 8 }} />
          ) : (
            <View style={{ width: '100%', height: 200, backgroundColor: '#E6F0FA', borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}>
              <Text>No photo selected</Text>
            </View>
          )}
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
            <Button mode="outlined" onPress={pickImage} style={{ flex: 1 }}>Choose Photo</Button>
            <Button mode="contained" onPress={takePhoto} style={{ flex: 1 }}>Take Photo</Button>
          </View>
        </Card>

        <Button mode="contained" onPress={onSave} loading={saving} disabled={saving} style={{ marginTop: 24, paddingVertical: 8 }}>
          Save and Schedule Reminders
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}