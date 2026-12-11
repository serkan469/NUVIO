/**
 * Günlük plan motoru ve öğrenme tercihleri testleri.
 */
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { migrate } from '../src/db/migrate';
import { reviewCard } from '../src/services/cards';
import { buildPlan, gatherPlanInput, getPlanProgress, getTodayPlan, skipPlanLesson, type PlanCandidate, type PlanInput } from '../src/services/plan';
import { cefrToLevel, completeOnboarding, getPreferences, setDailyMinutes, setInterests, setLanguageLevel, setShowStreak } from '../src/services/preferences';
import { completeLesson, openLesson } from '../src/services/progress';
import { seedContent } from '../src/services/seed';
import { loadBundle } from './helpers/bundle';
import { NodeDb, tempDbPath } from './helpers/nodeDb';

const T0 = new Date(2026, 5, 15, 10, 0, 0).getTime();
const bundle = loadBundle();

async function freshDb() {
  const tmp = tempDbPath();
  const db = new NodeDb(tmp.path);
  await migrate(db);
  await seedContent(db, bundle);
  return { db, cleanup: () => (db.close(), tmp.cleanup()) };
}

const cand = (id: string, categoryId: string, topicId: string, minutes = 3, level: PlanCandidate['level'] = 'beginner', started = false): PlanCandidate => ({
  id,
  title: id,
  categoryId,
  categoryTitle: categoryId,
  topicId,
  minutes,
  level,
  started,
});

const base = (over: Partial<PlanInput> = {}): PlanInput => ({
  day: '2026-06-15',
  minutes: 12,
  interests: ['mind', 'psychology'],
  allCategoryIds: ['mind', 'languages', 'culture', 'psychology', 'philosophy', 'growth'],
  dueCount: 0,
  candidates: [
    cand('m1', 'mind', 'mind-logic'),
    cand('m2', 'mind', 'mind-logic'),
    cand('m3', 'mind', 'mind-memory'),
    cand('p1', 'psychology', 'psy-biases'),
    cand('p2', 'psychology', 'psy-social'),
    cand('c1', 'culture', 'cul-history'),
  ],
  recentTopicIds: [],
  skippedIds: [],
  languages: [],
  accuracy: {},
  ...over,
});

describe('plan motoru (saf fonksiyon)', () => {
  test('yalnızca ilgi alanlarından seçer, süreyi aşmaz, aynı alt konuyu tekrarlamaz', () => {
    const p = buildPlan(base());
    const lessons = p.items.filter((i) => i.kind === 'lesson');
    assert.ok(lessons.length >= 3);
    assert.ok(lessons.every((i) => i.kind === 'lesson' && ['mind', 'psychology'].includes(i.categoryId)));
    assert.ok(p.totalMinutes <= p.targetMinutes + 2);
    const ids = lessons.map((i) => (i.kind === 'lesson' ? i.lessonId : ''));
    assert.ok(!(ids.includes('m1') && ids.includes('m2')), 'aynı alt konudan iki ders seçilmemeli');
    // kategoriler dönüşümlü: iki ilgi alanı da planda
    assert.ok(lessons.some((i) => i.kind === 'lesson' && i.categoryId === 'mind'));
    assert.ok(lessons.some((i) => i.kind === 'lesson' && i.categoryId === 'psychology'));
    assert.ok(p.items.every((i) => i.reason.length > 0));
  });

  test('tekrar zamanı gelen kartlar planın başına eklenir ve süreden düşülür', () => {
    const p = buildPlan(base({ dueCount: 30 }));
    assert.equal(p.items[0].kind, 'review');
    assert.ok(p.items[0].minutes <= Math.round(12 * 0.3));
    assert.match(p.items[0].reason, /30 kart/);
  });

  test('atlanan ders önerilmez, yarım kalan ders önce gelir', () => {
    const p = buildPlan(base({ skippedIds: ['m1'], candidates: [...base().candidates, cand('p9', 'psychology', 'psy-cognitive', 3, 'beginner', true)] }));
    const ids = p.items.map((i) => (i.kind === 'lesson' ? i.lessonId : 'review'));
    assert.ok(!ids.includes('m1'));
    assert.equal(ids[0], 'p9');
    assert.equal(p.items[0].reason, 'Yarım kalan dersin');
  });

  test('son günlerde açılan alt konu geride kalır', () => {
    const p = buildPlan(base({ minutes: 5, interests: ['mind'], recentTopicIds: ['mind-logic'] }));
    const first = p.items.find((i) => i.kind === 'lesson');
    assert.equal(first?.kind === 'lesson' && first.lessonId, 'm3');
  });

  test('dil seviyesi ve test başarısı zorluk seçimini etkiler', () => {
    const langs = [cand('l-a', 'languages', 'lang-grammar', 3, 'beginner'), cand('l-b', 'languages', 'lang-vocabulary', 3, 'intermediate')];
    const b1 = buildPlan(base({ interests: ['languages'], minutes: 3, candidates: langs, languages: [{ language: 'en', level: 'B1' }] }));
    assert.equal(b1.items[0].kind === 'lesson' && b1.items[0].lessonId, 'l-b');
    assert.match(b1.items[0].reason, /B1/);
    const mind = [cand('x-b', 'mind', 'mind-logic', 3, 'beginner'), cand('x-i', 'mind', 'mind-memory', 3, 'intermediate')];
    const strong = buildPlan(base({ interests: ['mind'], minutes: 3, candidates: mind, accuracy: { mind: 0.9 } }));
    assert.equal(strong.items[0].kind === 'lesson' && strong.items[0].lessonId, 'x-i');
    const weak = buildPlan(base({ interests: ['mind'], minutes: 3, candidates: mind, accuracy: { mind: 0.3 } }));
    assert.equal(weak.items[0].kind === 'lesson' && weak.items[0].lessonId, 'x-b');
  });

  test('ilgi alanı seçilmediyse tüm kategoriler kullanılır; plan sabit değildir (gün değişince sıra değişir)', () => {
    const many = ['mind', 'languages', 'culture', 'psychology', 'philosophy', 'growth'].map((c) => cand(`${c}-1`, c, `${c}-t`));
    const firsts = new Set<string>();
    for (let d = 10; d < 20; d++) {
      const p = buildPlan(base({ interests: [], minutes: 6, candidates: many, day: `2026-06-${d}` }));
      const f = p.items[0];
      if (f.kind === 'lesson') firsts.add(f.categoryId);
    }
    assert.ok(firsts.size > 1);
  });

  test('CEFR → zorluk eşlemesi', () => {
    assert.deepEqual(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => cefrToLevel(l as 'A1')), ['beginner', 'beginner', 'intermediate', 'intermediate', 'advanced', 'advanced']);
  });
});

describe('tercihler ve veritabanı planı', () => {
  let ctx: Awaited<ReturnType<typeof freshDb>>;
  before(async () => (ctx = await freshDb()));
  after(() => ctx.cleanup());

  test('varsayılanlar ve tanıtım durumu', async () => {
    const p = await getPreferences(ctx.db);
    assert.deepEqual(p, { onboardingDone: false, interests: [], dailyMinutes: 10, languages: [], showStreak: true });
    await completeOnboarding(ctx.db);
    assert.equal((await getPreferences(ctx.db)).onboardingDone, true);
  });

  test('ilgi alanları: arşivlenmiş ya da olmayan kategori kabul edilmez', async () => {
    await setInterests(ctx.db, ['mind', 'philosophy']);
    assert.deepEqual((await getPreferences(ctx.db)).interests, ['mind', 'philosophy']);
    await assert.rejects(setInterests(ctx.db, ['technology']), /Geçersiz/);
    await assert.rejects(setInterests(ctx.db, ['bilim-ve-kesif']), /Geçersiz/);
    assert.deepEqual((await getPreferences(ctx.db)).interests, ['mind', 'philosophy']);
  });

  test('dil seviyeleri birbirinden bağımsızdır', async () => {
    await setLanguageLevel(ctx.db, 'en', 'B1', 1);
    await setLanguageLevel(ctx.db, 'de', 'A1', 2);
    let langs = (await getPreferences(ctx.db)).languages;
    assert.deepEqual(langs, [
      { language: 'en', level: 'B1' },
      { language: 'de', level: 'A1' },
    ]);
    await setLanguageLevel(ctx.db, 'de', 'A2', 3);
    langs = (await getPreferences(ctx.db)).languages;
    assert.equal(langs.find((l) => l.language === 'en')?.level, 'B1');
    await setLanguageLevel(ctx.db, 'de', null);
    assert.deepEqual((await getPreferences(ctx.db)).languages, [{ language: 'en', level: 'B1' }]);
    await assert.rejects(setLanguageLevel(ctx.db, 'en', 'D1'), /A1–C2/);
    await assert.rejects(setLanguageLevel(ctx.db, 'xx', 'A1'), /Desteklenmeyen/);
  });

  test('günlük süre ve seri tercihi', async () => {
    await setDailyMinutes(ctx.db, 15);
    assert.equal((await getPreferences(ctx.db)).dailyMinutes, 15);
    await assert.rejects(setDailyMinutes(ctx.db, 7), /5, 10, 15/);
    await setShowStreak(ctx.db, false);
    assert.equal((await getPreferences(ctx.db)).showStreak, false);
  });

  test('gerçek içerikle plan: ilgi alanından, arşivsiz, gün içinde sabit, atlanınca yenilenir', async () => {
    const input = await gatherPlanInput(ctx.db, T0);
    assert.ok(input.candidates.length > 50);
    assert.ok(!input.candidates.some((c) => c.categoryId === 'technology'));
    const plan = await getTodayPlan(ctx.db, T0);
    const lessons = plan.items.filter((i) => i.kind === 'lesson');
    assert.ok(lessons.length >= 2);
    assert.ok(lessons.every((i) => i.kind === 'lesson' && ['mind', 'philosophy'].includes(i.categoryId)));
    assert.ok(plan.totalMinutes <= 15 + 2);
    assert.deepEqual(await getTodayPlan(ctx.db, T0 + 1000), plan);
    const first = lessons[0];
    assert.ok(first.kind === 'lesson');
    const next = await skipPlanLesson(ctx.db, first.lessonId, T0 + 2000);
    assert.ok(!next.items.some((i) => i.kind === 'lesson' && i.lessonId === first.lessonId));
  });

  test('plan ilerlemesi: tamamlanan ders ve bitirilen tekrar işaretlenir', async () => {
    await reviewCard(ctx.db, 'daily-errand', 'again', T0);
    await setDailyMinutes(ctx.db, 10); // planı sıfırlar
    const plan = await getTodayPlan(ctx.db, T0);
    assert.equal(plan.items[0].kind, 'review');
    const l = plan.items.find((i) => i.kind === 'lesson');
    assert.ok(l && l.kind === 'lesson');
    await openLesson(ctx.db, l.lessonId, T0);
    await completeLesson(ctx.db, l.lessonId, T0);
    let prog = await getPlanProgress(ctx.db, plan, T0);
    assert.ok(prog.done.has(l.lessonId));
    assert.equal(prog.reviewDone, false);
    await reviewCard(ctx.db, 'daily-errand', 'good', T0);
    prog = await getPlanProgress(ctx.db, plan, T0);
    assert.equal(prog.reviewDone, true);
  });
});
