function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function monthDay(date: Date, now: Date) {
  const md = `${date.getMonth() + 1}월 ${date.getDate()}일`;
  return date.getFullYear() === now.getFullYear() ? md : `${date.getFullYear()}년 ${md}`;
}

// 목록용: 오늘은 시:분, 어제는 "어제", 그 외는 날짜
export function formatListTime(ms: number, now = new Date()): string {
  const date = new Date(ms);
  if (sameDay(date, now)) {
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${date.getHours()}:${minutes}`;
  }
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (sameDay(date, yesterday)) return '어제';
  return monthDay(date, now);
}

// 상세용: 11월 3일 오전 9:12
export function formatFullTime(ms: number, now = new Date()): string {
  const date = new Date(ms);
  const hours = date.getHours();
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${monthDay(date, now)} ${hours < 12 ? '오전' : '오후'} ${hour12}:${minutes}`;
}

export function formatTimer(ms: number): string {
  const total = Math.floor(ms / 1000);
  const minutes = String(Math.floor(total / 60)).padStart(2, '0');
  const seconds = String(total % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}
