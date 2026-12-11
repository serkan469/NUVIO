import type { Db, SqlValue } from '@/db/types';
import type { ContentBundle } from '@/types/content';
import { foldText } from './text';
import { getSetting, setSetting } from './settings';

const CHUNK = 150;

async function upsert(db: Db, table: string, columns: string[], rows: SqlValue[][]): Promise<void> {
  const updates = columns
    .filter((c) => c !== 'id')
    .map((c) => `${c} = excluded.${c}`)
    .join(', ');
  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK);
    const placeholders = chunk.map(() => `(${columns.map(() => '?').join(', ')})`).join(', ');
    await db.runAsync(
      `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${placeholders} ON CONFLICT(id) DO UPDATE SET ${updates}`,
      chunk.flat(),
    );
  }
}

/**
 * Uygulamayla gelen içerik paketini SQLite'a yükler. İçerik sürümü değişmediyse hiçbir şey yapmaz.
 * Güncellemede satırlar yerinde güncellenir (upsert); pakette artık olmayan yerleşik içerik silinir.
 * Kullanıcının kendi kartları (is_custom = 1) ve kullanıcı tabloları etkilenmez.
 * @returns içerik yüklendiyse true
 */
export async function seedContent(db: Db, bundle: ContentBundle): Promise<boolean> {
  const current = await getSetting(db, 'content_version');
  if (current === bundle.version) return false;
  const v = bundle.version;

  const textByLesson = new Map<string, string[]>();
  for (const f of bundle.flashcards) {
    if (!f.lessonId) continue;
    const list = textByLesson.get(f.lessonId) ?? [];
    list.push(f.front, f.back);
    textByLesson.set(f.lessonId, list);
  }

  await db.withTransactionAsync(async () => {
    await upsert(
      db,
      'categories',
      ['id', 'title', 'description', 'color', 'sort_order', 'archived', 'content_version'],
      bundle.categories.map((c) => [c.id, c.title, c.description, c.color, c.order, c.archived ? 1 : 0, v]),
    );
    await upsert(
      db,
      'topics',
      ['id', 'category_id', 'title', 'description', 'sort_order', 'content_version'],
      bundle.topics.map((t) => [t.id, t.categoryId, t.title, t.description, t.order, v]),
    );
    await upsert(
      db,
      'lessons',
      ['id', 'topic_id', 'title', 'summary', 'level', 'minutes', 'source', 'sections_json', 'examples_json', 'search_text', 'sort_order', 'content_status', 'origin', 'objective', 'source_ids_json', 'content_version'],
      bundle.lessons.map((l) => [
        l.id,
        l.topicId,
        l.title,
        l.summary,
        l.level,
        l.minutes,
        l.source,
        JSON.stringify(l.sections),
        JSON.stringify(l.examples),
        foldText([l.title, l.summary, ...l.sections.map((s) => `${s.heading} ${s.body}`), ...(textByLesson.get(l.id) ?? [])].join(' ')),
        l.order,
        l.contentStatus,
        l.origin,
        l.objective,
        JSON.stringify(l.sourceIds),
        v,
      ]),
    );
    await upsert(
      db,
      'flashcards',
      ['id', 'lesson_id', 'front', 'back', 'detail', 'phonetic', 'example', 'is_custom', 'sort_order', 'content_version'],
      bundle.flashcards.map((f, i) => [f.id, f.lessonId, f.front, f.back, f.detail ?? null, f.phonetic ?? null, f.example ?? null, 0, i, v]),
    );
    await upsert(
      db,
      'questions',
      ['id', 'lesson_id', 'prompt', 'choices_json', 'answer_index', 'explanation', 'sort_order', 'content_version'],
      bundle.questions.map((q, i) => [q.id, q.lessonId, q.prompt, JSON.stringify(q.choices), q.answerIndex, q.explanation, i, v]),
    );
    await upsert(
      db,
      'sources',
      ['id', 'type', 'title', 'authors', 'year', 'venue', 'doi', 'url', 'license', 'usage', 'check_status', 'content_version'],
      bundle.sources.map((s) => [s.id, s.type, s.title, s.authors, s.year ?? null, s.venue, s.doi ?? null, s.url ?? null, s.license, s.usage, s.check, v]),
    );
    await db.runAsync('DELETE FROM sources WHERE content_version <> ?', [v]);
    // Pakette artık bulunmayan yerleşik içerik (çocuktan ebeveyne doğru)
    await db.runAsync('DELETE FROM questions WHERE content_version <> ?', [v]);
    await db.runAsync('DELETE FROM flashcards WHERE is_custom = 0 AND content_version <> ?', [v]);
    await db.runAsync('DELETE FROM lessons WHERE content_version <> ?', [v]);
    await db.runAsync('DELETE FROM topics WHERE content_version <> ?', [v]);
    await db.runAsync('DELETE FROM categories WHERE content_version <> ?', [v]);
    await setSetting(db, 'content_version', v);
  });
  return true;
}
