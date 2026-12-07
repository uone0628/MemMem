import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme';

import { Text } from './Text';

let show: ((message: string) => void) | null = null;

export function showToast(message: string) {
  show?.(message);
}

export function ToastHost() {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<{ message: string; key: number } | null>(null);

  useEffect(() => {
    show = (message) => setToast({ message, key: Date.now() });
    return () => {
      show = null;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  return (
    <View pointerEvents="none" style={[styles.host, { bottom: insets.bottom + 104 }]}>
      <Animated.View key={toast.key} entering={FadeIn} exiting={FadeOut} style={styles.toast} accessibilityLiveRegion="polite">
        <Text style={styles.label}>{toast.message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: { backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10 },
  label: { color: colors.paper, fontSize: 14, fontFamily: fonts.medium },
});
