/**
 * İçerik bütünlüğü: üretilmiş src/data/*.json dosyalarının ilişkileri ve kuralları.
 * (scripts/build-content.mjs de aynı kuralları üretim sırasında uygular; burada bağımsız olarak tekrar denetlenir.)
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { LEVELS } from '../src/types/content';
import { loadBundle } from './helpers/bundle';

const b = loadBundle();

describe('içerik bütünlüğü', () => {
  test('tüm kimlikler benzersiz', () => {
    for (const [name, list] of Object.entries({ categories: b.categories, topics: b.topics, lessons: b.lessons, flashcards: b.flashcards, questions: b.questions })) {
      const ids = list.map((x) => x.id);
      assert.equal(new Set(ids).size, ids.length, `${name} içinde yinelenen id`);
    }
  });

  test('tüm ilişkiler geçerli (kategori ← konu ← ders ← kart / soru)', () => {
    const cats = new Set(b.categories.map((c) => c.id));
    const topics = new Set(b.topics.map((t) => t.id));
    const lessons = new Set(b.lessons.map((l) => l.id));
    for (const t of b.topics) assert.ok(cats.has(t.categoryId), `konu ${t.id}`);
    for (const l of b.lessons) assert.ok(topics.has(l.topicId), `ders ${l.id}`);
    for (const f of b.flashcards) assert.ok(f.lessonId && lessons.has(f.lessonId), `kart ${f.id}`);
    for (const q of b.questions) assert.ok(lessons.has(q.lessonId), `soru ${q.id}`);
  });

  test('her kategori, konu ve dersin içeriği var', () => {
    for (const c of b.categories) assert.ok(b.topics.some((t) => t.categoryId === c.id), `${c.id}: alt konu yok`);
    for (const t of b.topics) assert.ok(b.lessons.some((l) => l.topicId === t.id), `${t.id}: ders yok`);
    for (const l of b.lessons) {
      assert.ok(LEVELS.includes(l.level), `${l.id}: seviye`);
      assert.ok(l.minutes > 0, `${l.id}: süre`);
      assert.ok(l.sections.length > 0 && l.sections.every((s) => s.heading && s.body), `${l.id}: açıklama`);
      assert.ok(b.flashcards.some((f) => f.lessonId === l.id), `${l.id}: kart yok`);
      assert.ok(b.questions.some((q) => q.lessonId === l.id), `${l.id}: soru yok`);
    }
  });

  test('sorular: doğru cevap sırası geçerli, seçenekler tekrarsız, açıklama var', () => {
    for (const q of b.questions) {
      assert.ok(q.choices.length >= 2, q.id);
      assert.ok(Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < q.choices.length, q.id);
      assert.equal(new Set(q.choices.map((c) => c.trim().toLocaleLowerCase('tr'))).size, q.choices.length, `${q.id}: tekrarlanan seçenek`);
      assert.ok(q.explanation.trim().length > 0, `${q.id}: açıklama`);
    }
  });

  test('her seviyeden ders var ve elle yazılmış dersler her kategoride bulunur', () => {
    for (const lv of LEVELS) assert.ok(b.lessons.some((l) => l.level === lv), lv);
    const topicCat = new Map(b.topics.map((t) => [t.id, t.categoryId]));
    for (const c of b.categories) {
      assert.ok(b.lessons.some((l) => l.source === 'original' && topicCat.get(l.topicId) === c.id), `${c.id}: elle yazılmış ders yok`);
    }
  });

  test('yerel uygulama destelerindeki tüm terimler korunmuş', () => {
    const deckCards = b.flashcards.filter((f) => b.lessons.find((l) => l.id === f.lessonId)?.source.startsWith('deck:'));
    const meta = require('../src/data/meta.json') as { deckTerms: number };
    assert.equal(deckCards.length, meta.deckTerms);
  });

  test('içerikte hatalı kaçış karakteri yok (ör. \\\')', () => {
    const text = JSON.stringify(b);
    assert.ok(!text.includes("\\\\'"), 'ters bölü + kesme işareti bulundu');
  });

  test('src/data, content-src ile güncel (build-content --check)', () => {
    const out = execFileSync(process.execPath, [join(__dirname, '..', 'scripts', 'build-content.mjs'), '--check'], { encoding: 'utf8' });
    assert.match(out, /İçerik doğrulandı/);
  });
});
