import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { PhotoCategory } from '../../types/photo';
import { CATEGORY_INFO } from '../../constants/categories';
import { colors, spacing, borderRadius, fontSizes } from '../../constants/theme';

const ALL_CATEGORIES: PhotoCategory[] = [
  'food', 'landscape', 'people', 'animals', 'events', 'travel', 'architecture', 'screenshots', 'other',
];

interface Props {
  activeFilter?: PhotoCategory;
  onFilterChange: (category?: PhotoCategory) => void;
}

export default function FilterBar({ activeFilter, onFilterChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <FilterChip
        label="전체"
        icon="📷"
        active={activeFilter === undefined}
        onPress={() => onFilterChange(undefined)}
      />
      {ALL_CATEGORIES.map((cat) => {
        const info = CATEGORY_INFO[cat];
        return (
          <FilterChip
            key={cat}
            label={info.label}
            icon={info.icon}
            active={activeFilter === cat}
            onPress={() => onFilterChange(cat)}
          />
        );
      })}
    </ScrollView>
  );
}

function FilterChip({
  label, icon, active, onPress,
}: { label: string; icon: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={styles.chipIcon}>{icon}</Text>
      <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipIcon: {
    fontSize: 14,
  },
  chipLabel: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipLabelActive: {
    color: '#fff',
  },
});
