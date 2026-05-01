import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, SafeAreaView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/types';
import { requestPermissions } from '../services/media/MediaLibraryService';
import { colors, spacing, fontSizes, borderRadius } from '../constants/theme';

type Props = { navigation: StackNavigationProp<RootStackParamList, 'Onboarding'> };

export default function OnboardingScreen({ navigation }: Props) {
  const [loading, setLoading] = useState(false);

  const handleRequestPermission = async () => {
    setLoading(true);
    const granted = await requestPermissions();
    setLoading(false);
    if (granted) {
      navigation.replace('Main', undefined);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.emoji}>📸</Text>
        <Text style={styles.title}>Photo Organizer</Text>
        <Text style={styles.subtitle}>
          AI가 사진을 자동으로 분류하고{'\n'}
          중복 사진을 찾아 정리해 드립니다.
        </Text>

        <View style={styles.features}>
          {[
            { icon: '🤖', text: 'AI 자동 태그 및 카테고리 분류' },
            { icon: '🔍', text: '중복 사진 감지 및 삭제' },
            { icon: '📁', text: '스마트 앨범 자동 생성' },
          ].map((f) => (
            <View key={f.text} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleRequestPermission}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>사진 접근 권한 허용</Text>
          )}
        </TouchableOpacity>
        <Text style={styles.note}>사진 라이브러리 접근 권한이 필요합니다.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emoji: { fontSize: 72, marginBottom: spacing.md },
  title: {
    fontSize: fontSizes.xxl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  features: { width: '100%', marginBottom: spacing.xl, gap: spacing.md },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  featureIcon: { fontSize: 28 },
  featureText: { fontSize: fontSizes.md, color: colors.text, flex: 1 },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    width: '100%',
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: fontSizes.md, fontWeight: '600' },
  note: { marginTop: spacing.md, fontSize: fontSizes.xs, color: colors.textSecondary, textAlign: 'center' },
});
