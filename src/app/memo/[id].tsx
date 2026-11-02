import { Redirect, router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategorySheet, DeleteSheet } from '@/components/BottomSheet';
import { CategoryLabel } from '@/components/CategoryLabel';
import { ChevronDownIcon, TrashIcon } from '@/components/Icons';
import { NavBar } from '@/components/NavBar';
import { Text } from '@/components/Text';
import {
  deleteMemo,
  getMemo,
  incrementOpenCount,
  updateMemoCategory,
  updateMemoText,
  type Memo,
} from '@/db/memos';
import { formatFullTime } from '@/lib/format';
import { makeTitle } from '@/lib/organize';
import { colors, fonts } from '@/theme';

const LINE_HEIGHT = 28;

export default function MemoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const lineHeight = Math.round(LINE_HEIGHT * fontScale);

  const [memo, setMemo] = useState<Memo | null>(() => getMemo(id));
  const [title, setTitle] = useState(memo?.title ?? '');
  const [body, setBody] = useState(memo?.body ?? '');
  const [bodyHeight, setBodyHeight] = useState(0);
  const [picking, setPicking] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const deleted = useRef(false);
  const latest = useRef({ title, body });
  latest.current = { title, body };

  useEffect(() => {
    incrementOpenCount(id);
  }, [id]);

  // 나갈 때와 앱이 백그라운드로 갈 때 저장한다. 바뀐 게 있을 때만 수정 시각이 갱신된다.
  const save = useCallback(() => {
    const saved = getMemo(id);
    if (deleted.current || !saved) return;
    const nextBody = latest.current.body;
    const nextTitle = latest.current.title.trim() || makeTitle(nextBody);
    if (nextTitle !== saved.title || nextBody !== saved.body) {
      const updatedAt = updateMemoText(id, nextTitle, nextBody);
      setMemo({ ...saved, title: nextTitle, body: nextBody, updatedAt });
    }
  }, [id]);

  useEffect(() => navigation.addListener('beforeRemove' as never, save), [navigation, save]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') save();
    });
    return () => subscription.remove();
  }, [save]);

  if (!memo) return <Redirect href="/" />;

  const minBody = lineHeight * 8;
  const lineCount = Math.ceil(Math.max(bodyHeight, minBody) / lineHeight) + 1;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <NavBar
        backLabel="메모"
        right={
          <Pressable
            onPress={() => setConfirmDelete(true)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="삭제"
          >
            <TrashIcon />
          </Pressable>
        }
      />

      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView
          style={styles.sheet}
          contentContainerStyle={styles.sheetContent}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            style={styles.title}
            value={title}
            onChangeText={setTitle}
            placeholder="제목 없음"
            placeholderTextColor={colors.ink3}
            multiline
            scrollEnabled={false}
            submitBehavior="blurAndSubmit"
            returnKeyType="done"
            accessibilityLabel="제목"
          />
          <View style={styles.meta}>
            <Pressable style={styles.pill} onPress={() => setPicking(true)} accessibilityRole="button" accessibilityLabel="분류 바꾸기">
              <CategoryLabel category={memo.category} size={13} />
              <ChevronDownIcon />
            </Pressable>
            <Text style={styles.time}>{formatFullTime(memo.createdAt)}</Text>
          </View>

          <View style={styles.bodyWrap}>
            <View pointerEvents="none" style={styles.lines}>
              {Array.from({ length: lineCount }, (_, i) => (
                <View key={i} style={[styles.line, { height: lineHeight }]} />
              ))}
            </View>
            <TextInput
              style={[styles.body, { lineHeight, minHeight: minBody }]}
              value={body}
              onChangeText={setBody}
              onContentSizeChange={(e) => setBodyHeight(e.nativeEvent.contentSize.height)}
              multiline
              scrollEnabled={false}
              accessibilityLabel="본문"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.foot, { paddingBottom: insets.bottom + 10 }]}>
        <Text style={styles.footText}>수정 {formatFullTime(memo.updatedAt)}</Text>
        <Text style={styles.footText}>자동 저장됨</Text>
      </View>

      <CategorySheet
        visible={picking}
        value={memo.category}
        onClose={() => setPicking(false)}
        onSelect={(category) => {
          const updatedAt = updateMemoCategory(id, category);
          setMemo({ ...memo, category, categoryEdited: 1, updatedAt });
          setPicking(false);
        }}
      />
      <DeleteSheet
        visible={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleted.current = true;
          deleteMemo(id);
          setConfirmDelete(false);
          router.back();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  sheet: { flex: 1, backgroundColor: colors.sheet, marginTop: 6 },
  sheetContent: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 40 },
  title: { fontSize: 24, fontFamily: fonts.semibold, color: colors.ink, letterSpacing: -0.3, padding: 0 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, marginBottom: 14 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: colors.rule,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  time: { fontSize: 13, color: colors.ink3 },
  bodyWrap: { position: 'relative' },
  lines: { position: 'absolute', left: 0, right: 0, top: 0 },
  line: { borderBottomWidth: 1, borderBottomColor: colors.noteLine },
  body: { fontSize: 17, fontFamily: fonts.regular, color: colors.ink, padding: 0, textAlignVertical: 'top' },
  foot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: colors.sheet,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.rule,
  },
  footText: { fontSize: 13, color: colors.ink3 },
});
