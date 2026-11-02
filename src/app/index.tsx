import { Redirect, router, useFocusEffect } from 'expo-router';
import Storage from 'expo-sqlite/kv-store';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { FlatList, Keyboard, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeleteSheet } from '@/components/BottomSheet';
import { FilterChips } from '@/components/FilterChips';
import { MicIcon, SearchIcon, SettingsIcon } from '@/components/Icons';
import { MemoRow } from '@/components/MemoRow';
import { HandText, Text } from '@/components/Text';
import { deleteMemo, listMemos, newestMemoTime, type Memo } from '@/db/memos';
import type { Category } from '@/lib/categories';
import { ONBOARDED_KEY } from '@/lib/storageKeys';
import { colors, fonts } from '@/theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [onboarded] = useState(() => Storage.getItemSync(ONBOARDED_KEY) === '1');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [searching, setSearching] = useState(false);
  const [memos, setMemos] = useState<Memo[]>([]);
  const [hasAnyMemo, setHasAnyMemo] = useState(true);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const lastSeenMemo = useRef(0);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  const refresh = useCallback(() => {
    const newest = newestMemoTime();
    setHasAnyMemo(newest > 0);
    // 방금 기록한 메모가 맨 위에 보이도록 걸려 있던 검색과 필터를 푼다.
    if (lastSeenMemo.current > 0 && newest > lastSeenMemo.current) {
      setSearching(false);
      setQuery('');
      setCategory(null);
      Keyboard.dismiss();
      setMemos(listMemos());
    } else {
      setMemos(listMemos(query, category));
    }
    lastSeenMemo.current = Math.max(lastSeenMemo.current, newest);
  }, [query, category]);

  useFocusEffect(refresh);

  if (!onboarded) return <Redirect href="/onboarding" />;

  const closeSearch = () => {
    setSearching(false);
    setQuery('');
    setCategory(null);
    Keyboard.dismiss();
  };

  const filtered = searching || category !== null;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {searching ? (
        <View style={styles.nav}>
          <Text style={styles.navTitle}>검색</Text>
          <Pressable onPress={closeSearch} hitSlop={10} accessibilityRole="button">
            <Text style={styles.navAction}>취소</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.nav}>
            <View />
            <Pressable
              onPress={() => router.push('/settings')}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="설정"
            >
              <SettingsIcon />
            </Pressable>
          </View>
          <HandText style={styles.appName}>멤멤</HandText>
        </>
      )}

      {(hasAnyMemo || searching) && (
        <>
          <Pressable style={[styles.search, searching && styles.searchOn]} onPress={() => input.current?.focus()}>
            <SearchIcon color={searching ? colors.ink : colors.ink3} />
            <TextInput
              ref={input}
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              onFocus={() => setSearching(true)}
              placeholder="메모 검색"
              placeholderTextColor={colors.ink3}
              returnKeyType="search"
              clearButtonMode="while-editing"
              autoCorrect={false}
            />
          </Pressable>
          <FilterChips value={category} onChange={setCategory} />
        </>
      )}

      {searching && <Text style={styles.count}>메모 {memos.length}개</Text>}

      {!hasAnyMemo && !searching ? (
        <View style={styles.empty}>
          <HandText style={styles.emptyTitle}>아직 메모가 없어요</HandText>
          <Text style={styles.emptyBody}>
            잠금 화면 위젯이나 아래 버튼을 눌러{'\n'}첫 메모를 말해 보세요.
          </Text>
          <Pressable onPress={() => router.push('/widget-guide')} hitSlop={10} accessibilityRole="link">
            <View>
              <View style={styles.linkHighlight} />
              <Text style={styles.link}>위젯 추가하는 방법</Text>
            </View>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={memos}
          keyExtractor={(memo) => memo.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}
          ListEmptyComponent={
            filtered ? <Text style={styles.noResult}>찾는 메모가 없어요</Text> : undefined
          }
          renderItem={({ item }) => (
            <MemoRow
              memo={item}
              query={query}
              onPress={() => router.push({ pathname: '/memo/[id]', params: { id: item.id } })}
              onDelete={() => setPendingDelete(item.id)}
            />
          )}
        />
      )}

      {!searching && (
        <Pressable
          style={[styles.fab, { bottom: insets.bottom + 24 }]}
          onPress={() => router.push({ pathname: '/record', params: { source: 'app' } })}
          accessibilityRole="button"
          accessibilityLabel="말로 메모하기"
        >
          <MicIcon size={30} />
        </Pressable>
      )}

      <DeleteSheet
        visible={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteMemo(pendingDelete);
          setPendingDelete(null);
          refresh();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    minHeight: 44,
  },
  navTitle: { fontSize: 17, fontFamily: fonts.medium },
  navAction: { fontSize: 16, color: colors.ink2 },
  appName: { fontSize: 46, lineHeight: 50, paddingHorizontal: 20 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 8,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.searchBg,
  },
  searchOn: { backgroundColor: colors.sheet, borderWidth: 1, borderColor: colors.ink },
  searchInput: { flex: 1, fontSize: 16, fontFamily: fonts.regular, color: colors.ink, padding: 0 },
  count: { fontSize: 13, color: colors.ink3, paddingHorizontal: 20, paddingBottom: 8 },
  noResult: { fontSize: 15, color: colors.ink3, textAlign: 'center', paddingTop: 48 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32, paddingBottom: 100 },
  emptyTitle: { fontSize: 36 },
  emptyBody: { fontSize: 15, lineHeight: 23, color: colors.ink2, textAlign: 'center' },
  link: { fontSize: 15 },
  linkHighlight: { position: 'absolute', left: 0, right: 0, bottom: 1, height: '40%', backgroundColor: colors.highlight },
  fab: {
    position: 'absolute',
    right: 22,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.ink,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
});
