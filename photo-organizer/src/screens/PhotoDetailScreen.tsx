import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity, Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { RouteProp } from '@react-navigation/native';
import { GalleryStackParamList } from '../navigation/types';
import { getPhotos } from '../services/storage/PhotoRepository';
import { Photo } from '../types/photo';
import { CATEGORY_INFO } from '../constants/categories';
import { colors, spacing, fontSizes, borderRadius } from '../constants/theme';

type Props = { route: RouteProp<GalleryStackParamList, 'PhotoDetail'> };

const { width } = Dimensions.get('window');

export default function PhotoDetailScreen({ route }: Props) {
  const { photoId } = route.params;
  const [photo, setPhoto] = useState<Photo | null>(null);

  useEffect(() => {
    // 단순화: 첫 페이지에서 ID로 조회
    getPhotos(1000, 0).then((photos) => {
      const found = photos.find((p) => p.id === photoId);
      setPhoto(found ?? null);
    });
  }, [photoId]);

  if (!photo) return null;

  const categoryInfo = photo.primaryCategory ? CATEGORY_INFO[photo.primaryCategory] : null;
  const date = new Date(photo.createdAt).toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <ScrollView style={styles.container}>
      <Image
        source={{ uri: photo.uri }}
        style={styles.image}
        contentFit="contain"
        cachePolicy="memory-disk"
      />
      <View style={styles.info}>
        <Text style={styles.filename}>{photo.filename}</Text>
        <Text style={styles.date}>{date}</Text>
        {categoryInfo && (
          <View style={styles.categoryRow}>
            <Text style={styles.categoryIcon}>{categoryInfo.icon}</Text>
            <Text style={styles.categoryLabel}>{categoryInfo.label}</Text>
            {photo.confidence !== undefined && (
              <Text style={styles.confidence}>{Math.round(photo.confidence * 100)}%</Text>
            )}
          </View>
        )}
        {photo.rawLabels && photo.rawLabels.length > 0 && (
          <View style={styles.tagSection}>
            <Text style={styles.sectionTitle}>AI 태그</Text>
            <View style={styles.tags}>
              {photo.rawLabels.slice(0, 10).map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        <View style={styles.meta}>
          <MetaRow label="크기" value={`${photo.width} × ${photo.height}`} />
          {photo.hasFaces && <MetaRow label="인물" value={`${photo.faceCount}명`} />}
          {photo.isOutdoor && <MetaRow label="장소" value="야외" />}
        </View>
      </View>
    </ScrollView>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaRow}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  image: { width, height: width, backgroundColor: '#000' },
  info: { padding: spacing.md },
  filename: { fontSize: fontSizes.md, fontWeight: '600', color: colors.text, marginBottom: 4 },
  date: { fontSize: fontSizes.sm, color: colors.textSecondary, marginBottom: spacing.md },
  categoryRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.md,
  },
  categoryIcon: { fontSize: 22 },
  categoryLabel: { fontSize: fontSizes.md, color: colors.text, fontWeight: '500' },
  confidence: { fontSize: fontSizes.sm, color: colors.textSecondary },
  tagSection: { marginBottom: spacing.md },
  sectionTitle: { fontSize: fontSizes.sm, color: colors.textSecondary, marginBottom: spacing.xs, fontWeight: '600' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  tagText: { fontSize: fontSizes.xs, color: colors.text },
  meta: { gap: 8 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between' },
  metaLabel: { fontSize: fontSizes.sm, color: colors.textSecondary },
  metaValue: { fontSize: fontSizes.sm, color: colors.text },
});
