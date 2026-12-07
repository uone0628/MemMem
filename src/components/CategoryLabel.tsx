import { StyleSheet, View } from 'react-native';

import { CATEGORY_COLOR, CATEGORY_LABEL, type Category } from '@/lib/categories';
import { colors } from '@/theme';

import { Text } from './Text';

export function CategoryDot({ category }: { category: Category }) {
  return <View style={[styles.dot, { backgroundColor: CATEGORY_COLOR[category] }]} />;
}

export function CategoryLabel({ category, inkText = false, size = 12 }: { category: Category; inkText?: boolean; size?: number }) {
  return (
    <View style={styles.row}>
      <CategoryDot category={category} />
      <Text style={{ fontSize: size, color: inkText ? colors.ink : CATEGORY_COLOR[category] }}>
        {CATEGORY_LABEL[category]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4 },
});
