import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

import { BackIcon } from './Icons';
import { Text } from './Text';

export function NavBar({ backLabel, onBack, right }: { backLabel: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <View style={styles.bar}>
      <Pressable
        onPress={onBack ?? (() => router.back())}
        hitSlop={10}
        style={styles.back}
        accessibilityRole="button"
        accessibilityLabel={`${backLabel}(으)로 돌아가기`}
      >
        <BackIcon />
        <Text style={styles.label}>{backLabel}</Text>
      </Pressable>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    minHeight: 44,
  },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  label: { fontSize: 16, color: colors.ink },
});
