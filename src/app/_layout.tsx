import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastHost } from '@/components/Toast';
import { colors } from '@/theme';

// 위젯으로 앱이 바로 기록 화면에 열려도 저장 후 돌아갈 목록이 아래에 깔려 있게 한다.
export const unstable_settings = {
  initialRouteName: 'index',
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.paper }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
          <Stack.Screen name="index" />
          <Stack.Screen
            name="record"
            dangerouslySingular
            options={{
              presentation: 'fullScreenModal',
              animation: 'fade',
              animationDuration: 120,
              contentStyle: { backgroundColor: colors.ink },
            }}
          />
          <Stack.Screen name="onboarding" options={{ animation: 'none', gestureEnabled: false }} />
        </Stack>
        <ToastHost />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
