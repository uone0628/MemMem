import { StyleSheet, View } from 'react-native';

import { colors, fonts } from '@/theme';

import { MicIcon } from './Icons';
import { HandText, Text } from './Text';

const STEPS: { before: string; bold?: string; after?: string }[] = [
  { before: '잠금 화면을 길게 누르고 ', bold: '사용자화', after: '를 눌러요' },
  { before: '시계 아래 위젯 칸에서 ', bold: '멤멤', after: '을 골라요' },
  { before: '완료를 누르면 끝이에요' },
];

export function WidgetGuide() {
  return (
    <View style={styles.guide}>
      <View style={styles.lock}>
        <Text style={styles.clock}>9:41</Text>
        <View style={styles.widgets}>
          <View style={styles.widget} />
          <View style={[styles.widget, styles.widgetMine]}>
            <MicIcon size={20} color={colors.recText} filled={false} />
          </View>
          <View style={styles.widget} />
        </View>
      </View>
      <View style={styles.steps}>
        {STEPS.map((step, i) => (
          <View key={i} style={styles.step}>
            <HandText style={styles.number}>{i + 1}</HandText>
            <Text style={styles.stepText}>
              {step.before}
              {step.bold && <Text style={styles.bold}>{step.bold}</Text>}
              {step.after}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  guide: { gap: 20 },
  lock: {
    height: 190,
    borderRadius: 20,
    backgroundColor: '#2c3347',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  clock: { fontSize: 52, lineHeight: 58, fontFamily: fonts.regular, color: colors.recText },
  widgets: { flexDirection: 'row', gap: 12 },
  widget: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetMine: { borderWidth: 2, borderColor: colors.recAccent },
  steps: { gap: 12 },
  step: { flexDirection: 'row', gap: 12, alignItems: 'baseline' },
  number: { fontSize: 26, color: '#b8892c', width: 14 },
  stepText: { flex: 1, fontSize: 16, lineHeight: 23 },
  bold: { fontFamily: fonts.semibold },
});
