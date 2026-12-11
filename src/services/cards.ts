/**
 * Kart çalışma servisi: SM-2 tabanlı aralıklı tekrar.
 *
 * Kullanıcı her kartı dört dereceden biriyle değerlendirir: Tekrar / Zor / İyi / Kolay.
 * Algoritma açık bir SM-2 uyarlamasıdır (Wozniak, 1990; Anki'nin kullandığı biçime yakın):
 *  - Tekrar  → kart hemen tekrar listesine girer, kolaylık katsayısı 0,20 düşer, aralık sıfırlanır.
 *  - Zor     → aralık 1,2 ile çarpılır (en az 1 gün), katsayı 0,15 düşer.
 *  - İyi     → ilk seferde 1 gün, sonra 3 gün, sonra aralık × katsayı.
 *  - Kolay   → ilk seferde 4 gün, sonra aralık × katsayı × 1,3; katsayı 0,15 artar.
 * Katsayı 1,3'ün altına inmez; aralık 365 günle sınırlıdır.
 * FSRS değerlendirildi; ek bağımlılık ve parametre eğitimi gerektirdiği için ilk sürümde SM-2 seçildi
 * (bkz. docs/NUVIO_RAPOR.md).
 */
import type { Db } from '@/db/types';
import type { Flashcard } from '@/types/content';
import { FLASHCARD_COLS, toFlashcard, type FlashcardRow } from './content';
import { getFavoriteCards } from './favorites';
import { localDay } from './text';

/** Eski kutu sistemine karşılık gelen aralıklar (sıralama ve geriye uyumluluk için) */
export const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30, 60];
const DAY = 86_400_000;
export const MIN_EASE = 1.3;
export const START_EASE = 2.5;
export const MAX_INTERVAL = 365;

export type Grade = 'again' | 'hard' | 'good' | 'easy';
export const GRADES: Grade[] = ['again', 'hard', 'good', 'easy'];
export const GRADE_LABEL: Record<Grade, string> = { again: 'Tekrar', hard: 'Zor', good: 'İyi', easy: 'Kolay' };
/** Eski iki düğmeli sürümden kalan sonuç türü: 'known' = İyi */
export type ReviewResult = 'known' | 'again';

export interface CardState {
  box: number;
  dueAt: number;
  reviews: number;
  lapses: number;
  lastResult: ReviewResult;
  ease: number;
  intervalDays: number;
  lastGrade: Grade;
}

type ReviewRow = {
  card_id: string;
  box: number;
  due_at: number;
  reviews: number;
  lapses: number;
  last_result: ReviewResult;
  ease: number;
  interval_days: number;
  last_grade: Grade | null;
};

const toState = (r: ReviewRow): CardState => ({
  box: r.box,
  dueAt: r.due_at,
  reviews: r.reviews,
  lapses: r.lapses,
  lastResult: r.last_result,
  ease: r.ease,
  intervalDays: r.interval_days,
  lastGrade: r.last_grade ?? (r.last_result === 'known' ? 'good' : 'again'),
});

const boxFor = (interval: number) => (interval <= 0 ? 0 : interval < 2 ? 1 : interval < 5 ? 2 : interval < 10 ? 3 : interval < 21 ? 4 : interval < 45 ? 5 : 6);
const round1 = (n: number) => Math.round(n * 10) / 10;

/** Bir sonraki durumu hesaplar (saf fonksiyon). 'known' eski API için 'good' sayılır. */
export function nextState(prev: CardState | null, input: Grade | ReviewResult, now: number): CardState {
  const grade: Grade = input === 'known' ? 'good' : input;
  const ease0 = prev?.ease ?? START_EASE;
  const prevInterval = prev?.intervalDays ?? 0;
  const reviews = (prev?.reviews ?? 0) + 1;
  let ease = ease0;
  let interval: number;
  switch (grade) {
    case 'again':
      ease = ease0 - 0.2;
      interval = 0;
      break;
    case 'hard':
      ease = ease0 - 0.15;
      interval = Math.max(1, prevInterval * 1.2);
      break;
    case 'good':
      interval = prevInterval <= 0 ? 1 : prevInterval < 3 ? 3 : prevInterval * ease0;
      break;
    case 'easy':
      ease = ease0 + 0.15;
      interval = prevInterval <= 0 ? 4 : prevInterval * ease0 * 1.3;
      break;
  }
  ease = Math.round(Math.max(MIN_EASE, ease) * 100) / 100;
  interval = Math.min(MAX_INTERVAL, round1(interval));
  // Daha önce öğrenilmiş (aralığı > 0) bir kart unutulduysa "lapse" sayılır
  const lapse = grade === 'again' && prevInterval > 0 ? 1 : 0;
  return {
    box: boxFor(interval),
    dueAt: grade === 'again' ? now : now + Math.round(interval * DAY),
    reviews,
    lapses: (prev?.lapses ?? 0) + lapse,
    lastResult: grade === 'again' ? 'again' : 'known',
    ease,
    intervalDays: interval,
    lastGrade: grade,
  };
}

/** Bir derecenin sonraki aralığını kullanıcıya göstermek için (ör. "3 gün") */
export function previewInterval(prev: CardState | null, grade: Grade, now: number = Date.now()): string {
  const n = nextState(prev, grade, now);
  if (grade === 'again') return 'şimdi';
  const d = n.intervalDays;
  if (d < 1) return '1 günden az';
  if (d < 30) return `${Math.round(d)} gün`;
  if (d < 365) return `${Math.round(d / 30)} ay`;
  return '1 yıl';
}

export async function getCardState(db: Db, cardId: string): Promise<CardState | null> {
  const r = await db.getFirstAsync<ReviewRow>('SELECT * FROM card_reviews WHERE card_id = ?', [cardId]);
  return r ? toState(r) : null;
}

export async function getCardStates(db: Db, ids: string[]): Promise<Map<string, CardState>> {
  const out = new Map<string, CardState>();
  if (!ids.length) return out;
  const rows = await db.getAllAsync<ReviewRow>(`SELECT * FROM card_reviews WHERE card_id IN (${ids.map(() => '?').join(',')})`, ids);
  for (const r of rows) out.set(r.card_id, toState(r));
  return out;
}

export async function reviewCard(db: Db, cardId: string, result: Grade | ReviewResult, now: number = Date.now()): Promise<CardState> {
  const card = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM flashcards WHERE id = ?', [cardId]);
  if (!card?.n) throw new Error('Kart bulunamadı');
  const next = nextState(await getCardState(db, cardId), result, now);
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO card_reviews (card_id, box, due_at, reviews, lapses, last_result, last_reviewed_at, ease, interval_days, last_grade)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(card_id) DO UPDATE SET box = excluded.box, due_at = excluded.due_at, reviews = excluded.reviews,
         lapses = excluded.lapses, last_result = excluded.last_result, last_reviewed_at = excluded.last_reviewed_at,
         ease = excluded.ease, interval_days = excluded.interval_days, last_grade = excluded.last_grade`,
      [cardId, next.box, next.dueAt, next.reviews, next.lapses, next.lastResult, now, next.ease, next.intervalDays, next.lastGrade],
    );
    await db.runAsync("INSERT INTO learning_history (event, item_id, day, created_at) VALUES ('card_review', ?, ?, ?)", [cardId, localDay(now), now]);
  });
  return next;
}

/** Tekrar edilecekler: zamanı gelmiş kartlar (önce "Tekrar" denenler) */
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
