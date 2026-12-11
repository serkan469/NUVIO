/**
 * Öğrenme takibi: ders ilerlemesi, geçmiş ve istatistikler.
 */
import type { Db } from '@/db/types';
import type { Topic } from '@/types/content';
import { getLessonSummaries, type LessonSummary } from './content';
import { getSettings } from './settings';
import { lastDays, localDay, weekdayShort } from './text';

export interface LessonProgress {
  lessonId: string;
  status: 'started' | 'completed';
  lastCardIndex: number;
  startedAt: number;
  lastOpenedAt: number;
  completedAt: number | null;
}

type ProgressRow = {
  lesson_id: string;
  status: 'started' | 'completed';
  last_card_index: number;
  started_at: number;
  last_opened_at: number;
  completed_at: number | null;
};

const toProgress = (r: ProgressRow): LessonProgress => ({
  lessonId: r.lesson_id,
  status: r.status,
  lastCardIndex: r.last_card_index,
  startedAt: r.started_at,
  lastOpenedAt: r.last_opened_at,
  completedAt: r.completed_at,
});

async function assertLesson(db: Db, lessonId: string): Promise<void> {
  const r = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM lessons WHERE id = ?', [lessonId]);
  if (!r?.n) throw new Error('Ders bulunamadı');
}

/** Ders açıldığında: ilerleme kaydı (ilk kez ise başlatılır) + geçmiş */
export async function openLesson(db: Db, lessonId: string, now: number = Date.now()): Promise<void> {
  await assertLesson(db, lessonId);
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO user_progress (lesson_id, status, started_at, last_opened_at) VALUES (?, 'started', ?, ?)
       ON CONFLICT(lesson_id) DO UPDATE SET last_opened_at = excluded.last_opened_at`,
      [lessonId, now, now],
    );
    await db.runAsync("INSERT INTO learning_history (event, item_id, day, created_at) VALUES ('lesson_open', ?, ?, ?)", [lessonId, localDay(now), now]);
  });
}

/** Kart çalışmasında kalınan yer ("devam et" için) */
export async function saveLessonPosition(db: Db, lessonId: string, cardIndex: number, now: number = Date.now()): Promise<void> {
  await db.runAsync(
    `INSERT INTO user_progress (lesson_id, status, last_card_index, started_at, last_opened_at) VALUES (?, 'started', ?, ?, ?)
     ON CONFLICT(lesson_id) DO UPDATE SET last_card_index = excluded.last_card_index, last_opened_at = excluded.last_opened_at`,
    [lessonId, Math.max(0, Math.floor(cardIndex)), now, now],
  );
}

/** @returns ders ilk kez tamamlandıysa true */
export async function completeLesson(db: Db, lessonId: string, now: number = Date.now()): Promise<boolean> {
  await assertLesson(db, lessonId);
  const before = await getLessonProgress(db, lessonId);
  if (before?.status === 'completed') return false;
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO user_progress (lesson_id, status, started_at, last_opened_at, completed_at) VALUES (?, 'completed', ?, ?, ?)
       ON CONFLICT(lesson_id) DO UPDATE SET status = 'completed', completed_at = excluded.completed_at, last_opened_at = excluded.last_opened_at`,
      [lessonId, now, now, now],
    );
    await db.runAsync("INSERT INTO learning_history (event, item_id, day, created_at) VALUES ('lesson_complete', ?, ?, ?)", [lessonId, localDay(now), now]);
  });
  return true;
}

export async function resetLessonProgress(db: Db, lessonId: string): Promise<void> {
  await db.runAsync('DELETE FROM user_progress WHERE lesson_id = ?', [lessonId]);
}

export async function getLessonProgress(db: Db, lessonId: string): Promise<LessonProgress | null> {
  const r = await db.getFirstAsync<ProgressRow>('SELECT * FROM user_progress WHERE lesson_id = ?', [lessonId]);
  return r ? toProgress(r) : null;
}

/** Devam et: en son açılan, tamamlanmamış ders */
export async function getContinueLesson(db: Db): Promise<(LessonSummary & { progress: LessonProgress }) | null> {
  const r = await db.getFirstAsync<ProgressRow>(
    "SELECT p.* FROM user_progress p JOIN lessons l ON l.id = p.lesson_id WHERE p.status = 'started' ORDER BY p.last_opened_at DESC LIMIT 1",
    [],
  );
  if (!r) return null;
  const [lesson] = await getLessonSummaries(db, [r.lesson_id]);
  return lesson ? { ...lesson, progress: toProgress(r) } : null;
}

/** Son görüntülenen dersler */
export async function getRecentLessons(db: Db, limit = 5): Promise<(LessonSummary & { lastOpenedAt: number })[]> {
  const rows = await db.getAllAsync<{ lesson_id: string; last_opened_at: number }>(
    'SELECT p.lesson_id, p.last_opened_at FROM user_progress p JOIN lessons l ON l.id = p.lesson_id ORDER BY p.last_opened_at DESC LIMIT ?',
    [limit],
  );
  const lessons = await getLessonSummaries(db, rows.map((r) => r.lesson_id));
  const at = new Map(rows.map((r) => [r.lesson_id, r.last_opened_at]));
  return lessons.map((l) => ({ ...l, lastOpenedAt: at.get(l.id) ?? 0 }));
}

export async function getCompletedLessons(db: Db, limit = 50): Promise<(LessonSummary & { completedAt: number })[]> {
  const rows = await db.getAllAsync<{ lesson_id: string; completed_at: number }>(
    "SELECT p.lesson_id, p.completed_at FROM user_progress p JOIN lessons l ON l.id = p.lesson_id WHERE p.status = 'completed' ORDER BY p.completed_at DESC LIMIT ?",
    [limit],
  );
  const lessons = await getLessonSummaries(db, rows.map((r) => r.lesson_id));
  const at = new Map(rows.map((r) => [r.lesson_id, r.completed_at]));
  return lessons.map((l) => ({ ...l, completedAt: at.get(l.id) ?? 0 }));
}

/** Tüm dersleri tamamlanmış alt konular */
export async function getCompletedTopics(db: Db): Promise<Topic[]> {
  const rows = await db.getAllAsync<{ id: string; category_id: string; title: string; description: string; sort_order: number }>(
    `SELECT t.* FROM topics t
     WHERE EXISTS (SELECT 1 FROM lessons l WHERE l.topic_id = t.id)
       AND NOT EXISTS (
         SELECT 1 FROM lessons l LEFT JOIN user_progress p ON p.lesson_id = l.id
         WHERE l.topic_id = t.id AND (p.status IS NULL OR p.status <> 'completed'))
     ORDER BY t.sort_order`,
    [],
  );
  return rows.map((r) => ({ id: r.id, categoryId: r.category_id, title: r.title, description: r.description, order: r.sort_order }));
}

export interface CategoryProgress {
  categoryId: string;
  title: string;
  color: string;
  total: number;
  completed: number;
}

export async function getCategoryProgress(db: Db): Promise<CategoryProgress[]> {
  const rows = await db.getAllAsync<{ id: string; title: string; color: string; total: number; completed: number }>(
    `SELECT c.id, c.title, c.color,
            COUNT(l.id) AS total,
            SUM(CASE WHEN p.status = 'completed' THEN 1 ELSE 0 END) AS completed
     FROM categories c
     JOIN topics t ON t.category_id = c.id
     JOIN lessons l ON l.topic_id = t.id
     LEFT JOIN user_progress p ON p.lesson_id = l.id
     GROUP BY c.id
     -- Arşivlenmiş kategori yalnızca kullanıcının orada ilerlemesi varsa gösterilir
     HAVING c.archived = 0 OR SUM(CASE WHEN p.lesson_id IS NOT NULL THEN 1 ELSE 0 END) > 0
     ORDER BY c.sort_order`,
    [],
  );
  return rows.map((r) => ({ categoryId: r.id, title: r.title, color: r.color, total: r.total, completed: r.completed ?? 0 }));
}

export interface DayActivity {
  day: string;
  label: string;
  count: number;
}

export interface Stats {
  lessonsCompleted: number;
  lessonsStarted: number;
  cardsLearned: number;
  cardsReviewedToday: number;
  dueCount: number;
  quizCount: number;
  questionsAnswered: number;
  /** 0–1, hiç test yoksa null */
  accuracy: number | null;
  dailyGoal: number;
  streak: number;
  /** Tamamlanan derslerin tahmini toplam süresi (dakika) */
  studyMinutes: number;
  week: DayActivity[];
  weekTotal: number;
}

export async function getStats(db: Db, now: number = Date.now()): Promise<Stats> {
  const today = localDay(now);
  const one = async (sql: string, params: (string | number)[] = []) => (await db.getFirstAsync<{ n: number | null }>(sql, params))?.n ?? 0;

  const [lessonsCompleted, lessonsStarted, cardsLearned, cardsReviewedToday, dueCount, quizCount, studyMinutes] = await Promise.all([
    one("SELECT COUNT(*) AS n FROM user_progress WHERE status = 'completed'"),
    one('SELECT COUNT(*) AS n FROM user_progress'),
    one("SELECT COUNT(*) AS n FROM card_reviews r JOIN flashcards f ON f.id = r.card_id WHERE r.last_result = 'known'"),
    one("SELECT COUNT(*) AS n FROM learning_history WHERE event = 'card_review' AND day = ?", [today]),
    one('SELECT COUNT(*) AS n FROM card_reviews r JOIN flashcards f ON f.id = r.card_id WHERE r.due_at <= ?', [now]),
    one('SELECT COUNT(*) AS n FROM quiz_results'),
    one("SELECT SUM(l.minutes) AS n FROM user_progress p JOIN lessons l ON l.id = p.lesson_id WHERE p.status = 'completed'"),
  ]);
  const quiz = await db.getFirstAsync<{ c: number | null; t: number | null }>('SELECT SUM(correct) AS c, SUM(total) AS t FROM quiz_results', []);
  const settings = await getSettings(db);

  const days = lastDays(7, now);
  const counts = await db.getAllAsync<{ day: string; n: number }>(
    `SELECT day, COUNT(*) AS n FROM learning_history WHERE day >= ? AND event <> 'lesson_open' GROUP BY day`,
    [days[0]],
  );
  const byDay = new Map(counts.map((c) => [c.day, c.n]));
  const week = days.map((day) => ({ day, label: weekdayShort(day), count: byDay.get(day) ?? 0 }));

  return {
    lessonsCompleted,
    lessonsStarted,
    cardsLearned,
    cardsReviewedToday,
    dueCount,
    quizCount,
    questionsAnswered: quiz?.t ?? 0,
    accuracy: quiz?.t ? (quiz.c ?? 0) / quiz.t : null,
    dailyGoal: settings.dailyGoal,
    streak: await getStreak(db, now),
    studyMinutes,
    week,
    weekTotal: week.reduce((s, d) => s + d.count, 0),
  };
}

/** Art arda çalışılan gün sayısı (bugün henüz çalışılmadıysa dünden geriye sayılır) */
export async function getStreak(db: Db, now: number = Date.now()): Promise<number> {
  const rows = await db.getAllAsync<{ day: string }>(
    "SELECT DISTINCT day FROM learning_history WHERE event <> 'lesson_open' ORDER BY day DESC LIMIT 400",
    [],
  );
  const active = new Set(rows.map((r) => r.day));
  const days = lastDays(400, now).reverse(); // bugünden geriye
  let i = active.has(days[0]) ? 0 : 1;
  let streak = 0;
  while (i < days.length && active.has(days[i])) {
    streak++;
    i++;
  }
  return streak;
}

export interface HistoryItem {
  id: number;
  event: 'lesson_open' | 'lesson_complete' | 'card_review' | 'quiz_finish';
  itemId: string;
  title: string;
  createdAt: number;
}

/** Öğrenme geçmişi (kart tekrarları gün bazında tek satıra indirgenmez; son N olay) */
export async function getHistory(db: Db, limit = 30): Promise<HistoryItem[]> {
  const rows = await db.getAllAsync<{ id: number; event: HistoryItem['event']; item_id: string; created_at: number; title: string | null }>(
    `SELECT h.id, h.event, h.item_id, h.created_at,
            COALESCE(l.title, f.front, CASE WHEN h.event = 'quiz_finish' THEN 'Test' END) AS title
     FROM learning_history h
     LEFT JOIN lessons l ON h.event IN ('lesson_open', 'lesson_complete') AND l.id = h.item_id
     LEFT JOIN flashcards f ON h.event = 'card_review' AND f.id = h.item_id
     ORDER BY h.created_at DESC, h.id DESC LIMIT ?`,
    [limit],
  );
  return rows.map((r) => ({ id: r.id, event: r.event, itemId: r.item_id, title: r.title ?? 'Silinmiş içerik', createdAt: r.created_at }));
}
