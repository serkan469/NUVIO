/**
 * Servis katmanı testleri — gerçek SQLite (node:sqlite) ve gerçek içerik paketiyle.
 * Çalıştırma: npm test
 */
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { migrate } from '../src/db/migrate';
import { MIGRATIONS } from '../src/db/schema';
import { createCustomCard, deleteCustomCard, getCustomCards, getDueCards, getDueCount, getStudyCards, INTERVAL_DAYS, nextState, parseStudyDeck, reviewCard } from '../src/services/cards';
import { getCategories, getFlashcards, getLesson, getLessonContext, getLessonOfTheDay, getLessons, getQuestions, getRecommendations, getTopics } from '../src/services/content';
import { exportUserData, getUserDataSummary, resetUserData } from '../src/services/data';
import { addFavorite, getFavoriteCards, getFavoriteLessons, isFavorite, removeFavorite, toggleFavorite } from '../src/services/favorites';
import { completeLesson, getCompletedTopics, getContinueLesson, getHistory, getLessonProgress, getRecentLessons, getStats, getStreak, openLesson, saveLessonPosition } from '../src/services/progress';
import { buildQuiz, getMistakeQuestionIds, getQuizHistory, getQuizReview, parseQuizScope, saveQuizResult } from '../src/services/quiz';
import { seedContent } from '../src/services/seed';
import { getSettings, updateSettings } from '../src/services/settings';
import { foldText, lastDays, localDay } from '../src/services/text';
import type { ContentBundle } from '../src/types/content';
import { loadBundle } from './helpers/bundle';
import { NodeDb, tempDbPath } from './helpers/nodeDb';

const bundle = loadBundle();
const DAY = 86_400_000;
const T0 = new Date(2026, 11, 1, 10, 0, 0).getTime(); // sabit "şimdi": 1 Aralık 2026 10:00 (yerel)

async function freshDb(): Promise<{ db: NodeDb; cleanup: () => void; path: string }> {
  const tmp = tempDbPath();
  const db = new NodeDb(tmp.path);
  await migrate(db);
  await seedContent(db, bundle);
  return { db, path: tmp.path, cleanup: () => (db.close(), tmp.cleanup()) };
}

describe('şema ve göçler', () => {
  test('boş veritabanı son sürüme yükseltilir ve tablolar oluşur', async () => {
    const tmp = tempDbPath();
    const db = new NodeDb(tmp.path);
    const v = await migrate(db);
    assert.equal(v, MIGRATIONS.length);
    const tables = (await db.getAllAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'", [])).map((r) => r.name);
    for (const t of ['categories', 'topics', 'lessons', 'questions', 'flashcards', 'favorites', 'user_progress', 'quiz_results', 'quiz_answers', 'user_settings', 'learning_history', 'card_reviews']) {
      assert.ok(tables.includes(t), `${t} tablosu yok`);
    }
    for (const old of ['settings', 'lesson_progress', 'history']) assert.ok(!tables.includes(old), `${old} kaldırılmalıydı`);
    // ikinci çalıştırma hiçbir şey yapmaz
    assert.equal(await migrate(db), MIGRATIONS.length);
    db.close();
    tmp.cleanup();
  });

  test('1. sürüm verisi 2. sürüme kayıpsız taşınır', async () => {
    const tmp = tempDbPath();
    const db = new NodeDb(tmp.path);
    db.raw.exec(MIGRATIONS[0]);
    db.raw.exec('PRAGMA user_version = 1');
    const t = T0;
    db.raw.exec(`
      INSERT INTO settings VALUES ('theme', 'dark');
      INSERT INTO lesson_progress VALUES ('hist-1', 1, ${t}), ('geo-1', 0, ${t + 1000});
      INSERT INTO favorites VALUES ('hist-1', 'lesson', ${t}), ('w-x', 'card', ${t});
      INSERT INTO quiz_results (lesson_id, correct, total, finished_at) VALUES ('hist-1', 2, 3, ${t});
      INSERT INTO history (lesson_id, opened_at) VALUES ('hist-1', ${t});
    `);
    await migrate(db);
    assert.equal((await getSettings(db)).theme, 'dark');
    const p = await db.getAllAsync<{ lesson_id: string; status: string; completed_at: number | null }>('SELECT lesson_id, status, completed_at FROM user_progress ORDER BY lesson_id', []);
    assert.deepEqual(p, [
      { lesson_id: 'geo-1', status: 'started', completed_at: null },
      { lesson_id: 'hist-1', status: 'completed', completed_at: t },
    ]);
    const fav = await db.getAllAsync<{ item_type: string; item_id: string }>('SELECT item_type, item_id FROM favorites ORDER BY item_id', []);
    assert.deepEqual(fav, [
      { item_type: 'lesson', item_id: 'hist-1' },
      { item_type: 'flashcard', item_id: 'w-x' },
    ]);
    const q = await db.getFirstAsync<{ scope_type: string; scope_id: string; correct: number }>('SELECT scope_type, scope_id, correct FROM quiz_results', []);
    assert.deepEqual(q, { scope_type: 'lesson', scope_id: 'hist-1', correct: 2 });
    const h = await db.getFirstAsync<{ event: string; day: string }>('SELECT event, day FROM learning_history', []);
    assert.deepEqual(h, { event: 'lesson_open', day: localDay(t) });
    db.close();
    tmp.cleanup();
  });
});

describe('içerik yükleme (seed)', () => {
  let ctx: Awaited<ReturnType<typeof freshDb>>;
  before(async () => (ctx = await freshDb()));
  after(() => ctx.cleanup());

  test('paketteki tüm kayıtlar veritabanına yüklenir', async () => {
    const count = async (t: string) => (await ctx.db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t}`, []))?.n;
    assert.equal(await count('categories'), bundle.categories.length);
    assert.equal(await count('topics'), bundle.topics.length);
    assert.equal(await count('lessons'), bundle.lessons.length);
    assert.equal(await count('flashcards'), bundle.flashcards.length);
    assert.equal(await count('questions'), bundle.questions.length);
    const fk = await ctx.db.getAllAsync('PRAGMA foreign_key_check', []);
    assert.equal(fk.length, 0, 'yabancı anahtar ihlali olmamalı');
  });

  test('aynı sürüm tekrar yüklenmez', async () => {
    assert.equal(await seedContent(ctx.db, bundle), false);
  });

  test('içerik güncellemesi kullanıcı verisini silmez, kaldırılan içeriği temizler', async () => {
    const lessonToRemove = bundle.lessons.find((l) => l.source.startsWith('deck:'))!;
    await addFavorite(ctx.db, 'lesson', 'hist-1', T0);
    await openLesson(ctx.db, 'hist-1', T0);
    const custom = await createCustomCard(ctx.db, { front: 'serendipity', back: 'mutlu tesadüf' }, T0);
    const next: ContentBundle = {
      ...bundle,
      version: 'test-next',
      lessons: bundle.lessons.filter((l) => l.id !== lessonToRemove.id),
      flashcards: bundle.flashcards.filter((f) => f.lessonId !== lessonToRemove.id),
      questions: bundle.questions.filter((q) => q.lessonId !== lessonToRemove.id),
    };
    assert.equal(await seedContent(ctx.db, next), true);
    assert.equal(await getLesson(ctx.db, lessonToRemove.id), null);
    assert.equal((await getFlashcards(ctx.db, lessonToRemove.id)).length, 0);
    assert.ok(await isFavorite(ctx.db, 'lesson', 'hist-1'));
    assert.equal((await getLessonProgress(ctx.db, 'hist-1'))?.status, 'started');
    assert.deepEqual((await getCustomCards(ctx.db)).map((c) => c.id), [custom.id]);
    // geri dön
    assert.equal(await seedContent(ctx.db, bundle), true);
    assert.ok(await getLesson(ctx.db, lessonToRemove.id));
  });
});

describe('içerik servisi', () => {
  let ctx: Awaited<ReturnType<typeof freshDb>>;
  before(async () => (ctx = await freshDb()));
  after(() => ctx.cleanup());

  test('4 ana kategori ve istenen örnek alt kategoriler veriden gelir', async () => {
    const cats = await getCategories(ctx.db);
    assert.deepEqual(cats.map((c) => c.title), ['Yabancı Diller', 'Teknoloji', 'Genel Kültür', 'Kişisel Gelişim']);
    const expected: Record<string, string[]> = {
      languages: ['İngilizce', 'Kelime bilgisi', 'Gramer', 'Günlük konuşmalar', 'Telaffuz'],
      technology: ['Yapay zekâ', 'Yazılım', 'Bilgisayar', 'İnternet', 'Siber güvenlik'],
      culture: ['Tarih', 'Coğrafya', 'Bilim', 'Sanat', 'Önemli olaylar'],
      growth: ['Zaman yönetimi', 'İletişim', 'Alışkanlıklar', 'Verimlilik', 'Psikoloji'],
    };
    for (const [cat, titles] of Object.entries(expected)) {
      const topics = (await getTopics(ctx.db, cat)).map((t) => t.title);
      for (const t of titles) assert.ok(topics.includes(t), `${cat} içinde "${t}" yok`);
    }
    for (const c of cats) assert.ok(c.lessonCount > 0);
  });

  test('seviye filtresi ve alt konu filtresi', async () => {
    const adv = await getLessons(ctx.db, { categoryId: 'languages', level: 'advanced' });
    assert.ok(adv.length > 0);
    assert.ok(adv.every((l) => l.level === 'advanced'));
    const grammar = await getLessons(ctx.db, { topicId: 'lang-grammar' });
    assert.ok(grammar.every((l) => l.topicId === 'lang-grammar'));
    assert.ok(grammar.some((l) => l.id === 'en-grammar-4'));
  });

  test('arama Türkçe harf ve aksan farkını gözetmez', async () => {
    const a = await getLessons(ctx.db, { query: 'guvenlik' });
    const b = await getLessons(ctx.db, { query: 'GÜVENLİK' });
    assert.ok(a.length > 0);
    assert.deepEqual(a.map((l) => l.id), b.map((l) => l.id));
    const term = await getLessons(ctx.db, { query: 'phishing' });
    assert.ok(term.some((l) => l.id === 'sec-2'));
    assert.equal((await getLessons(ctx.db, { query: 'zzzxxyy-yok' })).length, 0);
    // SQL joker karakterleri metin olarak aranır
    assert.equal((await getLessons(ctx.db, { query: '%%%' })).length, 0);
  });

  test('ders detayı, bağlamı, kartları ve soruları', async () => {
    const lesson = await getLesson(ctx.db, 'ai-2');
    assert.equal(lesson?.level, 'intermediate');
    assert.ok((lesson?.sections.length ?? 0) >= 3);
    const ctxInfo = await getLessonContext(ctx.db, 'ai-2');
    assert.equal(ctxInfo?.topic.id, 'tech-ai');
    assert.equal(ctxInfo?.category.id, 'technology');
    assert.ok((await getFlashcards(ctx.db, 'ai-2')).length >= 3);
    const qs = await getQuestions(ctx.db, 'ai-2');
    assert.ok(qs.every((q) => q.answerIndex >= 0 && q.answerIndex < q.choices.length));
    assert.equal(await getLesson(ctx.db, 'yok-boyle-ders'), null);
  });

  test('günün içeriği gün boyunca sabittir, öneriler başlanmamış derslerdir', async () => {
    const a = await getLessonOfTheDay(ctx.db, T0);
    const b = await getLessonOfTheDay(ctx.db, T0 + 3 * 3600_000);
    assert.equal(a?.id, b?.id);
    assert.equal(a?.source, 'original');
    await openLesson(ctx.db, 'hist-1', T0);
    const rec = await getRecommendations(ctx.db, 5);
    assert.equal(rec.length, 5);
    assert.ok(rec.every((l) => l.status === 'new'));
  });
});

describe('favoriler', () => {
  let ctx: Awaited<ReturnType<typeof freshDb>>;
  before(async () => (ctx = await freshDb()));
  after(() => ctx.cleanup());

  test('ders ekleme / çıkarma', async () => {
    await addFavorite(ctx.db, 'lesson', 'geo-1', T0);
    await addFavorite(ctx.db, 'lesson', 'geo-1', T0); // tekrar eklemek çift kayıt oluşturmaz
    assert.equal(await isFavorite(ctx.db, 'lesson', 'geo-1'), true);
    assert.deepEqual((await getFavoriteLessons(ctx.db)).map((l) => l.id), ['geo-1']);
    await removeFavorite(ctx.db, 'lesson', 'geo-1');
    assert.equal(await isFavorite(ctx.db, 'lesson', 'geo-1'), false);
    assert.equal((await getFavoriteLessons(ctx.db)).length, 0);
  });

  test('toggle ve kaydedilen kelimeler', async () => {
    assert.equal(await toggleFavorite(ctx.db, 'flashcard', 'network-network', T0), true);
    assert.equal(await toggleFavorite(ctx.db, 'flashcard', 'daily-errand', T0 + 1), true);
    assert.deepEqual((await getFavoriteCards(ctx.db)).map((c) => c.id), ['daily-errand', 'network-network']);
    assert.equal(await toggleFavorite(ctx.db, 'flashcard', 'network-network', T0 + 2), false);
    assert.deepEqual((await getFavoriteCards(ctx.db)).map((c) => c.id), ['daily-errand']);
  });

  test('var olmayan içerik favorilere eklenemez', async () => {
    await assert.rejects(addFavorite(ctx.db, 'lesson', 'olmayan-ders'), /bulunamadı/);
  });
});

describe('kart sistemi', () => {
  let ctx: Awaited<ReturnType<typeof freshDb>>;
  before(async () => (ctx = await freshDb()));
  after(() => ctx.cleanup());

  test('aralık hesabı: biliyorum → aralık uzar, tekrar → ilk kutu', () => {
    let s = nextState(null, 'known', T0);
    assert.equal(s.box, 1);
    assert.equal(s.dueAt, T0 + INTERVAL_DAYS[1] * DAY);
    s = nextState(s, 'known', T0);
    assert.equal(s.box, 2);
    s = nextState(s, 'again', T0);
    assert.deepEqual([s.box, s.dueAt, s.lapses, s.reviews], [0, T0, 1, 3]);
  });

  test('tekrar edilecekler listesi ve öğrenilen sayısı', async () => {
    await reviewCard(ctx.db, 'daily-errand', 'again', T0);
    await reviewCard(ctx.db, 'daily-appointment', 'known', T0);
    assert.deepEqual((await getDueCards(ctx.db, T0)).map((c) => c.id), ['daily-errand']);
    assert.equal(await getDueCount(ctx.db, T0 + 2 * DAY), 2); // biliyorum denen kart 1 gün sonra tekrar gelir
    const stats = await getStats(ctx.db, T0);
    assert.equal(stats.cardsLearned, 1);
    assert.equal(stats.cardsReviewedToday, 2);
    await assert.rejects(reviewCard(ctx.db, 'yok', 'known', T0), /Kart bulunamadı/);
  });

  test('kişisel kart: doğrulama, oluşturma, silme', async () => {
    await assert.rejects(createCustomCard(ctx.db, { front: '  ', back: 'x' }), /Ön yüz/);
    await assert.rejects(createCustomCard(ctx.db, { front: 'x', back: '' }), /Arka yüz/);
    const c = await createCustomCard(ctx.db, { front: ' ubiquitous ', back: 'her yerde bulunan', example: 'Phones are ubiquitous.' }, T0);
    assert.equal(c.front, 'ubiquitous');
    await toggleFavorite(ctx.db, 'flashcard', c.id, T0);
    await reviewCard(ctx.db, c.id, 'again', T0);
    assert.deepEqual((await getStudyCards(ctx.db, { type: 'custom' })).map((x) => x.id), [c.id]);
    await deleteCustomCard(ctx.db, c.id);
    assert.equal((await getCustomCards(ctx.db)).length, 0);
    assert.equal(await isFavorite(ctx.db, 'flashcard', c.id), false);
    assert.ok(!(await getDueCards(ctx.db, T0)).some((x) => x.id === c.id));
  });

  test('çalışma destesi adresleri', () => {
    assert.deepEqual(parseStudyDeck('lesson:ai-1'), { type: 'lesson', id: 'ai-1' });
    assert.deepEqual(parseStudyDeck('due'), { type: 'due' });
    assert.equal(parseStudyDeck('bozuk'), null);
    assert.equal(parseStudyDeck(undefined), null);
  });
});

describe('ilerleme ve istatistik', () => {
  let ctx: Awaited<ReturnType<typeof freshDb>>;
  before(async () => (ctx = await freshDb()));
  after(() => ctx.cleanup());

  test('ders açma, kaldığı yer, tamamlama ve devam et', async () => {
    await openLesson(ctx.db, 'geo-1', T0);
    await saveLessonPosition(ctx.db, 'geo-1', 2, T0 + 1000);
    await openLesson(ctx.db, 'geo-2', T0 + 2000);
    let cont = await getContinueLesson(ctx.db);
    assert.equal(cont?.id, 'geo-2');
    assert.equal(await completeLesson(ctx.db, 'geo-2', T0 + 3000), true);
    assert.equal(await completeLesson(ctx.db, 'geo-2', T0 + 4000), false); // ikinci kez sayılmaz
    cont = await getContinueLesson(ctx.db);
    assert.equal(cont?.id, 'geo-1');
    assert.equal(cont?.progress.lastCardIndex, 2);
    assert.deepEqual((await getRecentLessons(ctx.db, 5)).map((l) => l.id), ['geo-2', 'geo-1']);
    await assert.rejects(openLesson(ctx.db, 'yok', T0), /Ders bulunamadı/);
  });

  test('tamamlanan konular: tüm dersler bitince listelenir', async () => {
    assert.ok(!(await getCompletedTopics(ctx.db)).some((t) => t.id === 'cul-geography'));
    await completeLesson(ctx.db, 'geo-1', T0 + 5000);
    assert.ok((await getCompletedTopics(ctx.db)).some((t) => t.id === 'cul-geography'));
    const topics = await getTopics(ctx.db, 'culture');
    const geo = topics.find((t) => t.id === 'cul-geography');
    assert.equal(geo?.completedCount, geo?.lessonCount);
  });

  test('seri (streak), haftalık etkinlik ve geçmiş', async () => {
    await reviewCard(ctx.db, 'daily-errand', 'known', T0 - 2 * DAY);
    await reviewCard(ctx.db, 'daily-errand', 'known', T0 - DAY);
    assert.equal(await getStreak(ctx.db, T0), 3); // önceki iki gün + bugün (ders tamamlama)
    assert.equal(await getStreak(ctx.db, T0 + DAY), 3); // ertesi gün henüz çalışmadıysa seri bozulmaz
    assert.equal(await getStreak(ctx.db, T0 + 2 * DAY), 0);
    const stats = await getStats(ctx.db, T0);
    assert.deepEqual(stats.week.map((d) => d.day), lastDays(7, T0));
    assert.equal(stats.week[6].count, 2); // bugün: 2 ders tamamlama
    assert.equal(stats.lessonsCompleted, 2);
    assert.ok(stats.studyMinutes > 0);
    const hist = await getHistory(ctx.db, 50);
    assert.ok(hist.some((h) => h.event === 'lesson_complete' && h.title.includes('Türkiye')));
  });

  test('günlük hedef ayarı doğrulanır ve istatistiğe yansır', async () => {
    await updateSettings(ctx.db, { dailyGoal: 20, reminderEnabled: true, reminderTime: '08:30' });
    const s = await getSettings(ctx.db);
    assert.deepEqual([s.dailyGoal, s.reminderEnabled, s.reminderTime], [20, true, '08:30']);
    assert.equal((await getStats(ctx.db, T0)).dailyGoal, 20);
    await assert.rejects(updateSettings(ctx.db, { dailyGoal: 0 }), /Günlük hedef/);
    await assert.rejects(updateSettings(ctx.db, { reminderTime: '25:00' }), /HH:MM/);
  });
});

describe('test (quiz) sistemi', () => {
  let ctx: Awaited<ReturnType<typeof freshDb>>;
  before(async () => (ctx = await freshDb()));
  after(() => ctx.cleanup());

  test('ders testi yalnızca o dersin sorularını içerir', async () => {
    const qs = await buildQuiz(ctx.db, { type: 'lesson', id: 'ai-2' }, 42);
    assert.equal(qs.length, (await getQuestions(ctx.db, 'ai-2')).length);
    assert.ok(qs.every((q) => q.lessonId === 'ai-2'));
  });

  test('kategori testi en çok 10 soru ve yalnızca o kategoriden', async () => {
    const qs = await buildQuiz(ctx.db, { type: 'category', id: 'culture' });
    assert.equal(qs.length, 10);
    const cultureLessons = new Set((await getLessons(ctx.db, { categoryId: 'culture' })).map((l) => l.id));
    assert.ok(qs.every((q) => cultureLessons.has(q.lessonId)));
  });

  test('sonuç kaydı: puan veritabanındaki cevap anahtarıyla hesaplanır', async () => {
    const qs = await getQuestions(ctx.db, 'hist-2');
    const answers = qs.map((q, i) => ({ questionId: q.id, chosenIndex: i === 0 ? (q.answerIndex + 1) % q.choices.length : q.answerIndex }));
    const saved = await saveQuizResult(ctx.db, { type: 'lesson', id: 'hist-2' }, answers, 30_000, T0);
    assert.equal(saved.total, qs.length);
    assert.equal(saved.correct, qs.length - 1);
    const hist = await getQuizHistory(ctx.db);
    assert.equal(hist[0].title, 'Kurtuluştan Cumhuriyet\'e: önemli tarihler');
    const review = await getQuizReview(ctx.db, saved.id);
    assert.equal(review?.items.filter((i) => !i.isCorrect).length, 1);
    assert.ok(review?.items[0].question.explanation);
    // yanlış yapılan soru "yanlışlarımı tekrar et" listesine girer, doğru yapılınca çıkar
    assert.deepEqual(await getMistakeQuestionIds(ctx.db), [qs[0].id]);
    await saveQuizResult(ctx.db, { type: 'review' }, [{ questionId: qs[0].id, chosenIndex: qs[0].answerIndex }], 5000, T0 + 1000);
    assert.deepEqual(await getMistakeQuestionIds(ctx.db), []);
    const stats = await getStats(ctx.db, T0 + 2000);
    assert.equal(stats.quizCount, 2);
    assert.equal(stats.accuracy, qs.length / (qs.length + 1));
    await assert.rejects(saveQuizResult(ctx.db, { type: 'lesson', id: 'hist-2' }, [], 0), /cevap yok/);
  });

  test('test adresleri', () => {
    assert.deepEqual(parseQuizScope('category:culture'), { type: 'category', id: 'culture' });
    assert.deepEqual(parseQuizScope('review'), { type: 'review' });
    assert.equal(parseQuizScope('x:y'), null);
  });
});

describe('kalıcılık ve veri yönetimi', () => {
  test('veriler uygulama kapanıp açılınca (veritabanı yeniden açılınca) korunur', async () => {
    const tmp = tempDbPath();
    let db = new NodeDb(tmp.path);
    await migrate(db);
    await seedContent(db, bundle);
    await addFavorite(db, 'lesson', 'psy-3', T0);
    await completeLesson(db, 'psy-3', T0);
    await reviewCard(db, 'daily-errand', 'again', T0);
    await updateSettings(db, { theme: 'dark', dailyGoal: 30 });
    const qs = await getQuestions(db, 'psy-3');
    await saveQuizResult(db, { type: 'lesson', id: 'psy-3' }, qs.map((q) => ({ questionId: q.id, chosenIndex: q.answerIndex })), 1000, T0);
    db.close();

    db = new NodeDb(tmp.path); // "uygulamayı yeniden aç"
    await migrate(db);
    assert.equal(await seedContent(db, bundle), false, 'içerik yeniden yüklenmemeli');
    assert.ok(await isFavorite(db, 'lesson', 'psy-3'));
    assert.equal((await getLessonProgress(db, 'psy-3'))?.status, 'completed');
    assert.deepEqual((await getDueCards(db, T0)).map((c) => c.id), ['daily-errand']);
    const s = await getSettings(db);
    assert.deepEqual([s.theme, s.dailyGoal], ['dark', 30]);
    assert.equal((await getQuizHistory(db)).length, 1);
    db.close();
    tmp.cleanup();
  });

  test('dışa aktarma ve sıfırlama (içerik korunur)', async () => {
    const ctx = await freshDb();
    await addFavorite(ctx.db, 'lesson', 'art-1', T0);
    await createCustomCard(ctx.db, { front: 'a', back: 'b' }, T0);
    await updateSettings(ctx.db, { theme: 'light' });
    const exp = await exportUserData(ctx.db, T0);
    assert.equal(exp.app, 'LEXICON');
    assert.equal(exp.tables.favorites.length, 1);
    assert.equal(exp.customCards.length, 1);
    await resetUserData(ctx.db);
    const sum = await getUserDataSummary(ctx.db);
    assert.equal(sum.favorites, 0);
    assert.equal(sum.custom_cards, 0);
    assert.equal(sum.user_settings, 1); // yalnızca content_version kalır
    assert.equal((await getSettings(ctx.db)).theme, 'system');
    assert.equal(await seedContent(ctx.db, bundle), false);
    assert.equal((await getCategories(ctx.db)).length, 4);
    ctx.cleanup();
  });
});

describe('metin yardımcıları', () => {
  test('foldText', () => {
    assert.equal(foldText('  İnternet GÜVENLİĞİ  '), 'internet guvenligi');
    assert.equal(foldText('Işık'), 'isik');
  });
});
