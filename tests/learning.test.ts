/**
 * Öğrenme yöntemleri, ders akışı, karışık alıştırma ve Genel Kültür keşfi testleri.
 * Gerçek SQLite (node:sqlite) ve gerçek içerik paketiyle çalışır.
 */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import activitiesJson from '../src/data/activities.json';
import factsJson from '../src/data/facts.json';
import methodsJson from '../src/data/methods.json';
import sourcesJson from '../src/data/sources.json';
import { migrate } from '../src/db/migrate';
import { MIGRATIONS, USER_TABLES } from '../src/db/schema';
import { getLesson, getLessons } from '../src/services/content';
import { exportUserData, resetUserData } from '../src/services/data';
import { areaWeights, chooseFact, FACTS, getFactOfTheDay, getOnThisDay, recordFactView, setFactReaction } from '../src/services/discover';
import {
  buildFlow,
  finishFlow,
  getLessonActivities,
  getMethodStats,
  gradeActivity,
  keywordCoverage,
  MAX_FLOW_STEPS,
  pickMethodOfTheDay,
  saveActivityResult,
} from '../src/services/learning';
import { getLessonProgress, openLesson } from '../src/services/progress';
import { buildQuiz, getQuizHistory, parseQuizScope, quizScopeKey, saveQuizResult } from '../src/services/quiz';
import { seedContent } from '../src/services/seed';
import type { Activity, Fact, LearningMethod } from '../src/types/learning';
import { loadBundle } from './helpers/bundle';
import { NodeDb, tempDbPath } from './helpers/nodeDb';

const bundle = loadBundle();
const T0 = new Date(2026, 11, 1, 10, 0, 0).getTime();
const methods = methodsJson as LearningMethod[];
const activities = activitiesJson as unknown as Activity[];
const facts = factsJson as unknown as Fact[];

async function freshDb() {
  const tmp = tempDbPath();
  const db = new NodeDb(tmp.path);
  await migrate(db);
  await seedContent(db, bundle);
  return { db, cleanup: () => (db.close(), tmp.cleanup()) };
}

describe('göç 4: öğrenme ve keşif tabloları', () => {
  test('3. sürüm verisi korunur, yeni tablolar eklenir', async () => {
    const tmp = tempDbPath();
    const db = new NodeDb(tmp.path);
    for (const m of MIGRATIONS.slice(0, 3)) db.raw.exec(m);
    db.raw.exec('PRAGMA user_version = 3');
    db.raw.exec(`
      INSERT INTO user_settings VALUES ('theme', 'dark');
      INSERT INTO user_progress (lesson_id, status, started_at, last_opened_at) VALUES ('hist-1', 'started', ${T0}, ${T0});
      INSERT INTO quiz_results (scope_type, scope_id, correct, total, finished_at) VALUES ('lesson', 'hist-1', 2, 3, ${T0});
      INSERT INTO quiz_answers VALUES (1, 'hist-1-q1', 0, 1);
      INSERT INTO user_interests VALUES ('culture', ${T0});
    `);
    assert.equal(await migrate(db), MIGRATIONS.length);
    assert.equal(MIGRATIONS.length, 4);
    const count = async (t: string) => (await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t}`, []))?.n;
    assert.equal(await count('user_progress'), 1);
    assert.equal(await count('quiz_results'), 1);
    assert.equal(await count('quiz_answers'), 1);
    assert.equal(await count('user_interests'), 1);
    assert.equal(await count('activity_results'), 0);
    assert.equal(await count('fact_views'), 0);
    assert.ok(USER_TABLES.includes('activity_results') && USER_TABLES.includes('fact_views'));
    db.close();
    tmp.cleanup();
  });

  test('geçersiz etkinlik sonucu veritabanı kısıtıyla reddedilir', async () => {
    const { db, cleanup } = await freshDb();
    await assert.rejects(db.runAsync("INSERT INTO activity_results (activity_id, lesson_id, method, outcome, created_at) VALUES ('a', 'b', 'c', 'belki', 1)", []));
    cleanup();
  });
});

describe('içerik: yöntemler, etkinlikler, keşif kartları', () => {
  const sourceIds = new Set((sourcesJson as { id: string }[]).map((s) => s.id));

  test('her yöntemin kanıt notu var; güçlü/orta kanıtlılar kaynaklı', () => {
    assert.equal(methods.length, 11);
    assert.deepEqual(methods.map((m) => m.letter), ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K']);
    for (const m of methods) {
      assert.ok(m.evidenceNote.length > 40, m.id);
      if (m.evidence !== 'limited') assert.ok(m.sourceIds.length > 0, `${m.id} kaynaksız`);
      for (const s of m.sourceIds) assert.ok(sourceIds.has(s), `${m.id}: ${s}`);
      // Abartılı vaat yok
      assert.ok(!/%\s?\d+\s*(daha|artır)|garanti|kesinlikle öğren/i.test(m.evidenceNote + m.purpose), `${m.id}: abartılı ifade`);
    }
  });

  test('etkinlikler 6 ana kategorinin hepsinde ve yöntemler çeşitli', () => {
    const lessonCats = new Map(bundle.lessons.map((l) => [l.id, bundle.topics.find((t) => t.id === l.topicId)?.categoryId]));
    const cats = new Set(activities.map((a) => lessonCats.get(a.lessonId)));
    for (const c of ['mind', 'languages', 'culture', 'psychology', 'philosophy', 'growth']) assert.ok(cats.has(c), `${c} kategorisinde etkinlik yok`);
    const used = new Set(activities.map((a) => a.method));
    for (const m of ['retrieval', 'feynman', 'story', 'analogy', 'visual', 'scenario', 'problem', 'compare', 'exercise']) assert.ok(used.has(m as never), `${m} kullanılmıyor`);
    // Hiçbir ders tek yönteme kilitlenmez: etkinliği olan her derste en az 2 farklı yöntem (akıştaki hatırlama kontrolü dahil)
    const byLesson = new Map<string, Set<string>>();
    for (const a of activities) byLesson.set(a.lessonId, (byLesson.get(a.lessonId) ?? new Set()).add(a.method));
    for (const [id, set] of byLesson) assert.ok(set.size + (set.has('retrieval') ? 0 : 1) >= 2, `${id} tek yöntemli`);
  });

  test('keşif kartları: kaynaklı, tekrarsız, Tarihte bugün tarihli', () => {
    assert.ok(facts.length >= 20);
    assert.equal(new Set(facts.map((f) => f.id)).size, facts.length);
    assert.equal(new Set(facts.map((f) => f.title)).size, facts.length);
    for (const f of facts) {
      assert.ok(f.sourceIds.length > 0, f.id);
      for (const s of f.sourceIds) assert.ok(sourceIds.has(s), `${f.id}: ${s}`);
      if (f.format === 'onthisday') assert.match(f.date ?? '', /^\d{2}-\d{2}$/);
    }
    // Künyesi doğrulanamayan web kaynaklı kartlar taslak kalır
    const checks = new Map((sourcesJson as { id: string; check: string }[]).map((s) => [s.id, s.check]));
    for (const f of facts.filter((x) => x.status === 'source_checked')) for (const s of f.sourceIds) assert.equal(checks.get(s), 'passed', `${f.id}: ${s}`);
  });
});

describe('öğrenme akışı', () => {
  test('etkinliği yazılmış derste akış: yazılı adımlar + son hatırlama kontrolü', async () => {
    const { db, cleanup } = await freshDb();
    const flow = await buildFlow(db, 'mind-memory-1', T0);
    const authored = getLessonActivities('mind-memory-1');
    assert.ok(authored.length >= 2);
    assert.deepEqual(flow.slice(0, authored.length).map((a) => a.id), authored.map((a) => a.id));
    assert.equal(flow[flow.length - 1].type, 'choice');
    assert.ok(flow.length <= MAX_FLOW_STEPS);
    // Aynı gün aynı akış
    assert.deepEqual((await buildFlow(db, 'mind-memory-1', T0 + 3600_000)).map((a) => a.id), flow.map((a) => a.id));
    cleanup();
  });

  test('etkinliği olmayan (deste) derste akış karttan ve sorulardan türetilir', async () => {
    const { db, cleanup } = await freshDb();
    const deck = (await getLessons(db, {})).find((l) => l.source.startsWith('deck:'));
    assert.ok(deck);
    const flow = await buildFlow(db, deck.id, T0);
    assert.ok(flow.length >= 3, `adım sayısı ${flow.length}`);
    assert.ok(flow.some((a) => a.type === 'recall'));
    assert.ok(flow.some((a) => a.type === 'choice'));
    assert.ok(flow.every((a) => a.method === 'retrieval'));
    const match = flow.find((a) => a.type === 'match');
    if (match && match.type === 'match') assert.equal(new Set(match.pairs.map((p) => p[1])).size, match.pairs.length);
    cleanup();
  });

  test('her ders için akış kurulabilir (boş akış yok)', async () => {
    const { db, cleanup } = await freshDb();
    const lessons = await getLessons(db, {});
    for (const l of lessons.slice(0, 400)) {
      const flow = await buildFlow(db, l.id, T0);
      assert.ok(flow.length >= 1, `${l.id}: akış boş`);
    }
    cleanup();
  });

  test('puanlama istemciye bırakılmaz', () => {
    const find = <T extends Activity['type']>(t: T) => activities.find((a) => a.type === t) as Extract<Activity, { type: T }>;
    const fill = find('fill');
    assert.equal(gradeActivity(fill, fill.answer), 'correct');
    assert.equal(gradeActivity(fill, fill.options.find((o) => o !== fill.answer)), 'incorrect');
    const order = find('order');
    assert.equal(gradeActivity(order, order.items), 'correct');
    assert.equal(gradeActivity(order, [...order.items].reverse()), 'incorrect');
    const mem = find('memory');
    assert.equal(gradeActivity(mem, mem.items.join(' ').toLowerCase()), 'correct');
    assert.equal(gradeActivity(mem, 'XYZ'), 'incorrect');
    const att = find('attention');
    assert.equal(gradeActivity(att, att.count), 'correct');
    assert.equal(gradeActivity(att, att.count + 1), 'incorrect');
    const tram = activities.find((a) => a.type === 'scenario' && a.options.every((o) => o.best === null));
    assert.ok(tram);
    assert.equal(gradeActivity(tram, 0), 'done'); // tek doğru cevabı olmayan etik senaryo
    assert.equal(gradeActivity(find('story'), undefined), 'done');
  });

  test('Feynman anahtar kavram denetimi Türkçe büyük/küçük harfe duyarsız', () => {
    const r = keywordCoverage('İşaret gelince RUTİN başlar', ['işaret', 'rutin', 'ödül']);
    assert.deepEqual(r.found, ['işaret', 'rutin']);
    assert.deepEqual(r.missing, ['ödül']);
  });

  test('sonuçlar kaydedilir, yöntem istatistiği ve ders tamamlama', async () => {
    const { db, cleanup } = await freshDb();
    const flow = await buildFlow(db, 'psy-social-bystander', T0);
    await openLesson(db, 'psy-social-bystander', T0);
    for (const [i, a] of flow.entries()) await saveActivityResult(db, a, i === 0 ? 'done' : 'correct', T0 + i);
    const done = await finishFlow(db, 'psy-social-bystander', T0 + 100);
    assert.equal(done.firstTime, true);
    assert.equal((await finishFlow(db, 'psy-social-bystander', T0 + 200)).firstTime, false);
    assert.equal((await getLessonProgress(db, 'psy-social-bystander'))?.status, 'completed');
    const stats = await getMethodStats(db);
    const total = [...stats.values()].reduce((s, x) => s + x.total, 0);
    assert.equal(total, flow.length);
    assert.ok(stats.get('scenario'));
    // Dışa aktarma ve sıfırlama yeni tabloları kapsar
    const exp = await exportUserData(db, T0);
    assert.equal(exp.tables.activity_results.length, flow.length);
    await resetUserData(db);
    assert.equal((await getMethodStats(db)).size, 0);
    cleanup();
  });

  test('günün tekniği az kullanılan yöntemlere yönelir ve kartları önermez', () => {
    const stats = new Map(methods.map((m) => [m.id, { method: m.id, total: m.id === 'retrieval' ? 0 : 50, correct: 0, incorrect: 0, lastAt: null }]));
    const picked = pickMethodOfTheDay(stats, T0);
    assert.equal(picked.id, 'retrieval');
    for (let d = 0; d < 30; d++) assert.notEqual(pickMethodOfTheDay(new Map(), T0 + d * 86400000).id, 'spaced');
  });
});

describe('karışık alıştırma (aralıklı karışık uygulama)', () => {
  test('kapsam ayrıştırma ve anahtar', () => {
    assert.deepEqual(parseQuizScope('mixed'), { type: 'mixed' });
    assert.equal(quizScopeKey({ type: 'mixed' }), 'mixed');
  });

  test('farklı konulardan dönüşümlü sorular; geçmişte "Karışık alıştırma" olarak görünür', async () => {
    const { db, cleanup } = await freshDb();
    for (const id of ['hist-1', 'psy-bias-anchor', 'mind-memory-1', 'phi-eth-2']) await openLesson(db, id, T0);
    const qs = await buildQuiz(db, { type: 'mixed' }, 42);
    assert.ok(qs.length >= 4);
    const lessonOf = await Promise.all(qs.map(async (q) => (await getLesson(db, q.lessonId))?.topicId));
    // İlk dört soru dört farklı konudan gelir (blok değil, karışık)
    assert.equal(new Set(lessonOf.slice(0, 4)).size, 4);
    const saved = await saveQuizResult(db, { type: 'mixed' }, qs.map((q) => ({ questionId: q.id, chosenIndex: q.answerIndex })), 1000, T0);
    assert.equal(saved.correct, qs.length);
    const [h] = await getQuizHistory(db, 1);
    assert.equal(h.title, 'Karışık alıştırma');
    assert.deepEqual(h.scope, { type: 'mixed' });
    cleanup();
  });

  test('hiç ders açılmamışsa rastgele sorularla tamamlanır', async () => {
    const { db, cleanup } = await freshDb();
    const qs = await buildQuiz(db, { type: 'mixed' }, 1);
    assert.equal(qs.length, 10);
    cleanup();
  });
});

describe('Genel Kültür keşfi', () => {
  const seq = (...vals: number[]) => {
    let i = 0;
    return () => vals[i++ % vals.length];
  };

  test('görülmemiş kart önceliklidir ve oturumda tekrar etmez', () => {
    const views = new Map(FACTS.slice(1).map((f, i) => [f.id, { last_seen_at: i, reaction: null }]));
    assert.equal(chooseFact(FACTS, views, { random: seq(0.5) })?.id, FACTS[0].id);
    const exclude = new Set<string>();
    for (let i = 0; i < FACTS.length; i++) {
      const f = chooseFact(FACTS, new Map(), { exclude, random: Math.random });
      assert.ok(f && !exclude.has(f.id));
      exclude.add(f.id);
    }
    assert.equal(chooseFact(FACTS, new Map(), { exclude }), null);
  });

  test('hepsi görüldüyse en uzun süredir görülmeyen yarıdan seçer', () => {
    const views = new Map(FACTS.map((f, i) => [f.id, { last_seen_at: i, reaction: null }]));
    const half = new Set(FACTS.slice(0, Math.ceil(FACTS.length / 2)).map((f) => f.id));
    for (let i = 0; i < 20; i++) assert.ok(half.has(chooseFact(FACTS, views)?.id ?? ''));
  });

  test('"Daha fazla böyle" alan ağırlığını artırır, "ilgimi çekmedi" azaltır ama dışlamaz', () => {
    const animal = FACTS.find((f) => f.area === 'animals') as Fact;
    const psych = FACTS.find((f) => f.area === 'psychology') as Fact;
    const w = areaWeights(new Map([[animal.id, { reaction: 'more' as const }], [psych.id, { reaction: 'dislike' as const }]]));
    assert.equal(w.get('animals'), 2);
    assert.equal(w.get('psychology'), 0.5);
    assert.ok((w.get('psychology') ?? 0) > 0);
  });

  test('alan filtresi', () => {
    const f = chooseFact(FACTS, new Map(), { area: 'space', random: seq(0.1) });
    assert.equal(f?.area, 'space');
  });

  test('tepkiler ve görüntülemeler kaydedilir', async () => {
    const { db, cleanup } = await freshDb();
    await recordFactView(db, FACTS[0].id, T0);
    await recordFactView(db, FACTS[0].id, T0 + 1);
    await setFactReaction(db, FACTS[0].id, 'more', T0 + 2);
    const row = await db.getFirstAsync<{ times: number; reaction: string }>('SELECT times, reaction FROM fact_views WHERE fact_id = ?', [FACTS[0].id]);
    assert.deepEqual(row, { times: 3, reaction: 'more' });
    cleanup();
  });

  test('Tarihte bugün: tam gün eşleşmesi ve en yakın tarih dürüst etiketle', () => {
    const exact = getOnThisDay(new Date(2026, 11, 10, 9).getTime());
    assert.equal(exact?.exact, true);
    assert.match(exact?.label ?? '', /^Tarihte bugün · 10 Aralık/);
    const near = getOnThisDay(new Date(2026, 11, 11, 9).getTime());
    assert.equal(near?.exact, false);
    assert.equal(near?.label, 'Tarihten · 10 Aralık (1 gün önce)');
    // Yıl dönümünde en yakın tarih geleceği de bulabilir
    const jan = getOnThisDay(new Date(2027, 0, 2, 9).getTime());
    assert.ok(jan && !jan.exact);
  });

  test('günün bilgisi gün boyunca sabit, Tarihte bugün kartı değil', () => {
    const a = getFactOfTheDay(new Date(2026, 11, 11, 8).getTime());
    const b = getFactOfTheDay(new Date(2026, 11, 11, 23).getTime());
    assert.equal(a.id, b.id);
    assert.notEqual(a.format, 'onthisday');
  });
});
