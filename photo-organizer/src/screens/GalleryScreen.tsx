import React, { useEffect, useCallback } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { GalleryStackParamList } from '../navigation/types';
import PhotoGrid from '../components/common/PhotoGrid';
import FilterBar from '../components/gallery/FilterBar';
import { usePhotoStore } from '../store/photoStore';
import { Photo, PhotoCategory } from '../types/photo';
import { colors } from '../constants/theme';

type Props = { navigation: StackNavigationProp<GalleryStackParamList, 'Gallery'> };

export default function GalleryScreen({ navigation }: Props) {
  const { photos, isLoading, hasMore, loadPhotos, setFilter, activeFilter } = usePhotoStore();

  useEffect(() => {
    loadPhotos(true);
  }, []);

  const handlePhotoPress = useCallback(
    (photo: Photo) => navigation.navigate('PhotoDetail', { photoId: photo.id }),
    [navigation]
  );

  const handleFilterChange = useCallback(
    (category?: PhotoCategory) => setFilter(category),
    [setFilter]
  );

  return (
    <SafeAreaView style={styles.container}>
      <FilterBar activeFilter={activeFilter} onFilterChange={handleFilterChange} />
      <View style={styles.grid}>
        <PhotoGrid
          photos={photos}
          isLoading={isLoading}
          hasMore={hasMore}
          onEndReached={() => loadPhotos()}
          onPhotoPress={handlePhotoPress}
          emptyMessage="스캔 탭에서 사진을 불러오세요."
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  grid: { flex: 1 },
});
