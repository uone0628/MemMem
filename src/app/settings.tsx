import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavBar } from '@/components/NavBar';
import { HandText, Text } from '@/components/Text';
import { CONTACT_EMAIL, PRIVACY_POLICY_URL, TERMS_URL } from '@/lib/config';
import { colors } from '@/theme';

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
          <Row label="개인정보 처리방침" onPress={() => Linking.openURL(PRIVACY_POLICY_URL)} />
          <Row label="이용약관" onPress={() => Linking.openURL(TERMS_URL)} bordered />
          <Row label="문의하기" onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)} bordered />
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

function Row({ label, onPress, bordered = false }: { label: string; onPress: () => void; bordered?: boolean }) {
  return (
    <Pressable style={[styles.row, bordered && styles.rowBorder]} onPress={onPress} accessibilityRole="button">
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
