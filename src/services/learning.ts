/**
 * Öğrenme yöntemleri motoru.
 *
 * Bir ders yalnızca kartlardan oluşmaz: her ders için yöntemleri karışık bir "öğrenme akışı" kurulur.
 * - Elle yazılmış etkinlikler (src/data/activities.json) öncelikli kullanılır.
 * - Etkinliği olmayan derslerde akış, dersin kendi kart ve sorularından türetilir
 *   (aktif hatırlama: kartı düşün-aç, eşleştirme, çoktan seçmeli soru).
 * - Akışın sonuna her zaman, dersin sorularından biriyle kısa bir hatırlama kontrolü eklenir.
 *
 * Etkinlik içerikleri uygulamayla gelen JSON'dan okunur (çevrimdışı çalışır, SQLite'a kopyalanmaz);
 * yalnızca kullanıcının sonuçları SQLite'taki activity_results tablosunda tutulur.
 */
import activitiesJson from '@/data/activities.json';
import methodsJson from '@/data/methods.json';
import type { Db } from '@/db/types';
import type { Flashcard, Question } from '@/types/content';
import type { Activity, ActivityOutcome, LearningMethod, MethodId } from '@/types/learning';
import { getFlashcards, getQuestions } from './content';
import { completeLesson } from './progress';
import { localDay, seededShuffle } from './text';

export const METHODS = methodsJson as LearningMethod[];
const ACTIVITIES = activitiesJson as unknown as Activity[];
const METHOD_BY_ID = new Map(METHODS.map((m) => [m.id, m]));
const ACTIVITIES_BY_LESSON = new Map<string, Activity[]>();
for (const a of ACTIVITIES) {
  const list = ACTIVITIES_BY_LESSON.get(a.lessonId) ?? [];
  list.push(a);
  ACTIVITIES_BY_LESSON.set(a.lessonId, list);
}

/** Akış en fazla bu kadar adımdan oluşur (kısa oturumlar) */
export const MAX_FLOW_STEPS = 6;

export function getMethods(): LearningMethod[] {
  return METHODS;
}

export function getMethod(id: string): LearningMethod | null {
  return METHOD_BY_ID.get(id as MethodId) ?? null;
}

/** Elle yazılmış etkinlikler (yoksa boş dizi) */
export function getLessonActivities(lessonId: string): Activity[] {
  return ACTIVITIES_BY_LESSON.get(lessonId) ?? [];
}

/** Elle yazılmış etkinliği olan derslerin kimlikleri */
export function getLessonsWithActivities(): string[] {
  return [...ACTIVITIES_BY_LESSON.keys()];
}

/** Bir yöntemi kullanan dersler (yöntem sayfasındaki "bu yöntemle çalış" listesi) */
export function getLessonIdsForMethod(method: MethodId): string[] {
  return [...new Set(ACTIVITIES.filter((a) => a.method === method).map((a) => a.lessonId))];
}

/** Dersin yöntemleri (akıştaki sıraya göre, tekrarsız) */
export function lessonMethods(lessonId: string): MethodId[] {
  const own = getLessonActivities(lessonId).map((a) => a.method);
  return [...new Set<MethodId>([...own, 'retrieval', 'spaced'])];
}

const short = (s: string, n: number) => s.length <= n;

function choiceFromQuestion(q: Question, lessonId: string, order: number): Activity {
  return {
    id: `${lessonId}-auto-q-${q.id}`,
    lessonId,
    order,
    method: 'retrieval',
    type: 'choice',
    questionId: q.id,
    prompt: q.prompt,
    options: q.choices,
    answerIndex: q.answerIndex,
    explain: q.explanation,
  };
}

function recallFromCard(c: Flashcard, lessonId: string, order: number): Activity {
  return {
    id: `${lessonId}-auto-r-${c.id}`,
    lessonId,
    order,
    method: 'retrieval',
    type: 'recall',
    prompt: `Cevabı açmadan önce düşün: “${c.front}”`,
    answer: c.back,
    ...(c.detail ? { explain: c.detail } : {}),
  };
}

function matchFromCards(cards: Flashcard[], lessonId: string, order: number): Activity | null {
  const seenFront = new Set<string>();
  const seenBack = new Set<string>();
  const pairs: [string, string][] = [];
  for (const c of cards) {
    if (!short(c.front, 40) || !short(c.back, 40)) continue;
    const f = c.front.toLocaleLowerCase('tr');
    const b = c.back.toLocaleLowerCase('tr');
    if (seenFront.has(f) || seenBack.has(b) || f === b) continue;
    seenFront.add(f);
    seenBack.add(b);
    pairs.push([c.front, c.back]);
    if (pairs.length === 4) break;
  }
  if (pairs.length < 3) return null;
  return { id: `${lessonId}-auto-m`, lessonId, order, method: 'retrieval', type: 'match', prompt: 'Her kavramı karşılığıyla eşleştir.', pairs };
}

/**
 * Dersin öğrenme akışı. Aynı gün aynı ders için aynı akış üretilir (tohum: ders + gün),
 * böylece yarıda bırakılan akış tekrar açıldığında değişmez.
 */
export async function buildFlow(db: Db, lessonId: string, now: number = Date.now()): Promise<Activity[]> {
  const seed = hash(`${lessonId}:${localDay(now)}`);
  const authored = getLessonActivities(lessonId);
  const [cards, questions] = await Promise.all([getFlashcards(db, lessonId), getQuestions(db, lessonId)]);
  const qs = seededShuffle(questions, seed);
  const steps: Activity[] = authored.slice(0, MAX_FLOW_STEPS - 1);

  if (!authored.length) {
    const shuffledCards = seededShuffle(cards, seed);
    if (shuffledCards[0]) steps.push(recallFromCard(shuffledCards[0], lessonId, steps.length + 1));
    const match = matchFromCards(shuffledCards.slice(1), lessonId, steps.length + 1);
    if (match) steps.push(match);
    if (qs[1]) steps.push(choiceFromQuestion(qs[1], lessonId, steps.length + 1));
  }
  // Son adım: dersin kendi sorusuyla hatırlama kontrolü
  if (qs[0] && steps.length < MAX_FLOW_STEPS) steps.push(choiceFromQuestion(qs[0], lessonId, steps.length + 1));
  return steps;
}

/** Cevabı olan etkinliklerin doğruluğu istemciye bırakılmaz; burada hesaplanır */
export function gradeActivity(activity: Activity, answer: unknown): ActivityOutcome {
  switch (activity.type) {
    case 'predict':
    case 'choice':
    case 'dialog':
      return answer === activity.answerIndex ? 'correct' : 'incorrect';
    case 'fill':
      return answer === activity.answer ? 'correct' : 'incorrect';
    case 'order':
      return Array.isArray(answer) && answer.length === activity.items.length && answer.every((x, i) => x === activity.items[i]) ? 'correct' : 'incorrect';
    case 'memory': {
      if (typeof answer !== 'string') return 'incorrect';
      const clean = (s: string) => s.toLocaleUpperCase('tr').replace(/[^\p{L}\p{N}]/gu, '');
      return clean(answer) === clean(activity.items.join('')) ? 'correct' : 'incorrect';
    }
    case 'attention':
      return answer === activity.count ? 'correct' : 'incorrect';
    case 'scenario': {
      if (typeof answer !== 'number') return 'incorrect';
      const opt = activity.options[answer];
      if (!opt) return 'incorrect';
      return opt.best === null ? 'done' : opt.best ? 'correct' : 'incorrect';
    }
    case 'match':
      // answer: hatasız tamamlandıysa true
      return answer === true ? 'correct' : 'incorrect';
    case 'recall':
      // Kullanıcının kendi değerlendirmesi: "bildim" / "bilemedim"
      return answer === true ? 'correct' : answer === false ? 'incorrect' : 'done';
    default:
      return 'done';
  }
}

/** Feynman adımı: açıklamada geçen anahtar kavramlar (yalnızca ipucu; doğruluk değerlendirmesi değildir) */
export function keywordCoverage(text: string, keywords: string[]): { found: string[]; missing: string[] } {
  const t = text.toLocaleLowerCase('tr');
  const found = keywords.filter((k) => t.includes(k.toLocaleLowerCase('tr')));
  return { found, missing: keywords.filter((k) => !found.includes(k)) };
}

export async function saveActivityResult(db: Db, activity: Activity, outcome: ActivityOutcome, now: number = Date.now()): Promise<void> {
  await db.runAsync('INSERT INTO activity_results (activity_id, lesson_id, method, outcome, created_at) VALUES (?, ?, ?, ?, ?)', [
    activity.id,
    activity.lessonId,
    activity.method,
    outcome,
    now,
  ]);
}

/** Akış bittiğinde ders tamamlanır; yöntem dağılımı özet ekranında gösterilir */
export async function finishFlow(db: Db, lessonId: string, now: number = Date.now()): Promise<{ firstTime: boolean }> {
  return { firstTime: await completeLesson(db, lessonId, now) };
}

export interface MethodStat {
  method: MethodId;
  total: number;
  correct: number;
  incorrect: number;
  lastAt: number | null;
}

export async function getMethodStats(db: Db): Promise<Map<MethodId, MethodStat>> {
  const rows = await db.getAllAsync<{ method: MethodId; total: number; correct: number; incorrect: number; last_at: number | null }>(
    `SELECT method, COUNT(*) AS total,
            SUM(CASE WHEN outcome = 'correct' THEN 1 ELSE 0 END) AS correct,
            SUM(CASE WHEN outcome = 'incorrect' THEN 1 ELSE 0 END) AS incorrect,
            MAX(created_at) AS last_at
     FROM activity_results GROUP BY method`,
    [],
  );
  const out = new Map<MethodId, MethodStat>();
  for (const r of rows) out.set(r.method, { method: r.method, total: r.total, correct: r.correct, incorrect: r.incorrect, lastAt: r.last_at });
  return out;
}

/** Bir dersin akışında son çözülen etkinliklerin sonucu (tamamlandı rozetleri için) */
export async function getLessonActivityOutcomes(db: Db, lessonId: string): Promise<Map<string, ActivityOutcome>> {
  const rows = await db.getAllAsync<{ activity_id: string; outcome: ActivityOutcome }>(
    `SELECT activity_id, outcome FROM activity_results a
     WHERE lesson_id = ? AND created_at = (SELECT MAX(created_at) FROM activity_results b WHERE b.activity_id = a.activity_id)`,
    [lessonId],
  );
  return new Map(rows.map((r) => [r.activity_id, r.outcome]));
}

/**
 * Günün öğrenme tekniği. Kullanıcıyı tek yönteme kilitlememek için en az denediği
 * (ya da en uzun süredir denemediği) yöntemler öne çıkar; aralarından gün tohumuyla seçilir.
 * Kartlar (aralıklı tekrar) zaten her gün planda olduğu için burada önerilmez.
 */
export function pickMethodOfTheDay(stats: Map<MethodId, MethodStat>, now: number = Date.now()): LearningMethod {
  const pool = METHODS.filter((m) => m.id !== 'spaced' && getLessonIdsForMethod(m.id).length > 0);
  const minUse = Math.min(...pool.map((m) => stats.get(m.id)?.total ?? 0));
  const leastUsed = pool.filter((m) => (stats.get(m.id)?.total ?? 0) <= minUse + 2);
  return seededShuffle(leastUsed, hash(localDay(now)))[0] ?? METHODS[0];
}

function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ (ch.codePointAt(0) ?? 0), 16777619);
  return h >>> 0;
}
