/**
 * Ana ekran widget'ları: içerik üretimi, zaman çizelgesi, gizlilik ve yapılandırma uyumu.
 * Gerçek SQLite (node:sqlite) ve gerçek içerik paketiyle çalışır. Widget'ın cihazda
 * çizilmesi burada test edilemez (gerçek iPhone/Android gerekir).
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { migrate } from '../src/db/migrate';
import { createCustomCard, reviewCard } from '../src/services/cards';
import { getFactOfTheDay } from '../src/services/discover';
import { seedContent } from '../src/services/seed';
import { buildWidgetTimelines, link, nextMidnights, nextSlots, randomFactCard, WIDGET_SCHEME, WIDGETS } from '../src/services/widgets';
import { routes } from '../src/navigation/routes';
import { loadBundle } from './helpers/bundle';
import { NodeDb, tempDbPath } from './helpers/nodeDb';

const bundle = loadBundle();
const T0 = new Date(2026, 11, 1, 10, 0, 0).getTime();

async function freshDb() {
  const tmp = tempDbPath();
  const db = new NodeDb(tmp.path);
  await migrate(db);
  await seedContent(db, bundle);
  return { db, cleanup: () => (db.close(), tmp.cleanup()) };
}

/** nuvio:///kesif?id=x → /kesif?id=x ; uygulamada karşılığı olan bir adres olmalı */
const pathOf = (url: string) => url.slice(WIDGET_SCHEME.length);

describe('widget içerikleri', () => {
  test('8 widget için içerik ve geçerli adres üretilir', async () => {
    const ctx = await freshDb();
    try {
      const tl = await buildWidgetTimelines(ctx.db, T0);
      assert.equal(Object.keys(tl).length, 8);
      for (const { name } of WIDGETS) {
        const entries = tl[name];
        assert.ok(entries.length >= 1, name);
        assert.equal(entries[0].date.getTime(), T0, `${name} ilk girdi şimdiki an`);
        for (const e of entries) {
          assert.ok(e.props.title.trim(), `${name} başlık boş`);
          assert.ok(e.props.kicker.trim(), `${name} üst etiket boş`);
          assert.ok(e.props.url.startsWith('nuvio:///'), `${name} adresi: ${e.props.url}`);
          assert.ok(e.props.progress === -1 || (e.props.progress >= 0 && e.props.progress <= 1), `${name} ilerleme`);
        }
        // zaman çizelgesi artan sırada
        for (let i = 1; i < entries.length; i++) assert.ok(entries[i].date > entries[i - 1].date, `${name} sıralı`);
      }
    } finally {
      ctx.cleanup();
    }
  });

  test('günün bilgisi ana sayfadaki kartla aynıdır ve keşif ekranını açar', async () => {
    const ctx = await freshDb();
    try {
      const tl = await buildWidgetTimelines(ctx.db, T0);
      const fact = getFactOfTheDay(T0);
      assert.equal(tl.NuvioGununBilgisi[0].props.title, fact.title);
      assert.equal(pathOf(tl.NuvioGununBilgisi[0].props.url), routes.discover(fact.id));
      // ertesi günün girdisi ertesi günün bilgisidir
      const next = tl.NuvioGununBilgisi[1];
      assert.equal(next.props.title, getFactOfTheDay(next.date.getTime()).title);
    } finally {
      ctx.cleanup();
    }
  });

  test('rastgele kart günün bilgisini tekrarlamaz, görülmemişi tercih eder', () => {
    for (let h = 0; h < 24; h += 3) {
      const at = new Date(2026, 11, 1, h, 30).getTime();
      const card = randomFactCard(at, new Set());
      assert.notEqual(card.title, getFactOfTheDay(at).title);
    }
  });

  test('hedef ve seri gerçek kayıtlardan hesaplanır; gece yarısı hedef sıfırlanır', async () => {
    const ctx = await freshDb();
    try {
      let tl = await buildWidgetTimelines(ctx.db, T0);
      assert.equal(tl.NuvioSeri[0].props.big, '0');
      assert.equal(tl.NuvioHedef[0].props.progress, 0);

      const [card] = await ctx.db.getAllAsync<{ id: string }>('SELECT id FROM flashcards WHERE lesson_id IS NOT NULL LIMIT 3', []);
      await reviewCard(ctx.db, card.id, 'good', T0);
      tl = await buildWidgetTimelines(ctx.db, T0 + 1000);
      assert.equal(tl.NuvioSeri[0].props.big, '1');
      assert.ok(tl.NuvioHedef[0].props.progress > 0);
      // ertesi gün: hedef yeni günde 0'dan başlar, seri dünden sayılır
      const tomorrow = tl.NuvioHedef[1];
      assert.equal(tomorrow.props.progress, 0);
      assert.equal(tl.NuvioSeri[1].props.big, '1');
    } finally {
      ctx.cleanup();
    }
  });

  test('gizlilik: kişisel kartlar hafıza widget\'ında görünmez', async () => {
    const ctx = await freshDb();
    try {
      const custom = await createCustomCard(ctx.db, { front: 'GİZLİ-KİŞİSEL-NOT', back: 'x' }, T0);
      await reviewCard(ctx.db, custom.id, 'again', T0);
      const tl = await buildWidgetTimelines(ctx.db, T0 + 60_000);
      for (const e of tl.NuvioHafiza) assert.ok(!JSON.stringify(e.props).includes('GİZLİ-KİŞİSEL-NOT'));
    } finally {
      ctx.cleanup();
    }
  });

  test('günün sorusu teste, plan derse yönlendirir', async () => {
    const ctx = await freshDb();
    try {
      const tl = await buildWidgetTimelines(ctx.db, T0);
      assert.match(pathOf(tl.NuvioGununSorusu[0].props.url), /^\/test\/lesson/);
      assert.match(tl.NuvioGununSorusu[0].props.body, /^A\) /);
      assert.match(pathOf(tl.NuvioBugunNe[0].props.url), /^\/(ogren|calis|kesif)/);
      assert.ok(tl.NuvioGununKelimesi[0].props.title);
    } finally {
      ctx.cleanup();
    }
  });

  test('zaman yardımcıları', () => {
    const m = nextMidnights(T0, 3);
    assert.equal(m.length, 3);
    assert.equal(new Date(m[0]).getDate(), 2);
    assert.equal(new Date(m[0]).getHours(), 0);
    const s = nextSlots(T0, 2);
    assert.deepEqual(s.map((t) => new Date(t).getHours()), [12, 15]);
    assert.equal(link(routes.progress), 'nuvio:///ilerleme');
  });
});

describe('widget yapılandırması', () => {
  const app = JSON.parse(readFileSync(join(__dirname, '..', 'app.json'), 'utf8'));
  const plugins: unknown[] = app.expo.plugins;
  const idx = plugins.findIndex((p) => Array.isArray(p) && p[0] === 'expo-widgets');
  const cfg = (plugins[idx] as [string, { widgets: { name: string; displayName: string }[]; enableAndroid: boolean }])[1];

  test('app.json widget listesi servistekiyle birebir aynı', () => {
    assert.deepEqual(cfg.widgets.map((w) => [w.name, w.displayName]), WIDGETS.map((w) => [w.name, w.displayName]));
    assert.equal(cfg.enableAndroid, true);
  });

  test('Android dokunma eklentisi expo-widgets\'ten önce kayıtlı (sonra çalışsın diye)', () => {
    const links = plugins.indexOf('./plugins/withWidgetLinks');
    assert.ok(links >= 0 && links < idx);
  });

  test('uygulama şeması widget adresleriyle aynı', () => {
    assert.equal(`${app.expo.scheme}://`, WIDGET_SCHEME);
    assert.ok(link(routes.home).startsWith("nuvio:///"), "Android eklentisi nuvio:/// önekini arar");
  });
});
