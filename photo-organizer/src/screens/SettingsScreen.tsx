import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Switch, TouchableOpacity } from 'react-native';
import { colors, spacing, fontSizes, borderRadius } from '../constants/theme';

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <SettingSection title="AI 분류">
          <SettingRow
            label="Google Vision API"
            description="사진 자동 태그 및 카테고리 분류"
            right={<Text style={styles.configText}>설정 필요</Text>}
          />
        </SettingSection>

        <SettingSection title="스캔">
          <SettingRow
            label="백그라운드 스캔"
            description="새 사진을 자동으로 스캔합니다"
            right={<Switch value={false} onValueChange={() => {}} trackColor={{ true: colors.primary }} />}
          />
        </SettingSection>

        <SettingSection title="정보">
          <SettingRow label="버전" right={<Text style={styles.valueText}>1.0.0</Text>} />
          <SettingRow label="오픈소스 라이선스" right={<Text style={styles.arrowText}>›</Text>} />
        </SettingSection>

        <View style={styles.apiKeyNote}>
          <Text style={styles.noteTitle}>Google Vision API 설정 방법</Text>
          <Text style={styles.noteText}>
            1. Google Cloud Console에서 Vision API를 활성화합니다.{'\n'}
            2. API 키를 발급받습니다.{'\n'}
            3. .env 파일에 EXPO_PUBLIC_GOOGLE_VISION_API_KEY를 설정합니다.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );
}

function SettingRow({
  label, description, right,
}: { label: string; description?: string; right?: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <Text style={styles.rowLabel}>{label}</Text>
        {description && <Text style={styles.rowDesc}>{description}</Text>}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  section: { gap: spacing.xs },
  sectionTitle: { fontSize: fontSizes.xs, color: colors.textSecondary, fontWeight: '600', paddingLeft: spacing.xs },
  sectionContent: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLeft: { flex: 1, gap: 2 },
  rowLabel: { fontSize: fontSizes.md, color: colors.text },
  rowDesc: { fontSize: fontSizes.xs, color: colors.textSecondary },
  configText: { fontSize: fontSizes.sm, color: colors.warning, fontWeight: '500' },
  valueText: { fontSize: fontSizes.sm, color: colors.textSecondary },
  arrowText: { fontSize: 20, color: colors.textSecondary },
  apiKeyNote: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  noteTitle: { fontSize: fontSizes.sm, fontWeight: '600', color: colors.text },
  noteText: { fontSize: fontSizes.xs, color: colors.textSecondary, lineHeight: 18 },
});
