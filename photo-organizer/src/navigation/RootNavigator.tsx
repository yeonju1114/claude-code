import React, { useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from './types';
import OnboardingScreen from '../screens/OnboardingScreen';
import MainTabNavigator from './MainTabNavigator';
import { getPermissionStatus } from '../services/media/MediaLibraryService';

const Stack = createStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    getPermissionStatus().then((status) => {
      setHasPermission(status === 'granted');
    });
  }, []);

  if (hasPermission === null) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {hasPermission ? (
        <Stack.Screen name="Main" component={MainTabNavigator} />
      ) : (
        <>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Main" component={MainTabNavigator} />
        </>
      )}
    </Stack.Navigator>
  );
}
