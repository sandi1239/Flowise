import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './RootNavigator';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function navigate(name: keyof RootStackParamList, params?: RootStackParamList[typeof name]) {
  if (navigationRef.isReady()) {
    // @ts-expect-error loose params typing
    navigationRef.navigate(name as never, params as never);
  }
}