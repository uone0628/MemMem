import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { CATEGORIES, CATEGORY_LABEL, type Category } from '@/lib/categories';
import { colors, fonts } from '@/theme';

import { Text } from './Text';

interface Props {
  value: Category | null;
  onChange: (value: Category | null) => void;
}

const OPTIONS: (Category | null)[] = [null, ...CATEGORIES];

export function FilterChips({ value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {OPTIONS.map((option) => {
        const on = option === value;
        return (
          <Pressable
            key={option ?? 'all'}
            onPress={() => onChange(option)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
          >
            <View>
              {on && <View style={styles.highlight} />}
              <Text style={[styles.label, on && styles.labelOn]}>
                {option ? CATEGORY_LABEL[option] : '전체'}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  row: { gap: 18, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 10 },
  highlight: {
    position: 'absolute',
    left: -2,
    right: -2,
    bottom: 1,
    height: '42%',
    backgroundColor: colors.highlight,
  },
  label: { fontSize: 15, color: colors.ink3 },
  labelOn: { color: colors.ink, fontFamily: fonts.semibold },
});
