import { randomUUID } from 'expo-crypto';
import { openDatabaseSync } from 'expo-sqlite';

import type { Category } from '@/lib/categories';
import { classify, makeTitle } from '@/lib/organize';

export type MemoSource = 'widget' | 'app';

export interface Memo {
  id: string;
  title: string;
  body: string;
  /** 다음 버전 AI 정리본 자리. 1차는 항상 null. */
  cleanedBody: string | null;
  category: Category;
  categoryEdited: number;
  source: MemoSource;
  openCount: number;
  createdAt: number;
  updatedAt: number;
}

const db = openDatabaseSync('memem.db');

db.execSync(`
  CREATE TABLE IF NOT EXISTS memos (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    cleanedBody TEXT,
    category TEXT NOT NULL,
    categoryEdited INTEGER NOT NULL DEFAULT 0,
    source TEXT NOT NULL,
    openCount INTEGER NOT NULL DEFAULT 0,
    createdAt INTEGER NOT NULL,
    updatedAt INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS memos_createdAt ON memos (createdAt DESC);
`);

export function createMemo(body: string, source: MemoSource): Memo {
  const now = Date.now();
  const memo: Memo = {
    id: randomUUID(),
    title: makeTitle(body),
    body,
    cleanedBody: null,
    category: classify(body),
    categoryEdited: 0,
    source,
    openCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  db.runSync(
    `INSERT INTO memos (id, title, body, cleanedBody, category, categoryEdited, source, openCount, createdAt, updatedAt)
     VALUES (?, ?, ?, NULL, ?, 0, ?, 0, ?, ?)`,
    memo.id,
    memo.title,
    memo.body,
    memo.category,
    memo.source,
    now,
    now,
  );
  return memo;
}

function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export function listMemos(query = '', category: Category | null = null): Memo[] {
  const where: string[] = [];
  const params: string[] = [];
  const q = query.trim();
  if (q) {
    const like = `%${escapeLike(q)}%`;
    where.push(`(title LIKE ? ESCAPE '\\' OR body LIKE ? ESCAPE '\\')`);
    params.push(like, like);
  }
  if (category) {
    where.push('category = ?');
    params.push(category);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  return db.getAllSync<Memo>(`SELECT * FROM memos ${clause} ORDER BY createdAt DESC`, params);
}

// 메모가 없으면 0
export function newestMemoTime(): number {
  return db.getFirstSync<{ newest: number | null }>('SELECT MAX(createdAt) AS newest FROM memos')?.newest ?? 0;
}

export function getMemo(id: string): Memo | null {
  return db.getFirstSync<Memo>('SELECT * FROM memos WHERE id = ?', id);
}

export function updateMemoText(id: string, title: string, body: string): number {
  const now = Date.now();
  db.runSync('UPDATE memos SET title = ?, body = ?, updatedAt = ? WHERE id = ?', title, body, now, id);
  return now;
}

export function updateMemoCategory(id: string, category: Category): number {
  const now = Date.now();
  db.runSync(
    'UPDATE memos SET category = ?, categoryEdited = 1, updatedAt = ? WHERE id = ?',
    category,
    now,
    id,
  );
  return now;
}

export function incrementOpenCount(id: string) {
  db.runSync('UPDATE memos SET openCount = openCount + 1 WHERE id = ?', id);
}

export function deleteMemo(id: string) {
  db.runSync('DELETE FROM memos WHERE id = ?', id);
}
