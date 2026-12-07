import type { TextProps } from 'react-native';

import { colors } from '@/theme';

import { Text } from './Text';

interface Props extends TextProps {
  text: string;
  query: string;
}

// 검색어를 형광펜으로 칠한다. 대소문자 차이는 검색(LIKE)과 똑같이 무시한다.
export function HighlightText({ text, query, ...props }: Props) {
  const q = query.trim().toLowerCase();
  if (!q) return <Text {...props}>{text}</Text>;

  const lower = text.toLowerCase();
  const parts: { text: string; hit: boolean }[] = [];
  let from = 0;
  while (from < text.length) {
    const at = lower.indexOf(q, from);
    if (at < 0) break;
    if (at > from) parts.push({ text: text.slice(from, at), hit: false });
    parts.push({ text: text.slice(at, at + q.length), hit: true });
    from = at + q.length;
  }
  if (from < text.length) parts.push({ text: text.slice(from), hit: false });

  return (
    <Text {...props}>
      {parts.map((part, i) =>
        part.hit ? (
          <Text key={i} style={[props.style, { backgroundColor: colors.highlight }]}>
            {part.text}
          </Text>
        ) : (
          part.text
        ),
      )}
    </Text>
  );
}
