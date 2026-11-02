import { formatFullTime, formatListTime, formatTimer } from '../format';

const now = new Date(2026, 10, 3, 12, 0);

describe('formatListTime', () => {
  it('shows time for today, 어제 for yesterday, a date otherwise', () => {
    expect(formatListTime(new Date(2026, 10, 3, 9, 5).getTime(), now)).toBe('9:05');
    expect(formatListTime(new Date(2026, 10, 2, 23, 0).getTime(), now)).toBe('어제');
    expect(formatListTime(new Date(2026, 9, 28).getTime(), now)).toBe('10월 28일');
    expect(formatListTime(new Date(2025, 9, 28).getTime(), now)).toBe('2025년 10월 28일');
  });
});

describe('formatFullTime', () => {
  it('uses 오전/오후 and a 12-hour clock', () => {
    expect(formatFullTime(new Date(2026, 10, 3, 9, 12).getTime(), now)).toBe('11월 3일 오전 9:12');
    expect(formatFullTime(new Date(2026, 10, 3, 0, 5).getTime(), now)).toBe('11월 3일 오전 12:05');
    expect(formatFullTime(new Date(2026, 10, 3, 13, 0).getTime(), now)).toBe('11월 3일 오후 1:00');
  });
});

describe('formatTimer', () => {
  it('pads minutes and seconds', () => {
    expect(formatTimer(12_400)).toBe('00:12');
    expect(formatTimer(180_000)).toBe('03:00');
  });
});
