import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { TabParamList } from './types';
import GalleryStackNavigator from './GalleryStackNavigator';
import AlbumsScreen from '../screens/AlbumsScreen';
import DuplicatesScreen from '../screens/DuplicatesScreen';
import ScanScreen from '../screens/ScanScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { colors } from '../constants/theme';

const Tab = createBottomTabNavigator<TabParamList>();

const tabIcon = (icon: string) =>
  ({ color, size }: { color: string; size: number }) =>
    <Text style={{ fontSize: size, color }}>{icon}</Text>;

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      }}
    >
      <Tab.Screen
        name="GalleryTab"
        component={GalleryStackNavigator}
        options={{ title: '갤러리', tabBarIcon: tabIcon('🖼️') }}
      />
      <Tab.Screen
        name="AlbumsTab"
        component={AlbumsScreen}
        options={{ title: '앨범', tabBarIcon: tabIcon('📁'), headerShown: true, headerTitle: '앨범' }}
      />
      <Tab.Screen
        name="DuplicatesTab"
        component={DuplicatesScreen}
        options={{ title: '중복', tabBarIcon: tabIcon('🔍'), headerShown: true, headerTitle: '중복 사진' }}
      />
      <Tab.Screen
        name="ScanTab"
        component={ScanScreen}
        options={{ title: '스캔', tabBarIcon: tabIcon('⚡'), headerShown: true, headerTitle: '사진 스캔' }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{ title: '설정', tabBarIcon: tabIcon('⚙️'), headerShown: true, headerTitle: '설정' }}
      />
    </Tab.Navigator>
  );
}
