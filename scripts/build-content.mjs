#!/usr/bin/env node
/**
 * İçerik derleyici: content-src/ (elle yazılan dersler + taksonomi) ile yerel uygulamaların
 * deste dosyalarını (../android/app/src/main/assets/decks) birleştirip src/data/*.json üretir.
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

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DECKS_DIR = join(ROOT, '..', 'android', 'app', 'src', 'main', 'assets', 'decks');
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

if (errors.length) {
  console.error(`İçerik doğrulaması BAŞARISIZ (${errors.length} hata):\n- ` + errors.slice(0, 50).join('\n- '));
  process.exit(1);
}

// ---------- yaz ----------
const lines = (arr) => '[\n' + arr.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n';
const files = { categories, topics, lessons, flashcards, questions, sources };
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
