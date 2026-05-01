import React, { useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Alert,
} from 'react-native';
import { useScanStore } from '../store/scanStore';
import { usePhotoStore } from '../store/photoStore';
import { startScan } from '../services/media/ScanService';
import { getPhotosWithoutHash, getPhotosWithoutClassification } from '../services/storage/PhotoRepository';
import { hashAllPhotos } from '../services/duplicate/DuplicateDetector';
import { detectDuplicates } from '../services/duplicate/DuplicateDetector';
import { classifyPhotos } from '../services/ai/ClassificationQueue';
import { colors, spacing, fontSizes, borderRadius } from '../constants/theme';

export default function ScanScreen() {
  const { progress, updateProgress, resetProgress } = useScanStore();
  const { loadPhotos } = usePhotoStore();

  const isRunning = ['scanning', 'hashing', 'classifying'].includes(progress.status);

  const handleFullScan = useCallback(async () => {
    if (isRunning) return;
    resetProgress();

    try {
      // Phase 1: 사진 메타데이터 스캔
      await startScan((p) => updateProgress(p));

      // Phase 2: 해시 계산 (중복 감지용)
      updateProgress({ ...progress, status: 'hashing' });
      const unhashed = await getPhotosWithoutHash();
      if (unhashed.length > 0) {
        await hashAllPhotos(unhashed, (done, total) =>
          updateProgress({ ...progress, status: 'hashing', hashed: done })
        );
      }

      // Phase 3: 중복 감지
      const dupCount = await detectDuplicates();

      // Phase 4: AI 분류
      updateProgress({ ...progress, status: 'classifying' });
      const unclassified = await getPhotosWithoutClassification();
      if (unclassified.length > 0) {
        await classifyPhotos(unclassified, (done) =>
          updateProgress({ ...progress, status: 'classifying', classified: done })
        );
      }

      updateProgress({ ...progress, status: 'complete', duplicatesFound: dupCount });
      loadPhotos(true);
    } catch (err) {
      updateProgress({ ...progress, status: 'error' });
      Alert.alert('스캔 오류', '스캔 중 문제가 발생했습니다.');
    }
  }, [isRunning, progress, updateProgress, resetProgress, loadPhotos]);

  const statusLabel = {
    idle: '대기 중',
    scanning: '사진 스캔 중...',
    hashing: '중복 분석 중...',
    classifying: 'AI 분류 중...',
    complete: '완료',
    paused: '일시정지',
    error: '오류 발생',
  }[progress.status];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>{statusLabel}</Text>
          {isRunning && (
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: progress.total > 0 ? `${Math.round((progress.scanned / progress.total) * 100)}%` : '0%' },
                ]}
              />
            </View>
          )}
        </View>

        <View style={styles.statsGrid}>
          <StatCard label="총 사진" value={progress.total} emoji="🖼️" />
          <StatCard label="스캔 완료" value={progress.scanned} emoji="✅" />
          <StatCard label="중복 발견" value={progress.duplicatesFound} emoji="🔍" />
          <StatCard label="AI 분류" value={progress.classified} emoji="🤖" />
        </View>

        <TouchableOpacity
          style={[styles.scanButton, isRunning && styles.scanButtonDisabled]}
          onPress={handleFullScan}
          disabled={isRunning}
        >
          <Text style={styles.scanButtonText}>
            {isRunning ? '스캔 중...' : '전체 스캔 시작'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.note}>
          스캔은 네트워크 없이도 작동하지만,{'\n'}AI 분류에는 Google Vision API 키가 필요합니다.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ label, value, emoji }: { label: string; value: number; emoji: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value.toLocaleString()}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  statusCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  statusLabel: { fontSize: fontSizes.md, fontWeight: '600', color: colors.text },
  progressBar: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: 4,
  },
  statEmoji: { fontSize: 28 },
  statValue: { fontSize: fontSizes.xl, fontWeight: '700', color: colors.text },
  statLabel: { fontSize: fontSizes.xs, color: colors.textSecondary },
  scanButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  scanButtonDisabled: { opacity: 0.5 },
  scanButtonText: { fontSize: fontSizes.md, fontWeight: '600', color: '#fff' },
  note: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
