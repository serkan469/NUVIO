/**
 * Trend hattı (scripts/trends): anahtarsız çalışmama, telif ve doğruluk kuralları.
 * Buradaki API yanıtı yalnızca TEST ÖRNEĞİDİR (gerçek trend verisi değildir); ağa çıkılmaz.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { CANDIDATE_WARNINGS, fetchYouTubeCandidates, MissingApiKeyError, toCandidates } from '../scripts/trends/youtube';

const FIXTURE = {
  items: [
    {
      id: 'TEST_VIDEO_1',
      snippet: { title: 'Test başlığı', channelTitle: 'Test kanalı', publishedAt: '2026-12-01T00:00:00Z', categoryId: '27', description: 'KOPYALANMAMALI' },
      statistics: { viewCount: '1234' },
    },
    { id: 'TEST_VIDEO_2', snippet: { title: 'İkinci test', categoryId: '28' } },
    { id: '', snippet: { title: 'kimliksiz' } },
  ],
};

function fakeFetch(calls: string[]): typeof fetch {
  return (async (url: string) => {
    calls.push(url);
    return { ok: true, status: 200, json: async () => FIXTURE } as Response;
  }) as unknown as typeof fetch;
}

describe('YouTube trend adayları', () => {
  test('anahtar yoksa çalışmaz ve ağa çıkmaz (sahte veri yok)', async () => {
    const calls: string[] = [];
    await assert.rejects(fetchYouTubeCandidates({ apiKey: undefined, fetchImpl: fakeFetch(calls) }), MissingApiKeyError);
    assert.equal(calls.length, 0);
  });

  test('yalnızca resmi API uç noktası kullanılır', async () => {
    const calls: string[] = [];
    await fetchYouTubeCandidates({ apiKey: 'TEST', fetchImpl: fakeFetch(calls), categoryIds: ['27'] });
    assert.equal(calls.length, 1);
    assert.ok(calls[0].startsWith('https://www.googleapis.com/youtube/v3/videos?'));
    assert.match(calls[0], /chart=mostPopular/);
  });

  test('açıklama kopyalanmaz; her aday editör incelemesi bekler ve uyarı taşır', () => {
    const c = toCandidates(FIXTURE.items, new Date(2026, 11, 1));
    assert.equal(c.length, 2);
    assert.ok(!JSON.stringify(c).includes('KOPYALANMAMALI'));
    for (const x of c) {
      assert.equal(x.status, 'editor_review');
      assert.equal(x.editor.decision, null);
      assert.deepEqual(x.warnings, CANDIDATE_WARNINGS);
    }
    assert.equal(c[0].viewCount, 1234);
    assert.equal(c[1].viewCount, null);
    assert.equal(c[0].suggestedArea, 'bilim');
  });

  test('aynı video iki kategoride gelirse bir kez yazılır', async () => {
    const c = await fetchYouTubeCandidates({ apiKey: 'TEST', fetchImpl: fakeFetch([]), categoryIds: ['27', '28'] });
    assert.equal(c.length, 2);
  });

  test('mobil uygulama trend betiğini ve API anahtarını içermez', () => {
    const app = JSON.stringify(JSON.parse(readFileSync(join(__dirname, '..', 'app.json'), 'utf8')));
    assert.ok(!/YOUTUBE|googleapis/i.test(app));
  });

  test('uygulama kaynak kodu (src) trend anahtarına ya da betiğine başvurmaz', () => {
    const walk = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
    for (const f of walk(join(__dirname, '..', 'src'))) {
      if (!/\.(ts|tsx|json)$/.test(f)) continue;
      assert.ok(!/YOUTUBE_API_KEY|youtube\/v3|scripts\/trends/.test(readFileSync(f, 'utf8')), f);
    }
  });
});
