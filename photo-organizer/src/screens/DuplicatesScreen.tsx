import React, { useEffect } from 'react';
import {
  FlatList, View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert, Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useDuplicateStore } from '../store/duplicateStore';
import { deleteAssets } from '../services/media/MediaLibraryService';
import { deletePhoto } from '../services/storage/PhotoRepository';
import { DuplicateGroup } from '../types/duplicate';
import { colors, spacing, fontSizes, borderRadius } from '../constants/theme';

const { width } = Dimensions.get('window');
const THUMB = (width - spacing.md * 2 - spacing.sm) / 2;

export default function DuplicatesScreen() {
  const { groups, isLoading, loadGroups, dismissGroup, markReviewed } = useDuplicateStore();

  useEffect(() => { loadGroups(); }, []);

  const handleDelete = async (group: DuplicateGroup) => {
    const toDelete = group.photos.filter((p) => p.id !== group.keepId).map((p) => p.id);
    Alert.alert(
      '중복 사진 삭제',
      `${toDelete.length}장을 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: async () => {
            await deleteAssets(toDelete);
            for (const id of toDelete) await deletePhoto(id);
            await markReviewed(group.id);
          },
        },
      ]
    );
  };

  const renderGroup = ({ item }: { item: DuplicateGroup }) => (
    <View style={styles.groupCard}>
      <Text style={styles.groupLabel}>중복 {item.photos.length}장</Text>
      <View style={styles.photoRow}>
        {item.photos.slice(0, 4).map((photo, i) => (
          <View key={photo.id} style={[styles.thumbWrapper, photo.id === item.keepId && styles.thumbKeep]}>
            <Image source={{ uri: photo.uri }} style={styles.thumb} contentFit="cover" />
            {photo.id === item.keepId && (
              <View style={styles.keepBadge}>
                <Text style={styles.keepText}>보관</Text>
              </View>
            )}
          </View>
        ))}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.btnDismiss} onPress={() => dismissGroup(item.id)}>
          <Text style={styles.btnDismissText}>무시</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnDelete} onPress={() => handleDelete(item)}>
          <Text style={styles.btnDeleteText}>중복 삭제</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (!isLoading && groups.length === 0) {
    return (
      <SafeAreaView style={styles.empty}>
        <Text style={styles.emptyEmoji}>✅</Text>
        <Text style={styles.emptyTitle}>중복 사진이 없습니다</Text>
        <Text style={styles.emptyDesc}>스캔 후 중복 사진을 자동으로 찾아드립니다.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>{groups.length}개 중복 그룹 발견</Text>
      </View>
      <FlatList
        data={groups}
        renderItem={renderGroup}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md, gap: spacing.md },
  header: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerText: { fontSize: fontSizes.sm, color: colors.textSecondary },
  groupCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  groupLabel: { fontSize: fontSizes.sm, fontWeight: '600', color: colors.text },
  photoRow: { flexDirection: 'row', gap: spacing.xs },
  thumbWrapper: {
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbKeep: { borderColor: colors.success },
  thumb: { width: THUMB / 2 - spacing.xs, height: THUMB / 2 - spacing.xs },
  keepBadge: {
    position: 'absolute',
    bottom: 2, left: 2,
    backgroundColor: colors.success,
    borderRadius: 4,
    paddingHorizontal: 4,
  },
  keepText: { fontSize: 9, color: '#fff', fontWeight: '700' },
  actions: { flexDirection: 'row', gap: spacing.sm },
  btnDismiss: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  btnDismissText: { fontSize: fontSizes.sm, color: colors.textSecondary },
  btnDelete: {
    flex: 2,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.danger,
    alignItems: 'center',
  },
  btnDeleteText: { fontSize: fontSizes.sm, color: '#fff', fontWeight: '600' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  emptyEmoji: { fontSize: 60 },
  emptyTitle: { fontSize: fontSizes.lg, fontWeight: '600', color: colors.text },
  emptyDesc: { fontSize: fontSizes.sm, color: colors.textSecondary, textAlign: 'center', paddingHorizontal: spacing.xl },
});
