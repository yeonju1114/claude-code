import React, { useEffect } from 'react';
import { FlatList, View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { Image } from 'expo-image';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { TabParamList, GalleryStackParamList } from '../navigation/types';
import { useAlbumStore } from '../store/albumStore';
import { Album } from '../types/album';
import { colors, spacing, fontSizes, borderRadius } from '../constants/theme';

type Props = {
  navigation: CompositeNavigationProp<
    BottomTabNavigationProp<TabParamList, 'AlbumsTab'>,
    StackNavigationProp<GalleryStackParamList>
  >;
};

export default function AlbumsScreen({ navigation }: Props) {
  const { albums, isLoading, loadAlbums } = useAlbumStore();

  useEffect(() => { loadAlbums(); }, []);

  const renderAlbum = ({ item }: { item: Album }) => (
    <TouchableOpacity
      style={styles.albumCard}
      onPress={() => (navigation as any).navigate('GalleryTab', {
        screen: 'AlbumView',
        params: { albumId: item.id, albumName: item.name },
      })}
    >
      <View style={styles.albumCover}>
        <Text style={styles.albumEmoji}>
          {item.type === 'event' ? '🎉' : item.type === 'chronological' ? '📅' : '📁'}
        </Text>
      </View>
      <Text style={styles.albumName} numberOfLines={2}>{item.name}</Text>
      <Text style={styles.albumCount}>{item.photoCount}장</Text>
    </TouchableOpacity>
  );

  if (!isLoading && albums.length === 0) {
    return (
      <SafeAreaView style={styles.empty}>
        <Text style={styles.emptyEmoji}>📁</Text>
        <Text style={styles.emptyTitle}>앨범이 없습니다</Text>
        <Text style={styles.emptyDesc}>스캔 후 AI가 자동으로 앨범을 만들어 드립니다.</Text>
      </SafeAreaView>
    );
  }

  return (
    <FlatList
      data={albums}
      renderItem={renderAlbum}
      keyExtractor={(item) => item.id}
      numColumns={2}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.sm },
  albumCard: {
    flex: 1,
    margin: spacing.xs,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  albumCover: {
    width: 80, height: 80,
    borderRadius: borderRadius.md,
    backgroundColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  albumEmoji: { fontSize: 40 },
  albumName: { fontSize: fontSizes.sm, fontWeight: '600', color: colors.text, textAlign: 'center' },
  albumCount: { fontSize: fontSizes.xs, color: colors.textSecondary },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  emptyEmoji: { fontSize: 60 },
  emptyTitle: { fontSize: fontSizes.lg, fontWeight: '600', color: colors.text },
  emptyDesc: { fontSize: fontSizes.sm, color: colors.textSecondary, textAlign: 'center', paddingHorizontal: spacing.xl },
});
