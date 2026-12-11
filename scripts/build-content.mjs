#!/usr/bin/env node
/**
 * İçerik derleyici: content-src/ (elle yazılan dersler + taksonomi) ile yerel uygulamaların
 * deste dosyalarını (content-src/decks; LEXICON native uygulamasındaki destelerin kopyası) birleştirip src/data/*.json üretir.
 *
 *   npm run content          → üret
 *   npm run content -- --check → yalnızca doğrula, dosya yazma (CI / test için)
 *
 * Üretilen her kayıt tek bir yerde bulunur; ilişkiler ID ile kurulur
 * (category ← topic ← lesson ← flashcard / question).
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, DECK_MAP, TOPICS } from '../content-src/taxonomy.mjs';
import languages from '../content-src/lessons/languages.mjs';
import technology from '../content-src/lessons/technology.mjs';
import culture from '../content-src/lessons/culture.mjs';
import growth from '../content-src/lessons/growth.mjs';
import mind from '../content-src/lessons/mind.mjs';
import psychology from '../content-src/lessons/psychology.mjs';
import philosophy from '../content-src/lessons/philosophy.mjs';
import { SOURCES } from '../content-src/sources.mjs';
import { COMPONENT_METHOD, METHODS } from '../content-src/methods.mjs';
import { ACTIVITIES } from '../content-src/activities.mjs';
import { FACTS } from '../content-src/facts.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DECKS_DIR = join(ROOT, 'content-src', 'decks');
const OUT = join(ROOT, 'src', 'data');
const CHECK_ONLY = process.argv.includes('--check');
const LEVELS = ['beginner', 'intermediate', 'advanced'];
const LESSON_SIZE = 10;
/** İçerik yaşam döngüsü (docs/ICERIK_DOGRULAMA.md). Sıra önemlidir. */
const STATUSES = ['draft', 'source_checked', 'fact_checked', 'editor_review', 'approved', 'published', 'needs_update', 'rejected'];
/** İnsan incelemesi gerektiren durumlar: bunlar için lesson.review { reviewer, date } zorunludur */
const HUMAN_STATUSES = new Set(['fact_checked', 'editor_review', 'approved', 'published']);
const SOURCE_CHECKS_FILE = join(ROOT, 'content-src', 'source-checks.json');
const sourceChecks = existsSync(SOURCE_CHECKS_FILE) ? JSON.parse(readFileSync(SOURCE_CHECKS_FILE, 'utf8')) : {};

// ---------- yardımcılar ----------
function hashSeed(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
}
/** Tekrarlanabilir rastgelelik (aynı girdi → aynı soru seçenekleri) */
function rng(seedText) {
  let a = hashSeed(seedText);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(list, rand) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const norm = (s) => s.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** Seçeneklerde cevabı ele veren parantez içini kaldır: "Dış ağ (extranet)" → "Dış ağ" */
const plainTr = (s) => s.replace(/\s*\([^)]*\)/g, '').trim() || s;
/** Tanım içinde terimin kendisi geçiyorsa gizle (cevabı ele vermesin) */
const maskTerm = (text, term) =>
  text.replace(new RegExp(`(?<![\\p{L}\\p{N}])${term.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'giu'), '…');
const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- çıktı ----------
const categories = CATEGORIES.map((c, i) => ({ ...c, archived: Boolean(c.archived), order: i + 1 }));
const sources = SOURCES.map((src) => ({ ...src, check: sourceChecks[src.id]?.status ?? 'unchecked' }));
const topics = TOPICS.map((t, i) => ({ ...t, order: i + 1 }));
const lessons = [];
const flashcards = [];
const questions = [];

// 1) Elle yazılan dersler
for (const L of [...mind, ...languages, ...culture, ...psychology, ...philosophy, ...growth, ...technology]) {
  lessons.push({
    id: L.id,
    topicId: L.topic,
    title: L.title,
    summary: L.summary,
    level: L.level,
    minutes: L.minutes,
    source: 'original',
    contentStatus: L.status ?? 'draft',
    origin: 'ai_draft',
    objective: L.objective ?? '',
    sourceIds: L.sources ?? [],
    ...(L.review ? { review: L.review } : {}),
    sections: L.sections.map(([heading, body]) => ({ heading, body })),
    examples: L.examples ?? [],
  });
  L.cards.forEach(([front, back, detail, example], i) => {
    flashcards.push({
      id: `${L.id}-c${i + 1}`,
      lessonId: L.id,
      front,
      back,
      ...(detail ? { detail } : {}),
      ...(example ? { example } : {}),
    });
  });
  L.questions.forEach(([prompt, choices, answerIndex, explanation], i) => {
    questions.push({ id: `${L.id}-q${i + 1}`, lessonId: L.id, prompt, choices, answerIndex, explanation });
  });
}

// 2) Yerel uygulama destelerinden terim dersleri
const deckIndex = JSON.parse(readFileSync(join(DECKS_DIR, 'index.json'), 'utf8'));
let deckTermCount = 0;
for (const [deckId, topicMap] of Object.entries(DECK_MAP)) {
  const meta = deckIndex.find((d) => d.id === deckId);
  if (!meta) throw new Error(`Deste index.json içinde yok: ${deckId}`);
  const cards = JSON.parse(readFileSync(join(DECKS_DIR, `${meta.file}.json`), 'utf8'));
  deckTermCount += cards.length;

  const groups = new Map();
  for (const c of cards) {
    if (!topicMap[c.topic]) throw new Error(`${deckId}: "${c.topic}" konusu DECK_MAP içinde eşlenmemiş`);
    if (!groups.has(c.topic)) groups.set(c.topic, []);
    groups.get(c.topic).push(c);
  }

  for (const [deckTopic, list] of groups) {
    const [topicId, label, level] = topicMap[deckTopic];
    const parts = Math.ceil(list.length / LESSON_SIZE);
    const size = Math.ceil(list.length / parts);
    for (let p = 0; p < parts; p++) {
      const chunk = list.slice(p * size, (p + 1) * size);
      const lessonId = `deck-${deckId}-${slug(deckTopic)}-${p + 1}`;
      const preview = chunk.slice(0, 3).map((c) => c.en).join(', ');
      lessons.push({
        id: lessonId,
        topicId,
        title: parts > 1 ? `${label} ${p + 1}` : label,
        summary: `${chunk.length} terim: ${preview}${chunk.length > 3 ? '…' : ''}`,
        level,
        minutes: Math.max(2, Math.ceil(chunk.length * 0.5)),
        source: `deck:${deckId}`,
        contentStatus: 'draft',
        origin: 'deck',
        objective: `${label} alanındaki ${chunk.length} İngilizce terimi tanıyıp Türkçe karşılığıyla eşleştirebilmek.`,
        sourceIds: [],
        sections: [
          {
            heading: 'Bu derste',
            body: `"${meta.title}" destesinin ${label.toLocaleLowerCase('tr')} bölümünden ${chunk.length} İngilizce terim. Her kartta Türkçe karşılık, kısa tanım, telaffuz ve örnek cümle bulunur.`,
          },
          {
            heading: 'Nasıl çalışmalı?',
            body: 'Önce kartları çevirerek terimlere göz at, ardından "Kartlarla çalış" ile kendini sına. Bilmediğin kartlar tekrar listene eklenir. Son olarak testi çözerek öğrendiklerini pekiştir.',
          },
        ],
        examples: chunk.filter((c) => c.ex).slice(0, 2).map((c) => `${c.en}: ${c.ex}`),
      });
      for (const c of chunk) {
        const detail = [c.full, c.def].filter(Boolean).join(' — ');
        flashcards.push({
          id: c.id,
          lessonId,
          front: c.en,
          back: c.tr,
          ...(detail ? { detail } : {}),
          ...(c.ipa ? { phonetic: c.ipa } : {}),
          ...(c.ex ? { example: c.ex } : {}),
        });
      }
      // Sorular: terimin Türkçe karşılığı / tanımdan terim. Çeldiriciler aynı desteden seçilir.
      chunk.forEach((c, i) => {
        const rand = rng(c.id);
        // Türkçe karşılık terimin kendisini içeriyorsa ("Scrum" → "Scrum") tanım sorusuna geç
        const tr = norm(plainTr(c.tr));
        const giveaway = tr.includes(norm(c.en)) || norm(c.en).includes(tr);
        if (giveaway && !c.def) return;
        const byDef = Boolean(c.def) && (i % 2 === 1 || giveaway);
        const answer = byDef ? c.en : plainTr(c.tr);
        const pool = cards.filter((o) => o.id !== c.id).map((o) => (byDef ? o.en : plainTr(o.tr)));
        const seen = new Set([norm(answer)]);
        const distractors = [];
        for (const cand of shuffle(pool, rand)) {
          const k = norm(cand);
          if (!k || seen.has(k)) continue;
          // Aynı anlamı paylaşan (ör. "Ağ" / "Ağ (network)") seçenekleri ele
          if (k.includes(norm(answer)) || norm(answer).includes(k)) continue;
          seen.add(k);
          distractors.push(cand);
          if (distractors.length === 3) break;
        }
        if (distractors.length < 3) return;
        const choices = shuffle([answer, ...distractors], rand);
        questions.push({
          id: `${c.id}-q`,
          lessonId,
          prompt: byDef ? `Hangi terim bu tanıma uyar? “${maskTerm(c.def, c.en)}”` : `“${c.en}” teriminin Türkçe karşılığı hangisidir?`,
          choices,
          answerIndex: choices.indexOf(answer),
          explanation: `${c.en} = ${c.tr}${c.def ? `. ${c.def}` : ''}`,
        });
      });
    }
  }
}

// ---------- sıralama ----------
const topicOrder = new Map(topics.map((t) => [t.id, t.order]));
lessons.forEach((l, i) => (l.order = i + 1));
lessons.sort((a, b) => topicOrder.get(a.topicId) - topicOrder.get(b.topicId) || a.order - b.order);
lessons.forEach((l, i) => (l.order = i + 1));

// ---------- doğrulama ----------
const errors = [];
const ids = new Set();
for (const [kind, list] of Object.entries({ categories, topics, lessons, flashcards, questions, sources })) {
  for (const item of list) {
    const key = `${kind}:${item.id}`;
    if (!item.id) errors.push(`${kind}: id eksik`);
    if (ids.has(key)) errors.push(`Yinelenen id: ${key}`);
    ids.add(key);
  }
}
const catIds = new Set(categories.map((c) => c.id));
const topicIds = new Set(topics.map((t) => t.id));
const lessonIds = new Set(lessons.map((l) => l.id));
const flashIds = new Set();
for (const f of flashcards) {
  if (flashIds.has(f.id)) errors.push(`Yinelenen kart id: ${f.id}`);
  flashIds.add(f.id);
}
for (const t of topics) if (!catIds.has(t.categoryId)) errors.push(`Konu ${t.id}: kategori yok (${t.categoryId})`);
for (const l of lessons) {
  if (!topicIds.has(l.topicId)) errors.push(`Ders ${l.id}: konu yok (${l.topicId})`);
  if (!LEVELS.includes(l.level)) errors.push(`Ders ${l.id}: geçersiz seviye ${l.level}`);
  if (!(l.minutes > 0)) errors.push(`Ders ${l.id}: süre yok`);
  if (!l.sections.length) errors.push(`Ders ${l.id}: açıklama bölümü yok`);
}
const sourceById = new Map(sources.map((x) => [x.id, x]));
for (const src of sources) {
  if (!src.title || !src.type || !src.usage) errors.push(`Kaynak ${src.id}: başlık/tür/kullanım eksik`);
  if (!src.doi && !src.url && src.type !== 'book' && src.type !== 'journal_article') errors.push(`Kaynak ${src.id}: DOI ya da URL gerekli`);
  if (!['reference_only', 'reuse_allowed'].includes(src.usage)) errors.push(`Kaynak ${src.id}: geçersiz kullanım kararı`);
}
for (const l of lessons) {
  if (!STATUSES.includes(l.contentStatus)) errors.push(`Ders ${l.id}: geçersiz durum ${l.contentStatus}`);
  for (const sid of l.sourceIds) if (!sourceById.has(sid)) errors.push(`Ders ${l.id}: bilinmeyen kaynak ${sid}`);
  // Kural: AI taslağı insan incelemesi olmadan yayın durumlarına geçemez
  if (HUMAN_STATUSES.has(l.contentStatus) && !(l.review?.reviewer && l.review?.date)) errors.push(`Ders ${l.id}: ${l.contentStatus} için editör incelemesi (review) kaydı gerekli`);
  // Kural: 'source_checked' ve üstü için tüm kaynaklar denetimden geçmiş olmalı
  if (l.contentStatus !== 'draft' && l.contentStatus !== 'rejected') {
    if (!l.sourceIds.length) errors.push(`Ders ${l.id}: ${l.contentStatus} durumunda en az bir kaynak gerekli`);
    for (const sid of l.sourceIds) {
      if (sourceChecks[sid]?.status !== 'passed') errors.push(`Ders ${l.id}: kaynak ${sid} denetimden geçmedi (${sourceChecks[sid]?.status ?? 'denetlenmedi'})`);
    }
  }
  if (l.origin === 'ai_draft' && l.contentStatus !== 'draft' && !l.objective) errors.push(`Ders ${l.id}: öğrenme hedefi eksik`);
}
const visibleCats = categories.filter((c) => !c.archived);
if (visibleCats.length !== 6) errors.push(`Ana kategori sayısı 6 olmalı (şu an ${visibleCats.length})`);
for (const banned of ['bilim ve keşif', 'strateji ve taktik']) {
  if (visibleCats.some((c) => c.title.toLocaleLowerCase('tr').includes(banned))) errors.push(`Yasak ana kategori: ${banned}`);
}
for (const f of flashcards) {
  if (!lessonIds.has(f.lessonId)) errors.push(`Kart ${f.id}: ders yok`);
  if (!f.front?.trim() || !f.back?.trim()) errors.push(`Kart ${f.id}: ön/arka yüz boş`);
}
for (const q of questions) {
  if (!lessonIds.has(q.lessonId)) errors.push(`Soru ${q.id}: ders yok`);
  if (q.choices.length < 2) errors.push(`Soru ${q.id}: en az 2 seçenek gerekli`);
  if (!(q.answerIndex >= 0 && q.answerIndex < q.choices.length)) errors.push(`Soru ${q.id}: doğru cevap sırası geçersiz`);
  if (new Set(q.choices.map(norm)).size !== q.choices.length) errors.push(`Soru ${q.id}: tekrarlanan seçenek`);
  if (!q.explanation) errors.push(`Soru ${q.id}: açıklama yok`);
}
for (const c of categories) if (!topics.some((t) => t.categoryId === c.id)) errors.push(`Kategori ${c.id}: alt konu yok`);
for (const t of topics) if (!lessons.some((l) => l.topicId === t.id)) errors.push(`Konu ${t.id}: ders yok`);
for (const l of lessons) {
  if (!flashcards.some((f) => f.lessonId === l.id)) errors.push(`Ders ${l.id}: kart yok`);
  if (!questions.some((q) => q.lessonId === l.id)) errors.push(`Ders ${l.id}: soru yok`);
}
const deckLessonIds = new Set(lessons.filter((l) => l.source.startsWith('deck:')).map((l) => l.id));
const deckCards = flashcards.filter((f) => deckLessonIds.has(f.lessonId)).length;
if (deckCards !== deckTermCount) errors.push(`Deste terimi kayboldu: ${deckCards}/${deckTermCount}`);

// ---------- öğrenme yöntemleri, etkinlikler, keşif kartları ----------
const EVIDENCE = ['strong', 'moderate', 'limited'];
const methods = METHODS.map((m, i) => ({ ...m, order: i + 1 }));
const methodIds = new Set(methods.map((m) => m.id));
for (const m of methods) {
  for (const k of ['id', 'letter', 'title', 'how', 'purpose', 'application', 'evidenceNote', 'icon']) if (!m[k]) errors.push(`Yöntem ${m.id}: ${k} eksik`);
  if (!EVIDENCE.includes(m.evidence)) errors.push(`Yöntem ${m.id}: geçersiz kanıt düzeyi ${m.evidence}`);
  for (const sid of m.sourceIds) if (!sourceById.has(sid)) errors.push(`Yöntem ${m.id}: bilinmeyen kaynak ${sid}`);
  if (m.evidence !== 'limited' && !m.sourceIds.length) errors.push(`Yöntem ${m.id}: '${m.evidence}' kanıt düzeyi için kaynak gerekli`);
}
if (new Set(methods.map((m) => m.id)).size !== methods.length) errors.push('Yinelenen yöntem id');

const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const isStrList = (v, min = 1) => Array.isArray(v) && v.length >= min && v.every(isStr);
/** Etkileşim türüne göre zorunlu alanlar */
const ACTIVITY_SCHEMA = {
  recall: (a) => isStr(a.prompt) && isStr(a.answer),
  predict: (a) => isStr(a.question) && isStrList(a.options, 2) && a.answerIndex >= 0 && a.answerIndex < a.options.length && isStr(a.reveal),
  memory: (a) => isStr(a.prompt) && isStrList(a.items, 3) && a.seconds > 0,
  analogy: (a) => isStr(a.concept) && isStr(a.analogy) && isStr(a.limit),
  story: (a) => isStr(a.title) && isStr(a.text),
  order: (a) => isStr(a.prompt) && isStrList(a.items, 3) && new Set(a.items).size === a.items.length,
  feynman: (a) => isStr(a.prompt) && isStrList(a.keywords, 2) && isStr(a.hint) && isStr(a.simpler),
  attention: (a) => isStr(a.prompt) && isStr(a.target) && isStrList(a.distractors, 1) && a.count > 0 && a.size > a.count && a.seconds > 0,
  scenario: (a) => isStr(a.situation) && Array.isArray(a.options) && a.options.length >= 2 && a.options.every((o) => isStr(o.text) && isStr(o.feedback) && (o.best === true || o.best === false || o.best === null)) && (a.options.every((o) => o.best === null) ? isStr(a.note) : a.options.some((o) => o.best === true)),
  compare: (a) => isStr(a.left) && isStr(a.right) && Array.isArray(a.rows) && a.rows.length >= 2 && a.rows.every((r) => isStrList(r) && r.length === 3),
  match: (a) => isStr(a.prompt) && Array.isArray(a.pairs) && a.pairs.length >= 2 && a.pairs.every((p) => isStrList(p) && p.length === 2) && new Set(a.pairs.map((p) => p[0])).size === a.pairs.length,
  fill: (a) => isStr(a.sentence) && a.sentence.split('___').length === 2 && isStrList(a.options, 2) && a.options.includes(a.answer) && isStr(a.explain),
  mindmap: (a) => isStr(a.center) && Array.isArray(a.branches) && a.branches.length >= 2 && a.branches.every((b) => isStr(b[0]) && isStrList(b[1])),
  timeline: (a) => isStr(a.title) && Array.isArray(a.events) && a.events.length >= 2 && a.events.every((e) => isStrList(e) && e.length === 2),
  listen: (a) => isStr(a.text) && /^[a-z]{2}-[A-Z]{2}$/.test(a.lang ?? '') && isStr(a.translation),
  dialog: (a) => isStr(a.title) && Array.isArray(a.lines) && a.lines.filter((l) => l[1] === '___').length === 1 && isStrList(a.options, 2) && a.answerIndex >= 0 && a.answerIndex < a.options.length && isStr(a.explain),
  socratic: (a) => isStrList(a.questions, 2),
};
const activities = [];
for (const [lessonId, list] of Object.entries(ACTIVITIES)) {
  if (!lessonIds.has(lessonId)) errors.push(`Etkinlik: bilinmeyen ders ${lessonId}`);
  list.forEach((a, i) => {
    const id = `${lessonId}-a${i + 1}`;
    const check = ACTIVITY_SCHEMA[a.type];
    if (!check) return errors.push(`Etkinlik ${id}: bilinmeyen tür ${a.type}`);
    if (!check(a)) errors.push(`Etkinlik ${id} (${a.type}): zorunlu alanlar eksik ya da hatalı`);
    const method = a.method ?? COMPONENT_METHOD[a.type];
    if (!methodIds.has(method)) errors.push(`Etkinlik ${id}: yöntem bulunamadı (${method})`);
    activities.push({ id, lessonId, order: i + 1, method, ...a });
  });
}

const FACT_AREAS = ['history', 'geography', 'science', 'space', 'body', 'animals', 'technology', 'psychology', 'art', 'literature', 'archaeology', 'cultures', 'inventions', 'daily', 'surprising'];
const FACT_FORMATS = ['didyouknow', 'why', 'truefalse', 'oneminute', 'world', 'onthisday', 'compare', 'question', 'visual'];
const facts = FACTS.map((f) => ({ ...f, sourceIds: f.sourceIds ?? [] }));
const factTitles = new Set();
for (const f of facts) {
  if (!f.id?.startsWith('fact-')) errors.push(`Keşif kartı ${f.id}: id 'fact-' ile başlamalı`);
  for (const k of ['title', 'hook', 'body', 'background']) if (!isStr(f[k])) errors.push(`Keşif kartı ${f.id}: ${k} eksik`);
  if (!FACT_AREAS.includes(f.area)) errors.push(`Keşif kartı ${f.id}: geçersiz alan ${f.area}`);
  if (!FACT_FORMATS.includes(f.format)) errors.push(`Keşif kartı ${f.id}: geçersiz biçim ${f.format}`);
  if (!['draft', 'source_checked'].includes(f.status)) errors.push(`Keşif kartı ${f.id}: durum yalnızca draft ya da source_checked olabilir`);
  if (!f.sourceIds.length) errors.push(`Keşif kartı ${f.id}: kaynak zorunlu`);
  for (const sid of f.sourceIds) if (!sourceById.has(sid)) errors.push(`Keşif kartı ${f.id}: bilinmeyen kaynak ${sid}`);
  if (f.status === 'source_checked') for (const sid of f.sourceIds) if (sourceChecks[sid]?.status !== 'passed') errors.push(`Keşif kartı ${f.id}: kaynak ${sid} denetimden geçmedi`);
  if (f.format === 'onthisday' && !/^\d{2}-\d{2}$/.test(f.date ?? '')) errors.push(`Keşif kartı ${f.id}: 'Tarihte bugün' için date (AA-GG) gerekli`);
  if (f.lessonId && !lessonIds.has(f.lessonId)) errors.push(`Keşif kartı ${f.id}: bilinmeyen ders ${f.lessonId}`);
  const key = norm(f.title);
  if (factTitles.has(key)) errors.push(`Keşif kartı ${f.id}: aynı başlık iki kez`);
  factTitles.add(key);
  const it = f.interaction;
  if (it) {
    const ok =
      (it.type === 'truefalse' && isStr(it.statement) && typeof it.answer === 'boolean' && isStr(it.explain)) ||
      (it.type === 'predict' && isStrList(it.options, 2) && it.answerIndex >= 0 && it.answerIndex < it.options.length && isStr(it.question)) ||
      (it.type === 'bars' && isStr(it.unit) && Array.isArray(it.items) && it.items.length >= 2 && it.items.every(([l, v]) => isStr(l) && v > 0));
    if (!ok) errors.push(`Keşif kartı ${f.id}: etkileşim hatalı`);
  }
}

if (errors.length) {
  console.error(`İçerik doğrulaması BAŞARISIZ (${errors.length} hata):\n- ` + errors.slice(0, 50).join('\n- '));
  process.exit(1);
}

// ---------- yaz ----------
const lines = (arr) => '[\n' + arr.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n';
const files = { categories, topics, lessons, flashcards, questions, sources, methods, activities, facts };
const bodies = Object.fromEntries(Object.entries(files).map(([k, v]) => [k, lines(v)]));
const version = createHash('sha256').update(Object.values(bodies).join('')).digest('hex').slice(0, 12);
const counts = Object.fromEntries(Object.entries(files).map(([k, v]) => [k, v.length]));
const meta = { version, counts, deckTerms: deckTermCount };

if (CHECK_ONLY) {
  const current = existsSync(join(OUT, 'meta.json')) ? JSON.parse(readFileSync(join(OUT, 'meta.json'), 'utf8')) : null;
  if (current?.version !== version) {
    console.error(`src/data güncel değil (dosyada ${current?.version}, üretilecek ${version}). "npm run content" çalıştırın.`);
    process.exit(1);
  }
  console.log(`İçerik doğrulandı ✓ ${JSON.stringify(counts)} sürüm ${version}`);
} else {
  for (const [k, body] of Object.entries(bodies)) writeFileSync(join(OUT, `${k}.json`), body);
  writeFileSync(join(OUT, 'meta.json'), JSON.stringify(meta, null, 2) + '\n');
  console.log(`İçerik üretildi ✓ ${JSON.stringify(counts)} (deste terimi ${deckTermCount}) sürüm ${version}`);
}
