/**
 * Kart çalışma servisi: "Biliyorum" / "Tekrar etmeliyim" sonuçlarına göre aralıklı tekrar.
 * Basit kutu (Leitner) sistemi: bilinen kart bir üst kutuya çıkar ve tekrar aralığı uzar,
 * bilinmeyen kart ilk kutuya döner ve hemen "tekrar edilecekler" listesine girer.
 */
import type { Db } from '@/db/types';
import type { Flashcard } from '@/types/content';
import { FLASHCARD_COLS, toFlashcard, type FlashcardRow } from './content';
import { getFavoriteCards } from './favorites';
import { localDay } from './text';

export const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30, 60];
const DAY = 86_400_000;

export type ReviewResult = 'known' | 'again';

export interface CardState {
  box: number;
  dueAt: number;
  reviews: number;
  lapses: number;
  lastResult: ReviewResult;
}

type ReviewRow = { card_id: string; box: number; due_at: number; reviews: number; lapses: number; last_result: ReviewResult };

/** Bir sonraki durumu hesaplar (saf fonksiyon) */
export function nextState(prev: CardState | null, result: ReviewResult, now: number): CardState {
  if (result === 'again') {
    return {
      box: 0,
      dueAt: now,
      reviews: (prev?.reviews ?? 0) + 1,
      lapses: (prev?.lapses ?? 0) + (prev?.lastResult === 'known' ? 1 : 0),
      lastResult: 'again',
    };
  }
  const box = Math.min((prev?.box ?? 0) + 1, INTERVAL_DAYS.length - 1);
  return { box, dueAt: now + INTERVAL_DAYS[box] * DAY, reviews: (prev?.reviews ?? 0) + 1, lapses: prev?.lapses ?? 0, lastResult: 'known' };
}

export async function getCardState(db: Db, cardId: string): Promise<CardState | null> {
  const r = await db.getFirstAsync<ReviewRow>('SELECT * FROM card_reviews WHERE card_id = ?', [cardId]);
  return r ? { box: r.box, dueAt: r.due_at, reviews: r.reviews, lapses: r.lapses, lastResult: r.last_result } : null;
}

export async function getCardStates(db: Db, ids: string[]): Promise<Map<string, CardState>> {
  const out = new Map<string, CardState>();
  if (!ids.length) return out;
  const rows = await db.getAllAsync<ReviewRow>(`SELECT * FROM card_reviews WHERE card_id IN (${ids.map(() => '?').join(',')})`, ids);
  for (const r of rows) out.set(r.card_id, { box: r.box, dueAt: r.due_at, reviews: r.reviews, lapses: r.lapses, lastResult: r.last_result });
  return out;
}

export async function reviewCard(db: Db, cardId: string, result: ReviewResult, now: number = Date.now()): Promise<CardState> {
  const card = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM flashcards WHERE id = ?', [cardId]);
  if (!card?.n) throw new Error('Kart bulunamadı');
  const next = nextState(await getCardState(db, cardId), result, now);
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO card_reviews (card_id, box, due_at, reviews, lapses, last_result, last_reviewed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(card_id) DO UPDATE SET box = excluded.box, due_at = excluded.due_at, reviews = excluded.reviews,
         lapses = excluded.lapses, last_result = excluded.last_result, last_reviewed_at = excluded.last_reviewed_at`,
      [cardId, next.box, next.dueAt, next.reviews, next.lapses, next.lastResult, now],
    );
    await db.runAsync("INSERT INTO learning_history (event, item_id, day, created_at) VALUES ('card_review', ?, ?, ?)", [cardId, localDay(now), now]);
  });
  return next;
}

/** Tekrar edilecekler: zamanı gelmiş kartlar (önce "tekrar etmeliyim" denenler) */
export async function getDueCards(db: Db, now: number = Date.now(), limit = 200): Promise<Flashcard[]> {
  const rows = await db.getAllAsync<FlashcardRow>(
    `SELECT ${FLASHCARD_COLS} FROM card_reviews r JOIN flashcards f ON f.id = r.card_id
     WHERE r.due_at <= ? ORDER BY r.box, r.due_at LIMIT ?`,
    [now, limit],
  );
  return rows.map(toFlashcard);
}

export async function getDueCount(db: Db, now: number = Date.now()): Promise<number> {
  const r = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM card_reviews r JOIN flashcards f ON f.id = r.card_id WHERE r.due_at <= ?',
    [now],
  );
  return r?.n ?? 0;
}

// ---------- Kişisel kartlar ----------
export interface CustomCardInput {
  front: string;
  back: string;
  detail?: string;
  example?: string;
}

function validate(input: CustomCardInput): CustomCardInput {
  const clean = {
    front: input.front.trim(),
    back: input.back.trim(),
    detail: input.detail?.trim() || undefined,
    example: input.example?.trim() || undefined,
  };
  if (!clean.front) throw new Error('Ön yüz boş olamaz');
  if (!clean.back) throw new Error('Arka yüz boş olamaz');
  if (clean.front.length > 120 || clean.back.length > 200) throw new Error('Kart metni çok uzun (ön 120, arka 200 karakter)');
  if ((clean.detail?.length ?? 0) > 500 || (clean.example?.length ?? 0) > 300) throw new Error('Açıklama veya örnek çok uzun');
  return clean;
}

export async function createCustomCard(db: Db, input: CustomCardInput, now: number = Date.now()): Promise<Flashcard> {
  const c = validate(input);
  const id = `custom-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  await db.runAsync(
    'INSERT INTO flashcards (id, lesson_id, front, back, detail, example, is_custom, created_at, sort_order) VALUES (?, NULL, ?, ?, ?, ?, 1, ?, 0)',
    [id, c.front, c.back, c.detail ?? null, c.example ?? null, now],
  );
  return { id, lessonId: null, front: c.front, back: c.back, ...(c.detail ? { detail: c.detail } : {}), ...(c.example ? { example: c.example } : {}) };
}

export async function updateCustomCard(db: Db, id: string, input: CustomCardInput): Promise<void> {
  const c = validate(input);
  const r = await db.runAsync('UPDATE flashcards SET front = ?, back = ?, detail = ?, example = ? WHERE id = ? AND is_custom = 1', [
    c.front,
    c.back,
    c.detail ?? null,
    c.example ?? null,
    id,
  ]);
  if (r.changes === 0) throw new Error('Kişisel kart bulunamadı');
}

export async function deleteCustomCard(db: Db, id: string): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM flashcards WHERE id = ? AND is_custom = 1', [id]);
    await db.runAsync("DELETE FROM favorites WHERE item_type = 'flashcard' AND item_id = ?", [id]);
    await db.runAsync('DELETE FROM card_reviews WHERE card_id = ?', [id]);
  });
}

export async function getCustomCards(db: Db): Promise<Flashcard[]> {
  const rows = await db.getAllAsync<FlashcardRow>(`SELECT ${FLASHCARD_COLS} FROM flashcards f WHERE f.is_custom = 1 ORDER BY f.created_at DESC`, []);
  return rows.map(toFlashcard);
}

export async function getCustomCard(db: Db, id: string): Promise<Flashcard | null> {
  const r = await db.getFirstAsync<FlashcardRow>(`SELECT ${FLASHCARD_COLS} FROM flashcards f WHERE f.id = ? AND f.is_custom = 1`, [id]);
  return r ? toFlashcard(r) : null;
}

// ---------- Çalışma desteleri ----------
export type StudyDeck = { type: 'lesson'; id: string } | { type: 'due' } | { type: 'favorites' } | { type: 'custom' };

export function parseStudyDeck(value: string | undefined): StudyDeck | null {
  if (!value) return null;
  if (value === 'due' || value === 'favorites' || value === 'custom') return { type: value };
  const m = /^lesson:(.+)$/.exec(value);
  return m ? { type: 'lesson', id: m[1] } : null;
}

export function studyDeckKey(deck: StudyDeck): string {
  return deck.type === 'lesson' ? `lesson:${deck.id}` : deck.type;
}

export async function getStudyCards(db: Db, deck: StudyDeck, now: number = Date.now()): Promise<Flashcard[]> {
  switch (deck.type) {
    case 'lesson': {
      const rows = await db.getAllAsync<FlashcardRow>(`SELECT ${FLASHCARD_COLS} FROM flashcards f WHERE f.lesson_id = ? ORDER BY f.sort_order`, [deck.id]);
      return rows.map(toFlashcard);
    }
    case 'due':
      return getDueCards(db, now);
    case 'favorites':
      return getFavoriteCards(db);
    case 'custom':
      return getCustomCards(db);
  }
}
