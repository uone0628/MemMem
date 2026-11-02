import { CATEGORY_KEYWORDS, type Category } from './categories';

const TITLE_MAX = 20;

// 받아쓴 원문은 고치지 않고, 저장 직전에 제목과 분류만 붙인다.
export function makeTitle(body: string): string {
  const first = body.trim().split(/[.?!\n]/)[0].trim();
  const chars = Array.from(first);
  return chars.length > TITLE_MAX ? chars.slice(0, TITLE_MAX).join('') + '…' : first;
}

export function classify(body: string): Category {
  for (const { category, keywords } of CATEGORY_KEYWORDS) {
    if (keywords.some((keyword) => body.includes(keyword))) return category;
  }
  return 'note';
}
