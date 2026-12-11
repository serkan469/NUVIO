/**
 * Öğrenme tercihleri: ilgi alanları, günlük süre, hedef diller ve dil başına seviye, tanıtım durumu.
 * Hepsi yalnızca cihazdaki SQLite veritabanında tutulur.
 */
import type { Db } from '@/db/types';
import { getSetting, setSetting } from './settings';

export const DAILY_MINUTE_OPTIONS = [5, 10, 15, 20] as const;
export type DailyMinutes = (typeof DAILY_MINUTE_OPTIONS)[number];
export const DEFAULT_DAILY_MINUTES: DailyMinutes = 10;

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

/**
 * Hedef diller. `available: false` olanlar için henüz içerik yok; kullanıcı seçebilir,
 * seviyesi kaydedilir ama içerik geldiğinde kullanılır (arayüz bunu açıkça belirtir).
 */
export const LANGUAGES = [
  { code: 'en', title: 'İngilizce', available: true },
  { code: 'de', title: 'Almanca', available: false },
  { code: 'fr', title: 'Fransızca', available: false },
  { code: 'es', title: 'İspanyolca', available: false },
] as const;
export type LanguageCode = (typeof LANGUAGES)[number]['code'];

export interface LanguageLevel {
  language: LanguageCode;
  level: CefrLevel;
}

export interface Preferences {
  onboardingDone: boolean;
  /** Seçilen ana kategori kimlikleri (boşsa tüm kategoriler) */
  interests: string[];
  dailyMinutes: DailyMinutes;
  languages: LanguageLevel[];
  /** Seri göstergesi isteğe bağlıdır */
  showStreak: boolean;
}

const isMinutes = (n: number): n is DailyMinutes => (DAILY_MINUTE_OPTIONS as readonly number[]).includes(n);
const isLevel = (s: string): s is CefrLevel => (CEFR_LEVELS as readonly string[]).includes(s);
const isLanguage = (s: string): s is LanguageCode => LANGUAGES.some((l) => l.code === s);

/** CEFR seviyesinin içerik zorluk düzeyine karşılığı */
export function cefrToLevel(level: CefrLevel): 'beginner' | 'intermediate' | 'advanced' {
  return level === 'A1' || level === 'A2' ? 'beginner' : level === 'B1' || level === 'B2' ? 'intermediate' : 'advanced';
}

export async function getPreferences(db: Db): Promise<Preferences> {
  const [done, minutes, streak, interests, languages] = await Promise.all([
    getSetting(db, 'onboarding_done'),
    getSetting(db, 'daily_minutes'),
    getSetting(db, 'show_streak'),
    db.getAllAsync<{ category_id: string }>(
      'SELECT i.category_id FROM user_interests i JOIN categories c ON c.id = i.category_id WHERE c.archived = 0 ORDER BY c.sort_order',
      [],
    ),
    db.getAllAsync<{ language: string; level: string }>('SELECT language, level FROM user_language_levels ORDER BY updated_at', []),
  ]);
  const m = Number(minutes);
  return {
    onboardingDone: done === '1',
    interests: interests.map((r) => r.category_id),
    dailyMinutes: isMinutes(m) ? m : DEFAULT_DAILY_MINUTES,
    languages: languages.filter((r) => isLanguage(r.language) && isLevel(r.level)).map((r) => ({ language: r.language as LanguageCode, level: r.level as CefrLevel })),
    showStreak: streak !== '0',
  };
}

/** İlgi alanlarını kaydeder. Yalnızca arşivlenmemiş kategoriler kabul edilir. */
export async function setInterests(db: Db, categoryIds: string[], now: number = Date.now()): Promise<void> {
  const unique = [...new Set(categoryIds)];
  if (unique.length) {
    const rows = await db.getAllAsync<{ id: string }>(
      `SELECT id FROM categories WHERE archived = 0 AND id IN (${unique.map(() => '?').join(',')})`,
      unique,
    );
    if (rows.length !== unique.length) throw new Error('Geçersiz kategori seçimi');
  }
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM user_interests', []);
    for (const id of unique) await db.runAsync('INSERT INTO user_interests (category_id, created_at) VALUES (?, ?)', [id, now]);
    await clearTodayPlan(db);
  });
}

export async function setDailyMinutes(db: Db, minutes: number): Promise<void> {
  if (!isMinutes(minutes)) throw new Error('Günlük süre 5, 10, 15 ya da 20 dakika olmalı');
  await setSetting(db, 'daily_minutes', String(minutes));
  await clearTodayPlan(db);
}

/** Bir dilin seviyesini kaydeder; level null ise dil hedeflerden çıkarılır. Diller birbirinden bağımsızdır. */
export async function setLanguageLevel(db: Db, language: string, level: string | null, now: number = Date.now()): Promise<void> {
  if (!isLanguage(language)) throw new Error('Desteklenmeyen dil');
  if (level === null) {
    await db.runAsync('DELETE FROM user_language_levels WHERE language = ?', [language]);
  } else {
    if (!isLevel(level)) throw new Error('Seviye A1–C2 arasında olmalı');
    await db.runAsync(
      `INSERT INTO user_language_levels (language, level, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(language) DO UPDATE SET level = excluded.level, updated_at = excluded.updated_at`,
      [language, level, now],
    );
  }
  await clearTodayPlan(db);
}

export async function setShowStreak(db: Db, show: boolean): Promise<void> {
  await setSetting(db, 'show_streak', show ? '1' : '0');
}

export async function completeOnboarding(db: Db): Promise<void> {
  await setSetting(db, 'onboarding_done', '1');
  await clearTodayPlan(db);
}

/** Tercih değişince bugünkü plan yeniden hesaplanır */
export async function clearTodayPlan(db: Db): Promise<void> {
  await db.runAsync('DELETE FROM daily_plans', []);
}
