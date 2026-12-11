/**
 * Ana ekran widget'larının içeriği.
 *
 * Bu dosya yalnızca veri üretir; widget'a gönderme işi src/widgets altında yapılır.
 * Her şey cihazdaki içerikten ve kullanıcının kendi kayıtlarından hesaplanır (internet gerekmez).
 * Gizlilik: kullanıcının kendi yazdığı kişisel kartlar widget'ta gösterilmez; yalnızca
 * uygulama içeriği, seri ve hedef sayıları görünür.
 */
import type { Db } from '@/db/types';
import { routes } from '@/navigation/routes';
import { FLASHCARD_COLS, toFlashcard, type FlashcardRow } from './content';
import { FACTS, getFactOfTheDay } from './discover';
import { getTodayPlan } from './plan';
import { getStreak } from './progress';
import { getSettings } from './settings';
import { localDay } from './text';

export const WIDGET_SCHEME = 'nuvio://';

export const WIDGETS = [
  { name: 'NuvioGununBilgisi', displayName: 'Günün Bilgisi', description: 'Her gün yeni, kaynaklı bir şaşırtıcı bilgi' },
  { name: 'NuvioRastgeleKultur', displayName: 'Rastgele Genel Kültür', description: 'Gün içinde değişen genel kültür kartı' },
  { name: 'NuvioGununKelimesi', displayName: 'Günün Kelimesi', description: 'Anlamı, okunuşu ve örnek cümlesiyle bir kelime' },
  { name: 'NuvioBugunNe', displayName: 'Bugün Ne Öğrenmeliyim?', description: 'Bugünkü planındaki sıradaki adım' },
  { name: 'NuvioSeri', displayName: 'Öğrenme Serim', description: 'Art arda çalıştığın gün sayısı' },
  { name: 'NuvioHedef', displayName: 'Günlük Hedefim', description: 'Bugünkü kart tekrar hedefine ne kadar yaklaştın' },
  { name: 'NuvioHafiza', displayName: 'Hafıza Egzersizi', description: 'Zamanı gelen bir kartı hatırlamayı dene' },
  { name: 'NuvioGununSorusu', displayName: 'Günün Sorusu', description: 'Her gün bir soru; dokununca testi aç' },
] as const;

export type WidgetName = (typeof WIDGETS)[number]['name'];

/** Bütün widget'ların paylaştığı düz veri biçimi (widget çalışma ortamına JSON olarak gider) */
export interface WidgetCard {
  /** Üst etiket: "GÜNÜN BİLGİSİ" */
  kicker: string;
  /** iOS SF Symbol adı */
  icon: string;
  title: string;
  /** Orta ve büyük boyutta görünür */
  body: string;
  /** Büyük boyutta görünür */
  extra: string;
  /** Alt satır: kaynak durumu ya da yönlendirme */
  footer: string;
  /** Dokununca açılacak adres: nuvio:///… */
  url: string;
  /** 0–1 arası ilerleme; yoksa -1 */
  progress: number;
  /** Büyük sayı (seri, hedef); yoksa boş */
  big: string;
}

export interface WidgetEntry {
  date: Date;
  props: WidgetCard;
}

/** Uygulama içi adresi (routes) widget'ın açacağı tam adrese çevirir: /kesif → nuvio:///kesif */
export const link = (href: unknown) => `${WIDGET_SCHEME}${String(href)}`;

function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ (ch.codePointAt(0) ?? 0), 16777619);
  return h >>> 0;
}

/** Bir sonraki yerel gece yarısı (ve sonrakiler) */
export function nextMidnights(now: number, count: number): number[] {
  const out: number[] = [];
  const d = new Date(now);
  for (let i = 1; i <= count; i++) {
    out.push(new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 0, 0, 5).getTime());
  }
  return out;
}

const truncate = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).trimEnd()}…`);

function factCard(kicker: string, icon: string, factId: string): WidgetCard {
  const f = FACTS.find((x) => x.id === factId) ?? FACTS[0];
  return {
    kicker,
    icon,
    title: f.title,
    body: truncate(f.hook, 140),
    extra: truncate(f.body, 220),
    footer: f.status === 'source_checked' ? 'Kaynak künyesi doğrulandı' : 'Taslak · editör incelemesi bekliyor',
    url: link(routes.discover(f.id)),
    progress: -1,
    big: '',
  };
}

export function factOfTheDayCard(at: number): WidgetCard {
  return factCard('GÜNÜN BİLGİSİ', 'lightbulb.fill', getFactOfTheDay(at).id);
}

/**
 * Rastgele genel kültür: 3 saatlik dilimlerde değişir. Önce kullanıcının henüz görmediği
 * kartlar seçilir; günün bilgisiyle aynı kart gösterilmez.
 */
export function randomFactCard(at: number, seenIds: Set<string>): WidgetCard {
  const slot = Math.floor(new Date(at).getHours() / 3);
  const today = getFactOfTheDay(at).id;
  let pool = FACTS.filter((f) => f.id !== today && !seenIds.has(f.id));
  if (!pool.length) pool = FACTS.filter((f) => f.id !== today);
  const f = pool[hash(`${localDay(at)}#${slot}`) % pool.length];
  return factCard('RASTGELE GENEL KÜLTÜR', 'sparkles', f.id);
}

/** 3 saatlik dilimlerin başlangıçları (gelecekteki) */
export function nextSlots(now: number, count: number): number[] {
  const d = new Date(now);
  const out: number[] = [];
  const startHour = Math.floor(d.getHours() / 3) * 3;
  for (let i = 1; i <= count; i++) {
    out.push(new Date(d.getFullYear(), d.getMonth(), d.getDate(), startHour + i * 3, 0, 5).getTime());
  }
  return out;
}

async function wordCard(db: Db, at: number): Promise<WidgetCard> {
  const rows = await db.getAllAsync<FlashcardRow & { lesson_title: string }>(
    `SELECT ${FLASHCARD_COLS}, l.title AS lesson_title FROM flashcards f
     JOIN lessons l ON l.id = f.lesson_id JOIN topics t ON t.id = l.topic_id
     WHERE t.category_id = 'languages' AND (f.phonetic IS NOT NULL OR f.example IS NOT NULL)
     ORDER BY f.id`,
    [],
  );
  if (!rows.length) {
    return { kicker: 'GÜNÜN KELİMESİ', icon: 'character.book.closed.fill', title: 'Kelime bulunamadı', body: 'Dil içerikleri yüklenince burada görünecek.', extra: '', footer: '', url: link(routes.category('languages')), progress: -1, big: '' };
  }
  const row = rows[hash(`word-${localDay(at)}`) % rows.length];
  const card = toFlashcard(row);
  return {
    kicker: 'GÜNÜN KELİMESİ',
    icon: 'character.book.closed.fill',
    title: card.front,
    body: [card.phonetic, card.back].filter(Boolean).join(' · '),
    extra: card.example ? `“${card.example}”` : '',
    footer: row.lesson_title,
    url: link(row.lesson_id ? routes.lesson(row.lesson_id) : routes.explore),
    progress: -1,
    big: '',
  };
}

async function planCard(db: Db, now: number): Promise<WidgetCard> {
  const plan = await getTodayPlan(db, now);
  const lessons = plan.items.filter((i) => i.kind === 'lesson');
  const ids = lessons.map((i) => (i.kind === 'lesson' ? i.lessonId : ''));
  const done = new Set<string>();
  if (ids.length) {
    const rows = await db.getAllAsync<{ lesson_id: string }>(
      `SELECT lesson_id FROM user_progress WHERE status = 'completed' AND lesson_id IN (${ids.map(() => '?').join(',')})`,
      ids,
    );
    for (const r of rows) done.add(r.lesson_id);
  }
  const next = lessons.find((i) => i.kind === 'lesson' && !done.has(i.lessonId));
  const review = plan.items.find((i) => i.kind === 'review');
  const total = plan.items.length;
  const finished = lessons.filter((i) => i.kind === 'lesson' && done.has(i.lessonId)).length;
  const base = { kicker: 'BUGÜN NE ÖĞRENMELİYİM?', icon: 'list.bullet.clipboard.fill', progress: total ? finished / total : -1, big: '' };
  if (next && next.kind === 'lesson') {
    return {
      ...base,
      title: next.title,
      body: `${next.minutes} dk · ${next.reason}`,
      extra: review && review.kind === 'review' ? `Ayrıca ${review.count} kart tekrarı seni bekliyor.` : '',
      footer: `Plan: ${finished}/${lessons.length} ders tamam`,
      url: link(routes.learn(next.lessonId)),
    };
  }
  if (review && review.kind === 'review') {
    return { ...base, title: `${review.count} kart tekrarı`, body: review.reason, extra: '', footer: 'Dersler tamam', url: link(routes.study({ type: 'due' })) };
  }
  return { ...base, title: 'Bugünkü plan tamam', body: 'İstersen yeni bir şey keşfet.', extra: '', footer: '', url: link(routes.discover()), progress: total ? 1 : -1 };
}

/** Yeni günün ilk anı için: plan uygulamada hesaplanır, widget yalnızca yönlendirir */
function newDayPlanCard(): WidgetCard {
  return { kicker: 'BUGÜN NE ÖĞRENMELİYİM?', icon: 'list.bullet.clipboard.fill', title: 'Yeni günün planı hazır', body: 'Planını görmek için dokun.', extra: '', footer: '', url: link(routes.home), progress: -1, big: '' };
}

async function cardsReviewedOn(db: Db, at: number): Promise<number> {
  const r = await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM learning_history WHERE event = 'card_review' AND day = ?", [localDay(at)]);
  return r?.n ?? 0;
}

async function streakCard(db: Db, at: number): Promise<WidgetCard> {
  const streak = await getStreak(db, at);
  const activeToday = (await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM learning_history WHERE event <> 'lesson_open' AND day = ?", [localDay(at)]))?.n ?? 0;
  return {
    kicker: 'ÖĞRENME SERİM',
    icon: 'flame.fill',
    title: streak === 0 ? 'Seriye bugün başla' : `${streak} gün art arda`,
    body: activeToday ? 'Bugün çalıştın, seri devam ediyor.' : streak ? 'Seriyi korumak için bugün küçük bir adım at.' : 'Bir kart tekrarı bile yeter.',
    extra: '',
    footer: '',
    url: link(routes.progress),
    progress: -1,
    big: String(streak),
  };
}

async function goalCard(db: Db, at: number, dailyGoal: number): Promise<WidgetCard> {
  const goal = Math.max(1, dailyGoal);
  const done = await cardsReviewedOn(db, at);
  return {
    kicker: 'GÜNLÜK HEDEFİM',
    icon: 'target',
    title: done >= goal ? 'Hedef tamam' : `${goal - done} kart kaldı`,
    body: `Bugün ${done}/${goal} kart tekrar edildi.`,
    extra: '',
    footer: '',
    url: link(routes.study({ type: 'due' })),
    progress: Math.min(1, done / goal),
    big: `${Math.min(done, 999)}/${goal}`,
  };
}

/** Hafıza egzersizi: zamanı gelen bir içerik kartını cevaba bakmadan hatırlamaya çalışmak (geri getirme) */
async function memoryCard(db: Db, at: number): Promise<WidgetCard> {
  const due = await db.getAllAsync<FlashcardRow>(
    `SELECT ${FLASHCARD_COLS} FROM card_reviews r JOIN flashcards f ON f.id = r.card_id
     WHERE r.due_at <= ? AND f.lesson_id IS NOT NULL ORDER BY r.box, r.due_at LIMIT 20`,
    [at],
  );
  const base = { kicker: 'HAFIZA EGZERSİZİ', icon: 'brain.head.profile', progress: -1, big: '' };
  if (due.length) {
    const card = toFlashcard(due[hash(`mem-${localDay(at)}`) % due.length]);
    return {
      ...base,
      title: card.front,
      body: 'Cevabı aklından söyle, sonra dokunup kontrol et.',
      extra: due.length > 1 ? `Zamanı gelen ${due.length} kart var.` : '',
      footer: 'Geri getirme alıştırması',
      url: link(routes.study({ type: 'due' })),
    };
  }
  return {
    ...base,
    title: 'Tekrar zamanı gelen kart yok',
    body: 'Bir dersi bitirdiğinde kartları burada hatırlama sırasına girer.',
    extra: '',
    footer: '',
    url: link(routes.myCards),
  };
}

async function questionCard(db: Db, at: number): Promise<WidgetCard> {
  const rows = await db.getAllAsync<{ id: string; lesson_id: string; prompt: string; choices_json: string }>(
    `SELECT q.id, q.lesson_id, q.prompt, q.choices_json FROM questions q
     JOIN lessons l ON l.id = q.lesson_id JOIN topics t ON t.id = l.topic_id JOIN categories c ON c.id = t.category_id
     WHERE c.archived = 0 ORDER BY q.id`,
    [],
  );
  if (!rows.length) {
    return { kicker: 'GÜNÜN SORUSU', icon: 'questionmark.circle.fill', title: 'Soru bulunamadı', body: '', extra: '', footer: '', url: link(routes.home), progress: -1, big: '' };
  }
  const q = rows[hash(`q-${localDay(at)}`) % rows.length];
  const choices = JSON.parse(q.choices_json) as string[];
  return {
    kicker: 'GÜNÜN SORUSU',
    icon: 'questionmark.circle.fill',
    title: truncate(q.prompt, 120),
    body: choices.map((c, i) => `${'ABCD'[i] ?? i + 1}) ${c}`).join('\n'),
    extra: '',
    footer: 'Cevaplamak için dokun',
    url: link(routes.quiz({ type: 'lesson', id: q.lesson_id })),
    progress: -1,
    big: '',
  };
}

/**
 * Her widget için zaman çizelgesi: şimdiki içerik + gelecekteki gün/dilim başlangıçları.
 * iOS bu girdileri uygulama açılmadan sırayla gösterir; Android yalnızca ilk girdiyi kullanır
 * (Android'de içerik uygulama her açılıp kapandığında yenilenir).
 */
export async function buildWidgetTimelines(db: Db, now: number = Date.now(), days = 3): Promise<Record<WidgetName, WidgetEntry[]>> {
  const settings = await getSettings(db);
  const seen = new Set((await db.getAllAsync<{ fact_id: string }>('SELECT fact_id FROM fact_views', [])).map((r) => r.fact_id));
  const midnights = nextMidnights(now, days);
  const times = [now, ...midnights];
  const slots = [now, ...nextSlots(now, days * 8)];

  const each = async (fn: (at: number) => Promise<WidgetCard> | WidgetCard, at: number[] = times): Promise<WidgetEntry[]> => {
    const out: WidgetEntry[] = [];
    for (const t of at) out.push({ date: new Date(t), props: await fn(t) });
    return out;
  };

  return {
    NuvioGununBilgisi: await each(factOfTheDayCard),
    NuvioRastgeleKultur: await each((t) => randomFactCard(t, seen), slots),
    NuvioGununKelimesi: await each((t) => wordCard(db, t)),
    NuvioBugunNe: [{ date: new Date(now), props: await planCard(db, now) }, ...midnights.map((t) => ({ date: new Date(t), props: newDayPlanCard() }))],
    NuvioSeri: await each((t) => streakCard(db, t)),
    NuvioHedef: await each((t) => goalCard(db, t, settings.dailyGoal)),
    NuvioHafiza: await each((t) => memoryCard(db, t)),
    NuvioGununSorusu: await each((t) => questionCard(db, t)),
  };
}
