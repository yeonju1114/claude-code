import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { GalleryStackParamList } from './types';
import GalleryScreen from '../screens/GalleryScreen';
import PhotoDetailScreen from '../screens/PhotoDetailScreen';
import AlbumViewScreen from '../screens/AlbumViewScreen';
import { colors } from '../constants/theme';

const Stack = createStackNavigator<GalleryStackParamList>();

export default function GalleryStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen name="Gallery" component={GalleryScreen} options={{ title: '내 사진' }} />
      <Stack.Screen name="PhotoDetail" component={PhotoDetailScreen} options={{ title: '사진 상세' }} />
      <Stack.Screen name="AlbumView" component={AlbumViewScreen} options={({ route }) => ({ title: route.params.albumName })} />
    </Stack.Navigator>
  );
}
