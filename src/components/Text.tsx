import { Text as RNText, type TextProps } from 'react-native';

import { colors, fonts } from '@/theme';

// 앱의 기본 글자(고딕). 시스템 글자 크기 설정을 따른다.
export function Text({ style, ...props }: TextProps) {
  return (
    <RNText
      lineBreakStrategyIOS="hangul-word"
      {...props}
      style={[{ fontFamily: fonts.regular, color: colors.ink }, style]}
    />
  );
}

// 손글씨는 앱 이름, 화면 제목, 기록 상태에만 쓴다.
export function HandText({ style, ...props }: TextProps) {
  return <RNText {...props} style={[{ fontFamily: fonts.hand, color: colors.ink }, style]} />;
}
