import { CATEGORY_KEYWORDS, type Category } from './categories';

const TITLE_MAX = 20;

// 받아쓴 원문은 고치지 않고, 저장 직전에 제목과 분류만 붙인다.
export function makeTitle(body: string): string {
  const first = body.split(/[.?!\n]/).find((part) => part.trim())?.trim() ?? '';
  const chars = Array.from(first);
  return chars.length > TITLE_MAX ? chars.slice(0, TITLE_MAX).join('') + '…' : first;
}

// 목록 미리보기: 제목으로 쓰인 첫 문장을 또 보여 주지 않는다. 저장된 본문은 그대로 둔다.
export function previewBody(title: string, body: string): string {
  if (!title || !body.startsWith(title)) return body;
  return body.slice(title.length).replace(/^[\s.?!]+/, '');
}

export function classify(body: string): Category {
  for (const { category, keywords } of CATEGORY_KEYWORDS) {
    if (keywords.some((keyword) => body.includes(keyword))) return category;
  }
  return 'note';
}
