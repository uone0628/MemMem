import { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import ReanimatedSwipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

import type { Memo } from '@/db/memos';
import { formatListTime } from '@/lib/format';
import { previewBody } from '@/lib/organize';
import { colors, fonts } from '@/theme';

import { CategoryLabel } from './CategoryLabel';
import { HighlightText } from './HighlightText';
import { Text } from './Text';

interface Props {
  memo: Memo;
  query: string;
  onPress: () => void;
  onDelete: () => void;
}

export function MemoRow({ memo, query, onPress, onDelete }: Props) {
  const swipeable = useRef<SwipeableMethods>(null);
  const preview = previewBody(memo.title, memo.body);

  return (
    <ReanimatedSwipeable
      ref={swipeable}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={() => (
        <Pressable
          style={styles.delete}
          accessibilityRole="button"
          onPress={() => {
            swipeable.current?.close();
            onDelete();
          }}
        >
          <Text style={styles.deleteLabel}>삭제</Text>
        </Pressable>
      )}
    >
      <Pressable onPress={onPress} style={styles.row}>
        <View style={styles.inner}>
          <View style={styles.meta}>
            <CategoryLabel category={memo.category} />
            <Text style={styles.time}>{formatListTime(memo.createdAt)}</Text>
          </View>
          <HighlightText style={styles.title} numberOfLines={1} text={memo.title || '제목 없음'} query={query} />
          {preview !== '' && (
            <HighlightText style={styles.body} numberOfLines={2} text={preview} query={query} />
          )}
        </View>
      </Pressable>
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  row: { backgroundColor: colors.paper, paddingHorizontal: 20 },
  inner: {
    paddingVertical: 13,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.rule,
    gap: 2,
  },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  time: { fontSize: 12, color: colors.ink3 },
  title: { fontSize: 17, fontFamily: fonts.semibold, letterSpacing: -0.2 },
  body: { fontSize: 14, lineHeight: 21, color: colors.ink2 },
  delete: { width: 76, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center' },
  deleteLabel: { color: '#fff', fontSize: 14, fontFamily: fonts.medium },
});
