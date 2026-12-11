/**
 * Genel Kültür keşfi: rastgele ama kişiselleşen, aynı oturumda tekrar etmeyen keşif kartları.
 *
 * Seçim kuralları:
 * 1. Daha önce hiç görülmemiş kartlar önceliklidir; hepsi görüldüyse en uzun süredir görülmeyenler.
 * 2. "Daha fazla böyle" denen ya da beğenilen alanların ağırlığı artar; "ilgimi çekmedi" denenlerinki azalır.
 *    Hiçbir alan tamamen dışlanmaz (keşif hissi korunur).
 * 3. Aynı oturumda gösterilen kartlar (exclude) tekrar seçilmez.
 */
import factsJson from '@/data/facts.json';
import type { Db } from '@/db/types';
import type { Fact, FactArea } from '@/types/learning';
import { localDay } from './text';

export const FACTS = factsJson as unknown as Fact[];
const FACT_BY_ID = new Map(FACTS.map((f) => [f.id, f]));

export function getFact(id: string): Fact | null {
  return FACT_BY_ID.get(id) ?? null;
}

export type FactReaction = 'like' | 'more' | 'dislike';

interface ViewRow {
  fact_id: string;
  last_seen_at: number;
  times: number;
  reaction: FactReaction | null;
}

async function getViews(db: Db): Promise<Map<string, ViewRow>> {
  const rows = await db.getAllAsync<ViewRow>('SELECT fact_id, last_seen_at, times, reaction FROM fact_views', []);
  return new Map(rows.map((r) => [r.fact_id, r]));
}

/** Alan ağırlıkları: beğeni/daha fazla → artar, ilgimi çekmedi → azalır (en az 0.25) */
export function areaWeights(views: Map<string, Pick<ViewRow, 'reaction'>>): Map<FactArea, number> {
  const w = new Map<FactArea, number>();
  for (const [id, v] of views) {
    const f = FACT_BY_ID.get(id);
    if (!f || !v.reaction) continue;
    const delta = v.reaction === 'more' ? 1 : v.reaction === 'like' ? 0.5 : -0.5;
    w.set(f.area, (w.get(f.area) ?? 1) + delta);
  }
  for (const [k, v] of w) w.set(k, Math.min(4, Math.max(0.25, v)));
  return w;
}

/** Saf seçim fonksiyonu (testlerde doğrudan kullanılır) */
export function chooseFact(
  facts: Fact[],
  views: Map<string, Pick<ViewRow, 'last_seen_at' | 'reaction'>>,
  options: { exclude?: Set<string>; area?: FactArea; random?: () => number } = {},
): Fact | null {
  const rand = options.random ?? Math.random;
  let pool = facts.filter((f) => !options.exclude?.has(f.id) && (!options.area || f.area === options.area));
  if (!pool.length && options.area) pool = facts.filter((f) => !options.exclude?.has(f.id));
  if (!pool.length) return null;
  const unseen = pool.filter((f) => !views.has(f.id));
  if (unseen.length) pool = unseen;
  else {
    // Hepsi görüldü: en eski görülen yarıdan seç
    pool = pool.slice().sort((a, b) => (views.get(a.id)?.last_seen_at ?? 0) - (views.get(b.id)?.last_seen_at ?? 0));
    pool = pool.slice(0, Math.max(1, Math.ceil(pool.length / 2)));
  }
  const weights = areaWeights(views);
  const total = pool.reduce((s, f) => s + (weights.get(f.area) ?? 1), 0);
  let r = rand() * total;
  for (const f of pool) {
    r -= weights.get(f.area) ?? 1;
    if (r <= 0) return f;
  }
  return pool[pool.length - 1];
}

export async function nextFact(db: Db, options: { exclude?: Set<string>; area?: FactArea } = {}): Promise<Fact | null> {
  return chooseFact(FACTS, await getViews(db), options);
}

export async function recordFactView(db: Db, factId: string, now: number = Date.now()): Promise<void> {
  await db.runAsync(
    `INSERT INTO fact_views (fact_id, first_seen_at, last_seen_at, times) VALUES (?, ?, ?, 1)
     ON CONFLICT(fact_id) DO UPDATE SET last_seen_at = excluded.last_seen_at, times = fact_views.times + 1`,
    [factId, now, now],
  );
}

export async function setFactReaction(db: Db, factId: string, reaction: FactReaction | null, now: number = Date.now()): Promise<void> {
  await recordFactView(db, factId, now);
  await db.runAsync('UPDATE fact_views SET reaction = ? WHERE fact_id = ?', [reaction, factId]);
}

export async function recordFactAnswer(db: Db, factId: string, correct: boolean, now: number = Date.now()): Promise<void> {
  await recordFactView(db, factId, now);
  await db.runAsync('UPDATE fact_views SET answered_correct = ? WHERE fact_id = ?', [correct ? 1 : 0, factId]);
}

export async function getFactReaction(db: Db, factId: string): Promise<FactReaction | null> {
  return (await db.getFirstAsync<{ reaction: FactReaction | null }>('SELECT reaction FROM fact_views WHERE fact_id = ?', [factId]))?.reaction ?? null;
}

export async function getSeenFactCount(db: Db): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM fact_views', []))?.n ?? 0;
}

function dayHash(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ (ch.codePointAt(0) ?? 0), 16777619);
  return h >>> 0;
}

/** Günün şaşırtıcı bilgisi: gün boyunca aynı kalır (ana sayfa ve widget aynı kartı gösterir) */
export function getFactOfTheDay(now: number = Date.now()): Fact {
  const pool = FACTS.filter((f) => f.format !== 'onthisday');
  return pool[dayHash(localDay(now)) % pool.length];
}

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export function formatDayMonth(mmdd: string): string {
  const [m, d] = mmdd.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

/**
 * Tarihte bugün. Bugüne denk gelen kart yoksa en yakın tarihli kart, tarihi açıkça yazılarak gösterilir
 * ("Tarihte bugün" diye sunulmaz).
 */
export function getOnThisDay(now: number = Date.now()): { fact: Fact; exact: boolean; label: string } | null {
  const dated = FACTS.filter((f) => f.format === 'onthisday' && f.date);
  if (!dated.length) return null;
  const today = new Date(now);
  const year = today.getFullYear();
  const startOfToday = new Date(year, today.getMonth(), today.getDate()).getTime();
  let best: { fact: Fact; diff: number } | null = null;
  for (const f of dated) {
    const [m, d] = (f.date as string).split('-').map(Number);
    // Bu yılın, geçen yılın ve gelecek yılın aynı günü arasından en yakını
    for (const y of [year - 1, year, year + 1]) {
      const diff = Math.round((new Date(y, m - 1, d).getTime() - startOfToday) / 86400000);
      if (!best || Math.abs(diff) < Math.abs(best.diff)) best = { fact: f, diff };
    }
  }
  if (!best) return null;
  const when = formatDayMonth(best.fact.date as string);
  if (best.diff === 0) return { fact: best.fact, exact: true, label: `Tarihte bugün · ${when}` };
  const rel = best.diff < 0 ? `${-best.diff} gün önce` : `${best.diff} gün sonra`;
  return { fact: best.fact, exact: false, label: `Tarihten · ${when} (${rel})` };
}
