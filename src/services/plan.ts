/**
 * Günlük plan: açıklanabilir, kural tabanlı öneri motoru.
 *
 * Kurallar (sırayla):
 *  1. Tekrar zamanı gelmiş kart varsa plan bir tekrar bloğuyla başlar (sürenin en fazla ~%30'u).
 *  2. Yarım kalmış bir ders ilgi alanlarındaysa önce o gelir.
 *  3. Kalan süre ilgi alanları arasında sırayla (round-robin) paylaştırılır; sıra her gün değişir.
 *  4. Aynı alt konudan bir planda en fazla bir ders seçilir; son 2 günde açılan alt konular geride kalır.
 *  5. Kullanıcının "atla" dediği dersler 7 gün boyunca önerilmez.
 *  6. Dil dersleri, kullanıcının o dil için seçtiği CEFR seviyesine yakın zorluktan seçilir.
 *  7. Bir kategoride son testlerin doğruluk oranı %80 ve üstündeyse bir üst zorluk düzeyi öne alınır,
 *     %50'nin altındaysa başlangıç düzeyi öne alınır.
 *  8. Toplam süre hedef süreyi (en fazla 2 dk aşımla) geçmez.
 * Her öğe, neden önerildiğini kullanıcıya açıklayan bir `reason` taşır.
 */
import type { Db } from '@/db/types';
import type { Level } from '@/types/content';
import { getDueCount } from './cards';
import { ACTIVE_LESSON } from './content';
import { cefrToLevel, getPreferences, type LanguageLevel } from './preferences';
import { getSetting, setSetting } from './settings';
import { localDay } from './text';

const DAY = 86_400_000;
const SKIP_DAYS = 7;
const RECENT_DAYS = 2;
const LEVEL_ORDER: Level[] = ['beginner', 'intermediate', 'advanced'];

export interface PlanCandidate {
  id: string;
  title: string;
  categoryId: string;
  categoryTitle: string;
  topicId: string;
  minutes: number;
  level: Level;
  started: boolean;
}

export interface PlanInput {
  day: string;
  minutes: number;
  /** İlgi alanı kimlikleri; boşsa tüm aktif kategoriler */
  interests: string[];
  allCategoryIds: string[];
  dueCount: number;
  candidates: PlanCandidate[];
  recentTopicIds: string[];
  skippedIds: string[];
  languages: LanguageLevel[];
  /** Kategori bazında son testlerin doğruluk oranı (0–1) */
  accuracy: Record<string, number>;
}

export type PlanItem =
  | { kind: 'review'; minutes: number; count: number; reason: string }
  | { kind: 'lesson'; lessonId: string; title: string; categoryId: string; minutes: number; reason: string };

export interface DailyPlan {
  day: string;
  targetMinutes: number;
  totalMinutes: number;
  items: PlanItem[];
}

function dayHash(day: string): number {
  let h = 0;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** Kategori için tercih edilen zorluk sırası */
function levelPreference(c: PlanCandidate['categoryId'], input: PlanInput): Level[] {
  if (c === 'languages' && input.languages.length) {
    const target = cefrToLevel(input.languages[0].level);
    const i = LEVEL_ORDER.indexOf(target);
    return [target, ...LEVEL_ORDER.filter((_, j) => j !== i).sort((a, b) => Math.abs(LEVEL_ORDER.indexOf(a) - i) - Math.abs(LEVEL_ORDER.indexOf(b) - i))];
  }
  const acc = input.accuracy[c];
  if (acc !== undefined && acc >= 0.8) return ['intermediate', 'beginner', 'advanced'];
  return ['beginner', 'intermediate', 'advanced'];
}

/** Planı hesaplar (saf fonksiyon; veritabanına dokunmaz) */
export function buildPlan(input: PlanInput): DailyPlan {
  const items: PlanItem[] = [];
  const target = input.minutes;
  let remaining = target;
  const limit = () => remaining + 2;

  // 1) Tekrar bloğu
  if (input.dueCount > 0) {
    const m = Math.max(2, Math.min(Math.ceil(input.dueCount * 0.3), Math.round(target * 0.3)));
    items.push({ kind: 'review', minutes: m, count: input.dueCount, reason: `Tekrar zamanı gelen ${input.dueCount} kart` });
    remaining -= m;
  }

  const cats = (input.interests.length ? input.interests : input.allCategoryIds).filter((c) => input.allCategoryIds.includes(c));
  const skip = new Set(input.skippedIds);
  const recent = new Set(input.recentTopicIds);
  const usedTopics = new Set<string>();
  const pool = input.candidates.filter((c) => !skip.has(c.id) && cats.includes(c.categoryId));
  const take = (c: PlanCandidate, reason: string) => {
    items.push({ kind: 'lesson', lessonId: c.id, title: c.title, categoryId: c.categoryId, minutes: c.minutes, reason });
    remaining -= c.minutes;
    usedTopics.add(c.topicId);
    pool.splice(pool.indexOf(c), 1);
  };

  // 2) Yarım kalan ders
  const started = pool.find((c) => c.started && c.minutes <= limit());
  if (started) take(started, 'Yarım kalan dersin');

  // 3) İlgi alanları arasında sırayla
  const rot = cats.length ? dayHash(input.day) % cats.length : 0;
  const order = [...cats.slice(rot), ...cats.slice(0, rot)];
  let progressed = true;
  while (remaining >= 2 && progressed) {
    progressed = false;
    for (const cat of order) {
      if (remaining < 2) break;
      const prefs = levelPreference(cat, input);
      const options = pool
        .filter((c) => c.categoryId === cat && !usedTopics.has(c.topicId) && c.minutes <= limit())
        .sort(
          (a, b) =>
            Number(recent.has(a.topicId)) - Number(recent.has(b.topicId)) ||
            prefs.indexOf(a.level) - prefs.indexOf(b.level),
        );
      const pick = options[0];
      if (!pick) continue;
      const lang = cat === 'languages' && input.languages.length ? ` · ${input.languages[0].level} seviyene göre` : '';
      take(pick, input.interests.includes(cat) ? `İlgi alanın: ${pick.categoryTitle}${lang}` : `Çeşitlilik için: ${pick.categoryTitle}${lang}`);
      progressed = true;
    }
  }
  return { day: input.day, targetMinutes: target, totalMinutes: target - remaining, items };
}

// ---------- Veritabanı ----------

async function getSkips(db: Db, now: number): Promise<Record<string, number>> {
  try {
    const raw = JSON.parse((await getSetting(db, 'plan_skips')) ?? '{}') as Record<string, number>;
    return Object.fromEntries(Object.entries(raw).filter(([, t]) => now - t < SKIP_DAYS * DAY));
  } catch {
    return {};
  }
}

/** Plan girdisini veritabanından toplar */
export async function gatherPlanInput(db: Db, now: number = Date.now()): Promise<PlanInput> {
  const prefs = await getPreferences(db);
  const [cats, candidates, recent, accuracyRows, dueCount, skips] = await Promise.all([
    db.getAllAsync<{ id: string }>('SELECT id FROM categories WHERE archived = 0 ORDER BY sort_order', []),
    db.getAllAsync<{ id: string; title: string; category_id: string; category_title: string; topic_id: string; minutes: number; level: Level; started: number }>(
      `SELECT l.id, l.title, t.category_id, c.title AS category_title, l.topic_id, l.minutes, l.level,
              CASE WHEN p.status = 'started' THEN 1 ELSE 0 END AS started
       FROM lessons l JOIN topics t ON t.id = l.topic_id JOIN categories c ON c.id = t.category_id
       LEFT JOIN user_progress p ON p.lesson_id = l.id
       WHERE (p.status IS NULL OR p.status = 'started') AND ${ACTIVE_LESSON}
       ORDER BY started DESC, p.last_opened_at DESC, l.sort_order`,
      [],
    ),
    db.getAllAsync<{ topic_id: string }>(
      `SELECT DISTINCT l.topic_id FROM learning_history h JOIN lessons l ON l.id = h.item_id
       WHERE h.event IN ('lesson_open', 'lesson_complete') AND h.created_at >= ?`,
      [now - RECENT_DAYS * DAY],
    ),
    db.getAllAsync<{ category_id: string; correct: number; total: number }>(
      `SELECT t.category_id, SUM(a.is_correct) AS correct, COUNT(*) AS total
       FROM quiz_answers a JOIN questions q ON q.id = a.question_id JOIN lessons l ON l.id = q.lesson_id JOIN topics t ON t.id = l.topic_id
       GROUP BY t.category_id HAVING COUNT(*) >= 5`,
      [],
    ),
    getDueCount(db, now),
    getSkips(db, now),
  ]);
  return {
    day: localDay(now),
    minutes: prefs.dailyMinutes,
    interests: prefs.interests,
    allCategoryIds: cats.map((c) => c.id),
    dueCount,
    candidates: candidates.map((c) => ({
      id: c.id,
      title: c.title,
      categoryId: c.category_id,
      categoryTitle: c.category_title,
      topicId: c.topic_id,
      minutes: c.minutes,
      level: c.level,
      started: c.started === 1,
    })),
    recentTopicIds: recent.map((r) => r.topic_id),
    skippedIds: Object.keys(skips),
    languages: prefs.languages,
    accuracy: Object.fromEntries(accuracyRows.map((r) => [r.category_id, r.correct / r.total])),
  };
}

/**
 * Bugünün planı. Gün içinde aynı plan döner (ilk hesaplandığında saklanır), böylece
 * tamamlanan öğeler işaretlenebilir. Tercihler değişince ya da bir ders atlanınca yeniden hesaplanır.
 */
export async function getTodayPlan(db: Db, now: number = Date.now()): Promise<DailyPlan> {
  const day = localDay(now);
  const saved = await db.getFirstAsync<{ plan_json: string }>('SELECT plan_json FROM daily_plans WHERE day = ?', [day]);
  if (saved) {
    try {
      return JSON.parse(saved.plan_json) as DailyPlan;
    } catch {
      // bozuk kayıt: yeniden hesapla
    }
  }
  const plan = buildPlan(await gatherPlanInput(db, now));
  await db.runAsync(
    'INSERT INTO daily_plans (day, plan_json, created_at) VALUES (?, ?, ?) ON CONFLICT(day) DO UPDATE SET plan_json = excluded.plan_json, created_at = excluded.created_at',
    [day, JSON.stringify(plan), now],
  );
  // eski günlerin planları tutulmaz
  await db.runAsync('DELETE FROM daily_plans WHERE day <> ?', [day]);
  return plan;
}

/** Bir dersi plandan çıkarır (7 gün önerilmez) ve planı yeniden hesaplar */
export async function skipPlanLesson(db: Db, lessonId: string, now: number = Date.now()): Promise<DailyPlan> {
  const skips = await getSkips(db, now);
  skips[lessonId] = now;
  await setSetting(db, 'plan_skips', JSON.stringify(skips));
  await db.runAsync('DELETE FROM daily_plans', []);
  return getTodayPlan(db, now);
}

/** Plan öğelerinin bugün tamamlanıp tamamlanmadığı */
export async function getPlanProgress(db: Db, plan: DailyPlan, now: number = Date.now()): Promise<{ done: Set<string>; reviewDone: boolean }> {
  const ids = plan.items.filter((i) => i.kind === 'lesson').map((i) => (i.kind === 'lesson' ? i.lessonId : ''));
  const done = new Set<string>();
  if (ids.length) {
    const rows = await db.getAllAsync<{ lesson_id: string }>(
      `SELECT lesson_id FROM user_progress WHERE status = 'completed' AND lesson_id IN (${ids.map(() => '?').join(',')})`,
      ids,
    );
    for (const r of rows) done.add(r.lesson_id);
  }
  const hasReview = plan.items.some((i) => i.kind === 'review');
  return { done, reviewDone: hasReview && (await getDueCount(db, now)) === 0 };
}
