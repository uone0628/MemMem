import { router } from 'expo-router';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import Storage from 'expo-sqlite/kv-store';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MicIcon } from '@/components/Icons';
import { HandText, Text } from '@/components/Text';
import { WidgetGuide } from '@/components/WidgetGuide';
import { ONBOARDED_KEY } from '@/lib/storageKeys';
import { colors, fonts } from '@/theme';

function finish() {
  Storage.setItemSync(ONBOARDED_KEY, '1');
  router.replace('/');
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState(0);

  const askPermission = async () => {
    await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    setPage(2);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}>
      <Pressable style={styles.skip} onPress={finish} hitSlop={10} accessibilityRole="button">
        <Text style={styles.skipLabel}>건너뛰기</Text>
      </Pressable>

      <View style={styles.content}>
        {page === 0 && (
          <>
            <HandText style={styles.title}>떠오른 생각,{'\n'}말 한마디로 붙잡아요</HandText>
            <Text style={styles.body}>
              잠금 화면에서 한 번 누르고 말하면 글자로 받아 적어 저장해요. 제목과 분류는 멤멤이 알아서 붙여요.
            </Text>
          </>
        )}
        {page === 1 && (
          <>
            <HandText style={styles.title}>마이크를{'\n'}쓰게 해 주세요</HandText>
            <Text style={styles.body}>
              말한 내용을 글자로 바꾸려면 마이크와 음성 인식 권한이 필요해요. 녹음 파일은 남기지 않고, 기기 안에서 처리할 수 없을 때만 음성이 Apple 서버를 거쳐요.
            </Text>
            <View style={styles.micCircle}>
              <MicIcon size={44} color={colors.ink} filled={false} />
            </View>
          </>
        )}
        {page === 2 && (
          <>
            <HandText style={styles.title}>잠금 화면에서{'\n'}바로 말하세요</HandText>
            <WidgetGuide />
          </>
        )}
      </View>

      <View style={styles.dots}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.dot, i === page && styles.dotOn]} />
        ))}
      </View>

      {page === 0 && <Cta label="다음" onPress={() => setPage(1)} />}
      {page === 1 && <Cta label="권한 허용하기" onPress={askPermission} />}
      {page === 2 && <Cta label="시작하기" onPress={finish} />}
    </View>
  );
}

function Cta({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.cta} onPress={onPress} accessibilityRole="button">
      <Text style={styles.ctaLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper, paddingHorizontal: 24 },
  skip: { alignSelf: 'flex-end', minHeight: 32, justifyContent: 'center' },
  skipLabel: { fontSize: 15, color: colors.ink3 },
  content: { flex: 1, gap: 20, paddingTop: 16 },
  title: { fontSize: 42, lineHeight: 48 },
  body: { fontSize: 16, lineHeight: 25, color: colors.ink2 },
  micCircle: {
    alignSelf: 'center',
    marginTop: 32,
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.sheet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 7, marginBottom: 18 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.rule },
  dotOn: { width: 20, backgroundColor: colors.ink },
  cta: { backgroundColor: colors.ink, borderRadius: 999, minHeight: 54, alignItems: 'center', justifyContent: 'center' },
  ctaLabel: { color: colors.paper, fontSize: 16, fontFamily: fonts.semibold },
});
