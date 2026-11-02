import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavBar } from '@/components/NavBar';
import { HandText, Text } from '@/components/Text';
import { PRIVACY_POLICY_URL } from '@/lib/config';
import { colors } from '@/theme';

function openPrivacyPolicy() {
  if (PRIVACY_POLICY_URL) {
    Linking.openURL(PRIVACY_POLICY_URL);
    return;
  }
  Alert.alert(
    '개인정보 처리방침',
    '메모는 이 기기에만 저장되고 외부로 보내지 않아요. 녹음 파일은 남기지 않아요. 기기 안 음성 인식을 쓸 수 없을 때는 Apple 음성 인식 서버를 거칠 수 있어요.',
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <NavBar backLabel="멤멤" />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <HandText style={styles.title}>설정</HandText>
        <View style={styles.group}>
          <Row label="잠금 화면 위젯 추가 방법" onPress={() => router.push('/widget-guide')} />
        </View>
        <View style={styles.group}>
          <Row label="개인정보 처리방침" onPress={openPrivacyPolicy} />
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.label}>버전</Text>
            <Text style={styles.value}>{Constants.expoConfig?.version}</Text>
          </View>
        </View>
        <Text style={styles.note}>메모는 이 기기에만 저장돼요. 앱을 삭제하면 메모도 함께 삭제돼요.</Text>
      </ScrollView>
    </View>
  );
}

function Row({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="button">
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 20, gap: 16, paddingTop: 4 },
  title: { fontSize: 46, lineHeight: 50 },
  group: { backgroundColor: colors.sheet, borderRadius: 14, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: 16,
  },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.rule },
  label: { fontSize: 16 },
  value: { fontSize: 15, color: colors.ink3 },
  note: { fontSize: 14, lineHeight: 22, color: colors.ink2, paddingHorizontal: 4 },
});
