import type { Db } from '@/db/types';
import type { Flashcard } from '@/types/content';
import { FLASHCARD_COLS, getLessonSummaries, toFlashcard, type FlashcardRow, type LessonSummary } from './content';

export type FavoriteType = 'lesson' | 'flashcard';

export async function isFavorite(db: Db, type: FavoriteType, id: string): Promise<boolean> {
  const r = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM favorites WHERE item_type = ? AND item_id = ?', [type, id]);
  return (r?.n ?? 0) > 0;
}

export async function addFavorite(db: Db, type: FavoriteType, id: string, now: number = Date.now()): Promise<void> {
  const table = type === 'lesson' ? 'lessons' : 'flashcards';
  const exists = await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table} WHERE id = ?`, [id]);
  if (!exists?.n) throw new Error('Favorilere eklenecek içerik bulunamadı');
  await db.runAsync('INSERT OR IGNORE INTO favorites (item_type, item_id, created_at) VALUES (?, ?, ?)', [type, id, now]);
}

export async function removeFavorite(db: Db, type: FavoriteType, id: string): Promise<void> {
  await db.runAsync('DELETE FROM favorites WHERE item_type = ? AND item_id = ?', [type, id]);
}

/** @returns yeni durum (true = favoride) */
export async function toggleFavorite(db: Db, type: FavoriteType, id: string, now: number = Date.now()): Promise<boolean> {
  if (await isFavorite(db, type, id)) {
    await removeFavorite(db, type, id);
    return false;
  }
  await addFavorite(db, type, id, now);
  return true;
}

export async function getFavoriteIds(db: Db, type: FavoriteType): Promise<Set<string>> {
  const rows = await db.getAllAsync<{ item_id: string }>('SELECT item_id FROM favorites WHERE item_type = ?', [type]);
  return new Set(rows.map((r) => r.item_id));
}

export async function getFavoriteLessons(db: Db): Promise<LessonSummary[]> {
  const rows = await db.getAllAsync<{ item_id: string }>(
    "SELECT item_id FROM favorites WHERE item_type = 'lesson' ORDER BY created_at DESC",
    [],
  );
  return getLessonSummaries(db, rows.map((r) => r.item_id));
}

/** Kaydedilen kelimeler: favoriye alınmış kartlar (en yeni önce) */
export async function getFavoriteCards(db: Db): Promise<Flashcard[]> {
  const rows = await db.getAllAsync<FlashcardRow>(
    `SELECT ${FLASHCARD_COLS} FROM favorites fav JOIN flashcards f ON f.id = fav.item_id
     WHERE fav.item_type = 'flashcard' ORDER BY fav.created_at DESC`,
    [],
  );
  return rows.map(toFlashcard);
}
