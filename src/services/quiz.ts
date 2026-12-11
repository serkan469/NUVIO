/**
 * Test sistemi: ders / alt konu / kategori testleri ve yanlış yapılanların tekrarı.
 */
import type { Db } from '@/db/types';
import type { Question } from '@/types/content';
import { getQuestions, getQuestionsByIds, getRandomQuestions } from './content';
import { localDay, seededShuffle } from './text';

export type QuizScope =
  | { type: 'lesson'; id: string }
  | { type: 'topic'; id: string }
  | { type: 'category'; id: string }
  | { type: 'review' };

export const QUIZ_SIZE = 10;

export function parseQuizScope(value: string | undefined): QuizScope | null {
  if (!value) return null;
  if (value === 'review') return { type: 'review' };
  const m = /^(lesson|topic|category):(.+)$/.exec(value);
  return m ? { type: m[1] as 'lesson' | 'topic' | 'category', id: m[2] } : null;
}

export function quizScopeKey(scope: QuizScope): string {
  return scope.type === 'review' ? 'review' : `${scope.type}:${scope.id}`;
}

/** Daha önce yanlış cevaplanmış ve sonra doğru cevaplanmamış sorular */
export async function getMistakeQuestionIds(db: Db, limit = QUIZ_SIZE): Promise<string[]> {
  const rows = await db.getAllAsync<{ question_id: string }>(
    `SELECT a.question_id FROM quiz_answers a JOIN quiz_results r ON r.id = a.result_id
     JOIN questions q ON q.id = a.question_id
     GROUP BY a.question_id
     HAVING MAX(CASE WHEN a.is_correct = 0 THEN r.finished_at END) >
            COALESCE(MAX(CASE WHEN a.is_correct = 1 THEN r.finished_at END), 0)
     ORDER BY MAX(r.finished_at) DESC LIMIT ?`,
    [limit],
  );
  return rows.map((r) => r.question_id);
}

export async function buildQuiz(db: Db, scope: QuizScope, seed: number = Date.now()): Promise<Question[]> {
  switch (scope.type) {
    case 'lesson':
      return seededShuffle(await getQuestions(db, scope.id), seed).slice(0, QUIZ_SIZE);
    case 'topic':
      return getRandomQuestions(db, { topicId: scope.id }, QUIZ_SIZE);
    case 'category':
      return getRandomQuestions(db, { categoryId: scope.id }, QUIZ_SIZE);
    case 'review':
      return getQuestionsByIds(db, await getMistakeQuestionIds(db));
  }
}

export interface QuizAnswer {
  questionId: string;
  chosenIndex: number;
}

export interface SavedQuiz {
  id: number;
  correct: number;
  total: number;
}

/** Sonucu kaydeder. Doğruluk istemciye güvenilmeden veritabanındaki cevap anahtarıyla hesaplanır. */
export async function saveQuizResult(
  db: Db,
  scope: QuizScope,
  answers: QuizAnswer[],
  durationMs: number,
  now: number = Date.now(),
): Promise<SavedQuiz> {
  if (!answers.length) throw new Error('Kaydedilecek cevap yok');
  const questions = await getQuestionsByIds(db, answers.map((a) => a.questionId));
  const key = new Map(questions.map((q) => [q.id, q.answerIndex]));
  const graded = answers
    .filter((a) => key.has(a.questionId))
    .map((a) => ({ ...a, isCorrect: key.get(a.questionId) === a.chosenIndex }));
  if (!graded.length) throw new Error('Sorular bulunamadı');
  const correct = graded.filter((a) => a.isCorrect).length;
  const scopeId = scope.type === 'review' ? 'review' : scope.id;
  let id = 0;
  await db.withTransactionAsync(async () => {
    const res = await db.runAsync(
      'INSERT INTO quiz_results (scope_type, scope_id, correct, total, duration_ms, finished_at) VALUES (?, ?, ?, ?, ?, ?)',
      [scope.type, scopeId, correct, graded.length, Math.max(0, Math.round(durationMs)), now],
    );
    id = res.lastInsertRowId;
    for (const a of graded) {
      await db.runAsync('INSERT OR REPLACE INTO quiz_answers (result_id, question_id, chosen_index, is_correct) VALUES (?, ?, ?, ?)', [
        id,
        a.questionId,
        a.chosenIndex,
        a.isCorrect ? 1 : 0,
      ]);
    }
    await db.runAsync("INSERT INTO learning_history (event, item_id, day, created_at) VALUES ('quiz_finish', ?, ?, ?)", [String(id), localDay(now), now]);
  });
  return { id, correct, total: graded.length };
}

export interface QuizHistoryItem {
  id: number;
  scope: QuizScope;
  title: string;
  correct: number;
  total: number;
  durationMs: number;
  finishedAt: number;
}

async function queryQuizHistory(db: Db, where: string, params: (string | number)[]): Promise<QuizHistoryItem[]> {
  const rows = await db.getAllAsync<{
    id: number;
    scope_type: 'lesson' | 'topic' | 'category' | 'review';
    scope_id: string;
    correct: number;
    total: number;
    duration_ms: number;
    finished_at: number;
    title: string | null;
  }>(
    `SELECT r.*, CASE r.scope_type
        WHEN 'lesson' THEN (SELECT title FROM lessons WHERE id = r.scope_id)
        WHEN 'topic' THEN (SELECT title FROM topics WHERE id = r.scope_id)
        WHEN 'category' THEN (SELECT title FROM categories WHERE id = r.scope_id)
        ELSE 'Yanlışlarımı tekrar et' END AS title
     FROM quiz_results r ${where}`,
    params,
  );
  return rows.map((r) => ({
    id: r.id,
    scope: r.scope_type === 'review' ? { type: 'review' } : { type: r.scope_type, id: r.scope_id },
    title: r.title ?? 'Silinmiş içerik',
    correct: r.correct,
    total: r.total,
    durationMs: r.duration_ms,
    finishedAt: r.finished_at,
  }));
}

export function getQuizHistory(db: Db, limit = 20): Promise<QuizHistoryItem[]> {
  return queryQuizHistory(db, 'ORDER BY r.finished_at DESC, r.id DESC LIMIT ?', [limit]);
}

export interface QuizReviewItem {
  question: Question;
  chosenIndex: number;
  isCorrect: boolean;
}

/** Tamamlanmış bir testin soru soru dökümü (yanlışların açıklamaları için) */
export async function getQuizReview(db: Db, resultId: number): Promise<{ result: QuizHistoryItem; items: QuizReviewItem[] } | null> {
  const [result] = await queryQuizHistory(db, 'WHERE r.id = ?', [resultId]);
  if (!result) return null;
  const answers = await db.getAllAsync<{ question_id: string; chosen_index: number; is_correct: number }>(
    'SELECT question_id, chosen_index, is_correct FROM quiz_answers WHERE result_id = ? ORDER BY rowid',
    [resultId],
  );
  const questions = await getQuestionsByIds(db, answers.map((a) => a.question_id));
  const byId = new Map(questions.map((q) => [q.id, q]));
  const items = answers
    .filter((a) => byId.has(a.question_id))
    .map((a) => ({ question: byId.get(a.question_id) as Question, chosenIndex: a.chosen_index, isCorrect: a.is_correct === 1 }));
  return { result, items };
}
