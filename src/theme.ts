// C안 잉크 노트 (담백 버전) 토큰. 값은 확정 목업과 같고, 글자 크기만 실제 기기 크기에 맞춰 키웠다.
export const colors = {
  paper: '#f7f7f4',
  sheet: '#ffffff',
  ink: '#262c3d',
  ink2: '#5c6273',
  ink3: '#9a9ea8',
  rule: '#e4e4df',
  noteLine: '#ececE8',
  searchBg: '#eeeeea',
  highlight: '#f1dc94',
  danger: '#b5483b',
  // 기록 화면
  recText: '#eef0f4',
  recAccent: '#e9d48e',
  recMuted: '#8a91a6',
  recTimer: '#c6cad6',
  recBorder: '#5a6178',
} as const;

export const fonts = {
  hand: 'NanumPen-Regular',
  regular: 'Pretendard-Regular',
  medium: 'Pretendard-Medium',
  semibold: 'Pretendard-SemiBold',
} as const;
