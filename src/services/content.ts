/**
 * İçerik okuma servisi. Ekranlar içerik verisine yalnızca buradan ulaşır.
 */
import type { Db, SqlValue } from '@/db/types';
import type { Category, ContentStatus, Flashcard, Lesson, Level, Question, Source, Topic } from '@/types/content';
import { foldText, localDay } from './text';

type CategoryRow = { id: string; title: string; description: string; color: string; sort_order: number; archived: number };
type TopicRow = { id: string; category_id: string; title: string; description: string; sort_order: number };
type LessonRow = {
  id: string;
  topic_id: string;
  title: string;
  summary: string;
  level: Level;
  minutes: number;
  source: string;
  sections_json: string;
  examples_json: string;
  sort_order: number;
  content_status: ContentStatus;
  origin: Lesson['origin'];
  objective: string;
  source_ids_json: string;
};
export type FlashcardRow = {
  id: string;
  lesson_id: string | null;
  front: string;
  back: string;
  detail: string | null;
  phonetic: string | null;
  example: string | null;
};
type QuestionRow = { id: string; lesson_id: string; prompt: string; choices_json: string; answer_index: number; explanation: string };

const toCategory = (r: CategoryRow): Category => ({
  id: r.id,
  title: r.title,
  description: r.description,
  color: r.color,
  order: r.sort_order,
  archived: r.archived === 1,
});
const toTopic = (r: TopicRow): Topic => ({ id: r.id, categoryId: r.category_id, title: r.title, description: r.description, order: r.sort_order });
const toLesson = (r: LessonRow): Lesson => ({
  id: r.id,
  topicId: r.topic_id,
  title: r.title,
  summary: r.summary,
  level: r.level,
  minutes: r.minutes,
  source: r.source,
  sections: JSON.parse(r.sections_json),
  examples: JSON.parse(r.examples_json),
  order: r.sort_order,
  contentStatus: r.content_status,
  origin: r.origin,
  objective: r.objective,
  sourceIds: JSON.parse(r.source_ids_json),
});
export const toFlashcard = (r: FlashcardRow): Flashcard => ({
  id: r.id,
  lessonId: r.lesson_id,
  front: r.front,
  back: r.back,
  ...(r.detail ? { detail: r.detail } : {}),
  ...(r.phonetic ? { phonetic: r.phonetic } : {}),
  ...(r.example ? { example: r.example } : {}),
});
const toQuestion = (r: QuestionRow): Question => ({
  id: r.id,
  lessonId: r.lesson_id,
  prompt: r.prompt,
  choices: JSON.parse(r.choices_json),
  answerIndex: r.answer_index,
  explanation: r.explanation,
});

const LESSON_COLS =
  'l.id, l.topic_id, l.title, l.summary, l.level, l.minutes, l.source, l.sections_json, l.examples_json, l.sort_order, l.content_status, l.origin, l.objective, l.source_ids_json';
/** Arşivlenmemiş kategorilere ait dersler (gezinme, öneri ve rastgele seçimler için) */
export const ACTIVE_LESSON = 'l.topic_id IN (SELECT t2.id FROM topics t2 JOIN categories c2 ON c2.id = t2.category_id WHERE c2.archived = 0)';
export const FLASHCARD_COLS = 'f.id, f.lesson_id, f.front, f.back, f.detail, f.phonetic, f.example';

export interface CategorySummary extends Category {
  topicCount: number;
  lessonCount: number;
}

/** Ana kategoriler; arşivlenmiş kategoriler yalnızca istenirse gelir */
export async function getCategories(db: Db, includeArchived = false): Promise<CategorySummary[]> {
  const rows = await db.getAllAsync<CategoryRow & { topic_count: number; lesson_count: number }>(
    `SELECT c.*, 
            (SELECT COUNT(*) FROM topics t WHERE t.category_id = c.id) AS topic_count,
            (SELECT COUNT(*) FROM lessons l JOIN topics t ON t.id = l.topic_id WHERE t.category_id = c.id) AS lesson_count
     FROM categories c ${includeArchived ? '' : 'WHERE c.archived = 0'} ORDER BY c.sort_order`,
    [],
  );
  return rows.map((r) => ({ ...toCategory(r), topicCount: r.topic_count, lessonCount: r.lesson_count }));
}

export async function getCategory(db: Db, id: string): Promise<Category | null> {
  const r = await db.getFirstAsync<CategoryRow>('SELECT * FROM categories WHERE id = ?', [id]);
  return r ? toCategory(r) : null;
}

export interface TopicSummary extends Topic {
  lessonCount: number;
  completedCount: number;
}

export async function getTopics(db: Db, categoryId?: string): Promise<TopicSummary[]> {
  const rows = await db.getAllAsync<TopicRow & { lesson_count: number; completed_count: number }>(
    `SELECT t.*,
            (SELECT COUNT(*) FROM lessons l WHERE l.topic_id = t.id) AS lesson_count,
            (SELECT COUNT(*) FROM lessons l JOIN user_progress p ON p.lesson_id = l.id
               WHERE l.topic_id = t.id AND p.status = 'completed') AS completed_count
     FROM topics t ${categoryId ? 'WHERE t.category_id = ?' : 'WHERE t.category_id IN (SELECT id FROM categories WHERE archived = 0)'} ORDER BY t.sort_order`,
    categoryId ? [categoryId] : [],
  );
  return rows.map((r) => ({ ...toTopic(r), lessonCount: r.lesson_count, completedCount: r.completed_count }));
}

export async function getTopic(db: Db, id: string): Promise<Topic | null> {
  const r = await db.getFirstAsync<TopicRow>('SELECT * FROM topics WHERE id = ?', [id]);
  return r ? toTopic(r) : null;
}

export interface LessonSummary extends Lesson {
  cardCount: number;
  questionCount: number;
  status: 'new' | 'started' | 'completed';
}

type LessonSummaryRow = LessonRow & { card_count: number; question_count: number; status: 'started' | 'completed' | null };
const SUMMARY_SELECT = `SELECT ${LESSON_COLS},
    (SELECT COUNT(*) FROM flashcards f WHERE f.lesson_id = l.id) AS card_count,
    (SELECT COUNT(*) FROM questions q WHERE q.lesson_id = l.id) AS question_count,
    p.status AS status
  FROM lessons l LEFT JOIN user_progress p ON p.lesson_id = l.id`;
const toSummary = (r: LessonSummaryRow): LessonSummary => ({
  ...toLesson(r),
  cardCount: r.card_count,
  questionCount: r.question_count,
  status: r.status ?? 'new',
});

export interface LessonFilter {
  topicId?: string;
  categoryId?: string;
  level?: Level;
  query?: string;
  limit?: number;
}

/** Ders listesi: alt konu, kategori, seviye ve arama metniyle filtrelenebilir */
export async function getLessons(db: Db, filter: LessonFilter = {}): Promise<LessonSummary[]> {
  const where: string[] = [];
  const params: SqlValue[] = [];
  if (filter.topicId) {
    where.push('l.topic_id = ?');
    params.push(filter.topicId);
  }
  if (filter.categoryId) {
    where.push('l.topic_id IN (SELECT id FROM topics WHERE category_id = ?)');
    params.push(filter.categoryId);
  }
  // Belirli bir konu/kategori istenmediyse arşivlenmiş kategorinin dersleri listelenmez
  if (!filter.topicId && !filter.categoryId) where.push(ACTIVE_LESSON);
  if (filter.level) {
    where.push('l.level = ?');
    params.push(filter.level);
  }
  const q = filter.query ? foldText(filter.query) : '';
  if (q) {
    // Her kelime ayrı ayrı aranır: "ag protokol" → iki kelimenin de geçtiği dersler
    for (const word of q.split(' ')) {
      where.push("l.search_text LIKE ? ESCAPE '\\'");
      params.push(`%${word.replace(/[\\%_]/g, (m) => `\\${m}`)}%`);
    }
  }
  const sql = `${SUMMARY_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY ${q ? "CASE WHEN l.title LIKE ? THEN 0 ELSE 1 END, " : ''}l.sort_order
    ${filter.limit ? `LIMIT ${Math.max(1, Math.floor(filter.limit))}` : ''}`;
  if (q) params.push(`%${filter.query?.trim()}%`);
  const rows = await db.getAllAsync<LessonSummaryRow>(sql, params);
  return rows.map(toSummary);
}

export async function getLesson(db: Db, id: string): Promise<Lesson | null> {
  const r = await db.getFirstAsync<LessonRow>(`SELECT ${LESSON_COLS} FROM lessons l WHERE l.id = ?`, [id]);
  return r ? toLesson(r) : null;
}

export async function getLessonSummaries(db: Db, ids: string[]): Promise<LessonSummary[]> {
  if (!ids.length) return [];
  const rows = await db.getAllAsync<LessonSummaryRow>(`${SUMMARY_SELECT} WHERE l.id IN (${ids.map(() => '?').join(',')})`, ids);
  const byId = new Map(rows.map((r) => [r.id, toSummary(r)]));
  return ids.map((id) => byId.get(id)).filter((x): x is LessonSummary => Boolean(x));
}

/** Dersin kategori ve alt konu bilgisi (gezinti başlıkları için) */
export async function getLessonContext(db: Db, lessonId: string): Promise<{ topic: Topic; category: Category } | null> {
  const r = await db.getFirstAsync<TopicRow & { c_id: string; c_title: string; c_description: string; c_color: string; c_order: number }>(
    `SELECT t.*, c.id AS c_id, c.title AS c_title, c.description AS c_description, c.color AS c_color, c.sort_order AS c_order
     FROM lessons l JOIN topics t ON t.id = l.topic_id JOIN categories c ON c.id = t.category_id WHERE l.id = ?`,
    [lessonId],
  );
  if (!r) return null;
  return {
    topic: toTopic(r),
    category: { id: r.c_id, title: r.c_title, description: r.c_description, color: r.c_color, order: r.c_order },
  };
}

export async function getFlashcards(db: Db, lessonId: string): Promise<Flashcard[]> {
  const rows = await db.getAllAsync<FlashcardRow>(`SELECT ${FLASHCARD_COLS} FROM flashcards f WHERE f.lesson_id = ? ORDER BY f.sort_order`, [lessonId]);
  return rows.map(toFlashcard);
}

export async function getQuestions(db: Db, lessonId: string): Promise<Question[]> {
  const rows = await db.getAllAsync<QuestionRow>('SELECT * FROM questions WHERE lesson_id = ? ORDER BY sort_order', [lessonId]);
  return rows.map(toQuestion);
}

/** Kategori / alt konu testi için rastgele soru seçimi */
export async function getRandomQuestions(db: Db, scope: { categoryId?: string; topicId?: string }, count: number): Promise<Question[]> {
  const where = scope.topicId
    ? 'WHERE q.lesson_id IN (SELECT id FROM lessons WHERE topic_id = ?)'
    : scope.categoryId
      ? 'WHERE q.lesson_id IN (SELECT l.id FROM lessons l JOIN topics t ON t.id = l.topic_id WHERE t.category_id = ?)'
      : `WHERE q.lesson_id IN (SELECT l.id FROM lessons l WHERE ${ACTIVE_LESSON})`;
  const params = scope.topicId ? [scope.topicId] : scope.categoryId ? [scope.categoryId] : [];
  const rows = await db.getAllAsync<QuestionRow>(`SELECT q.* FROM questions q ${where} ORDER BY RANDOM() LIMIT ?`, [...params, count]);
  return rows.map(toQuestion);
}

export async function getQuestionsByIds(db: Db, ids: string[]): Promise<Question[]> {
  if (!ids.length) return [];
  const rows = await db.getAllAsync<QuestionRow>(`SELECT * FROM questions WHERE id IN (${ids.map(() => '?').join(',')})`, ids);
  const byId = new Map(rows.map((r) => [r.id, toQuestion(r)]));
  return ids.map((id) => byId.get(id)).filter((x): x is Question => Boolean(x));
}

/**
 * Günün içeriği: elle yazılmış dersler arasından tarihe göre seçilir.
 * Aynı gün içinde her açılışta aynı ders gelir.
 */
export async function getLessonOfTheDay(db: Db, now: number = Date.now()): Promise<LessonSummary | null> {
  const rows = await db.getAllAsync<{ id: string }>(`SELECT l.id FROM lessons l WHERE l.source = 'original' AND ${ACTIVE_LESSON} ORDER BY l.sort_order`, []);
  if (!rows.length) return null;
  const day = localDay(now);
  let h = 0;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const [lesson] = await getLessonSummaries(db, [rows[h % rows.length].id]);
  return lesson ?? null;
}

/** Öneriler: başlanmamış, başlangıç seviyesindeki dersler; kullanıcının en çok çalıştığı kategoriden öncelikli */
export async function getRecommendations(db: Db, limit = 3): Promise<LessonSummary[]> {
  const fav = await db.getFirstAsync<{ category_id: string }>(
    `SELECT t.category_id FROM user_progress p JOIN lessons l ON l.id = p.lesson_id JOIN topics t ON t.id = l.topic_id
     JOIN categories c ON c.id = t.category_id WHERE c.archived = 0
     GROUP BY t.category_id ORDER BY COUNT(*) DESC LIMIT 1`,
    [],
  );
  const rows = await db.getAllAsync<LessonSummaryRow>(
    `${SUMMARY_SELECT}
     JOIN topics t ON t.id = l.topic_id
     WHERE p.lesson_id IS NULL AND ${ACTIVE_LESSON}
     ORDER BY CASE WHEN t.category_id = ? THEN 0 ELSE 1 END,
              CASE l.level WHEN 'beginner' THEN 0 WHEN 'intermediate' THEN 1 ELSE 2 END,
              CASE WHEN l.source = 'original' THEN 0 ELSE 1 END,
              l.sort_order
     LIMIT ?`,
    [fav?.category_id ?? '', limit],
  );
  return rows.map(toSummary);
}

export async function getTopicSearch(db: Db, query: string): Promise<Topic[]> {
  const q = foldText(query);
  if (!q) return [];
  const rows = await db.getAllAsync<TopicRow>(
    'SELECT t.* FROM topics t JOIN categories c ON c.id = t.category_id WHERE c.archived = 0 ORDER BY t.sort_order',
    [],
  );
  return rows.filter((r) => foldText(`${r.title} ${r.description}`).includes(q)).map(toTopic);
}

type SourceRow = {
  id: string;
  type: string;
  title: string;
  authors: string;
  year: number | null;
  venue: string;
  doi: string | null;
  url: string | null;
  license: string;
  usage: Source['usage'];
  check_status: string;
};

/** Dersin kaynakları (kaynak kataloğu sırasıyla değil, dersteki sırayla) */
export async function getSources(db: Db, ids: string[]): Promise<Source[]> {
  if (!ids.length) return [];
  const rows = await db.getAllAsync<SourceRow>(`SELECT * FROM sources WHERE id IN (${ids.map(() => '?').join(',')})`, ids);
  const byId = new Map(
    rows.map((r) => [
      r.id,
      {
        id: r.id,
        type: r.type,
        title: r.title,
        authors: r.authors,
        year: r.year,
        venue: r.venue,
        ...(r.doi ? { doi: r.doi } : {}),
        ...(r.url ? { url: r.url } : {}),
        license: r.license,
        usage: r.usage,
        check: r.check_status,
      } satisfies Source,
    ]),
  );
  return ids.map((id) => byId.get(id)).filter((x): x is Source => Boolean(x));
}

/** Kaynağın açılabilir bağlantısı (DOI varsa doi.org) */
export function sourceLink(s: Source): string | null {
  if (s.doi) return `https://doi.org/${s.doi}`;
  return s.url ?? null;
}
