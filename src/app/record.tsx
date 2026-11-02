import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HandText, Text } from '@/components/Text';
import { showToast } from '@/components/Toast';
import { createMemo, type MemoSource } from '@/db/memos';
import { formatTimer } from '@/lib/format';
import { SILENCE_MS } from '@/recording/session';
import { useRecording } from '@/recording/useRecording';
import { colors, fonts } from '@/theme';

function close() {
  router.dismissTo('/');
}

export default function RecordScreen() {
  // 최대 3분까지 듣는 동안 화면이 자동으로 잠기면 기록이 끊긴다.
  useKeepAwake();
  const insets = useSafeAreaInsets();
  // 앱 안 마이크 버튼만 source=app을 붙인다. 그 외 진입은 위젯 딥링크(memem://record)다.
  const params = useLocalSearchParams<{ source?: string }>();
  const source: MemoSource = params.source === 'app' ? 'app' : 'widget';

  const { status, transcript, elapsed, bars, finish, cancel } = useRecording(({ text, errorCode }) => {
    if (text) {
      createMemo(text, source);
      showToast('저장했어요');
    } else if (errorCode) {
      showToast('음성을 인식하지 못했어요. 다시 해 주세요');
    } else {
      showToast('인식된 내용이 없어요');
    }
    close();
  });

  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(0.25, { duration: 700 }), -1, true);
    return () => cancelAnimation(pulse);
  }, [pulse]);
  const dotStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  if (status === 'denied') {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 }]}>
        <StatusBar style="light" />
        <View style={styles.deniedBody}>
          <HandText style={styles.state}>마이크가 꺼져 있어요</HandText>
          <Text style={styles.live}>설정에서 마이크 권한을 켜 주세요</Text>
        </View>
        <View style={styles.buttons}>
          <Pressable style={[styles.button, styles.secondary]} onPress={close} accessibilityRole="button">
            <Text style={styles.secondaryLabel}>닫기</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.primary]} onPress={() => Linking.openSettings()} accessibilityRole="button">
            <Text style={styles.primaryLabel}>설정 열기</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 }]}>
      <StatusBar style="light" />
      <View style={styles.stateRow}>
        <Animated.View style={[styles.stateDot, dotStyle]} />
        <HandText style={styles.state}>듣고 있어요</HandText>
      </View>

      <ScrollView style={styles.liveScroll} contentContainerStyle={styles.liveContent}>
        <Text style={styles.live} accessibilityLiveRegion="polite">
          {transcript.committed}
          {transcript.committed && transcript.interim ? ' ' : ''}
          <Text style={styles.interim}>{transcript.interim}</Text>
        </Text>
        <View style={styles.caret} />
      </ScrollView>

      <View style={styles.wave} accessibilityElementsHidden>
        {bars.map((level, i) => (
          <View key={i} style={[styles.bar, { height: `${Math.round(12 + level * 88)}%` }]} />
        ))}
      </View>

      <Text style={styles.timer}>{formatTimer(elapsed)}</Text>
      <Text style={styles.hint}>{SILENCE_MS / 1000}초 동안 말이 없으면 자동으로 저장해요</Text>

      <View style={styles.buttons}>
        <Pressable
          style={[styles.button, styles.secondary]}
          onPress={() => {
            cancel();
            close();
          }}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryLabel}>취소</Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.primary]}
          onPress={finish}
          disabled={status !== 'listening'}
          accessibilityRole="button"
        >
          <Text style={styles.primaryLabel}>완료</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink, paddingHorizontal: 26 },
  stateRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stateDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.recAccent },
  state: { fontSize: 34, lineHeight: 40, color: colors.recAccent },
  liveScroll: { flex: 1, marginTop: 14 },
  liveContent: { paddingBottom: 16 },
  live: { fontSize: 24, lineHeight: 38, color: colors.recText },
  interim: { color: colors.recMuted, fontSize: 24, lineHeight: 38 },
  caret: { width: 2, height: 26, backgroundColor: colors.recAccent, marginTop: 4 },
  wave: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 44, marginBottom: 16 },
  bar: { flex: 1, backgroundColor: colors.recMuted, borderRadius: 2 },
  timer: {
    fontSize: 36,
    lineHeight: 44,
    color: colors.recTimer,
    textAlign: 'center',
    letterSpacing: 1,
    fontVariant: ['tabular-nums'],
  },
  hint: { fontSize: 14, color: colors.recMuted, textAlign: 'center', marginTop: 2, marginBottom: 20 },
  buttons: { flexDirection: 'row', gap: 12 },
  button: { flex: 1, minHeight: 54, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  secondary: { borderWidth: 1, borderColor: colors.recBorder },
  secondaryLabel: { color: colors.recText, fontSize: 16, fontFamily: fonts.semibold },
  primary: { backgroundColor: colors.paper },
  primaryLabel: { color: colors.ink, fontSize: 16, fontFamily: fonts.semibold },
  deniedBody: { flex: 1, gap: 16 },
});
