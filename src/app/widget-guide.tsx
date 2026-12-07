import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavBar } from '@/components/NavBar';
import { HandText } from '@/components/Text';
import { WidgetGuide } from '@/components/WidgetGuide';
import { colors } from '@/theme';

export default function WidgetGuideScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <NavBar backLabel="뒤로" />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <HandText style={styles.title}>위젯 추가하기</HandText>
        <WidgetGuide />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 24, gap: 20, paddingTop: 8 },
  title: { fontSize: 42, lineHeight: 48 },
});
