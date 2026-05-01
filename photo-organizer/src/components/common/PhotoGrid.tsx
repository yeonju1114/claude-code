import React, { useCallback } from 'react';
import { FlatList, StyleSheet, Dimensions, ActivityIndicator, View, Text } from 'react-native';
import { Photo } from '../../types/photo';
import PhotoThumbnail from './PhotoThumbnail';
import { colors, spacing } from '../../constants/theme';

const { width } = Dimensions.get('window');
const COLUMNS = 3;
const GAP = 2;
const CELL_SIZE = (width - GAP * (COLUMNS + 1)) / COLUMNS;

interface Props {
  photos: Photo[];
  isLoading: boolean;
  hasMore: boolean;
  onEndReached: () => void;
  onPhotoPress: (photo: Photo) => void;
  emptyMessage?: string;
}

export default function PhotoGrid({
  photos, isLoading, hasMore, onEndReached, onPhotoPress, emptyMessage,
}: Props) {
  const renderItem = useCallback(
    ({ item }: { item: Photo }) => (
      <PhotoThumbnail photo={item} onPress={onPhotoPress} />
    ),
    [onPhotoPress]
  );

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: CELL_SIZE,
      offset: CELL_SIZE * Math.floor(index / COLUMNS),
      index,
    }),
    []
  );

  const keyExtractor = useCallback((item: Photo) => item.id, []);

  const ListFooter = () =>
    isLoading && hasMore ? (
      <View style={styles.footer}>
        <ActivityIndicator color={colors.primary} />
      </View>
    ) : null;

  const ListEmpty = () =>
    !isLoading ? (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>{emptyMessage ?? '사진이 없습니다.'}</Text>
      </View>
    ) : null;

  return (
    <FlatList
      data={photos}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      numColumns={COLUMNS}
      getItemLayout={getItemLayout}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      ListFooterComponent={ListFooter}
      ListEmptyComponent={ListEmpty}
      contentContainerStyle={photos.length === 0 ? styles.emptyContainer : undefined}
      removeClippedSubviews
      maxToRenderPerBatch={30}
      windowSize={10}
    />
  );
}

const styles = StyleSheet.create({
  footer: {
    padding: spacing.md,
    alignItems: 'center',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
});
