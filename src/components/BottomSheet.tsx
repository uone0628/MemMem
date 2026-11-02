import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CATEGORIES, type Category } from '@/lib/categories';
import { colors, fonts } from '@/theme';

import { CategoryLabel } from './CategoryLabel';
import { CheckIcon } from './Icons';
import { Text } from './Text';

function BottomSheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.dim} onPress={onClose} accessibilityLabel="닫기" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.grab} />
        {children}
      </View>
    </Modal>
  );
}

export function DeleteSheet({ visible, onConfirm, onClose }: { visible: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text style={styles.heading}>이 메모를 삭제할까요?</Text>
      <Text style={styles.sub}>삭제한 메모는 되돌릴 수 없어요.</Text>
      <Pressable style={[styles.option, styles.center]} onPress={onConfirm} accessibilityRole="button">
        <Text style={styles.danger}>삭제</Text>
      </Pressable>
      <Pressable style={[styles.option, styles.center]} onPress={onClose} accessibilityRole="button">
        <Text style={styles.optionLabel}>취소</Text>
      </Pressable>
    </BottomSheet>
  );
}

export function CategorySheet({
  visible,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  value: Category;
  onSelect: (category: Category) => void;
  onClose: () => void;
}) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text style={styles.sub}>분류 바꾸기</Text>
      {CATEGORIES.map((category) => (
        <Pressable
          key={category}
          style={styles.option}
          onPress={() => onSelect(category)}
          accessibilityRole="button"
          accessibilityState={{ selected: category === value }}
        >
          <CategoryLabel category={category} inkText size={16} />
          {category === value && <CheckIcon />}
        </Pressable>
      ))}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  dim: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(20,22,30,0.35)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.sheet,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  grab: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.rule, alignSelf: 'center', marginBottom: 14 },
  heading: { fontSize: 16, fontFamily: fonts.semibold, marginBottom: 4 },
  sub: { fontSize: 14, color: colors.ink3, marginBottom: 10 },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 52,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.rule,
  },
  center: { justifyContent: 'center' },
  optionLabel: { fontSize: 16 },
  danger: { fontSize: 16, color: colors.danger, fontFamily: fonts.semibold },
});
