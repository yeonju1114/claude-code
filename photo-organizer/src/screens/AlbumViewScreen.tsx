import React, { useEffect, useState, useCallback } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { GalleryStackParamList } from '../navigation/types';
import PhotoGrid from '../components/common/PhotoGrid';
import { Photo } from '../types/photo';
import { getAlbumPhotos } from '../services/storage/AlbumRepository';
import { colors } from '../constants/theme';

type Props = {
  route: RouteProp<GalleryStackParamList, 'AlbumView'>;
  navigation: StackNavigationProp<GalleryStackParamList, 'AlbumView'>;
};

const PAGE_SIZE = 60;

export default function AlbumViewScreen({ route, navigation }: Props) {
  const { albumId } = route.params;
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) return;
    setIsLoading(true);
    const fetched = await getAlbumPhotos(albumId, PAGE_SIZE, page * PAGE_SIZE);
    setPhotos((prev) => [...prev, ...fetched]);
    setHasMore(fetched.length === PAGE_SIZE);
    setPage((p) => p + 1);
    setIsLoading(false);
  }, [albumId, isLoading, hasMore, page]);

  useEffect(() => { loadMore(); }, []);

  return (
    <SafeAreaView style={styles.container}>
      <PhotoGrid
        photos={photos}
        isLoading={isLoading}
        hasMore={hasMore}
        onEndReached={loadMore}
        onPhotoPress={(photo) => navigation.navigate('PhotoDetail', { photoId: photo.id })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});
