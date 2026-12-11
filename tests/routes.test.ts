/**
 * Yönlendirme: uygulama içindeki her adres (src/navigation/routes.ts) src/app altında bir ekrana karşılık gelmeli,
 * kök düzende adı geçen her ekran dosyası var olmalı ve kod içinde routes dışında elle yazılmış adres kalmamalı.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, test } from 'node:test';
import { routes } from '../src/navigation/routes';

const APP = join(__dirname, '..', 'src', 'app');
const SRC = join(__dirname, '..', 'src');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Expo Router dosya adlarını URL kalıbına çevir: (tabs)/kesfet.tsx → /kesfet, icerik/[id].tsx → /icerik/:param */
const screens = walk(APP)
  .filter((f) => f.endsWith('.tsx') && !f.endsWith('_layout.tsx'))
  .map((f) => {
    const rel = relative(APP, f).replace(/\.tsx$/, '').split('/').filter((s) => !/^\(.*\)$/.test(s));
    if (rel[rel.length - 1] === 'index') rel.pop();
    return { file: relative(APP, f), parts: rel };
  });

function resolve(href: string): string | null {
  const path = href.split('?')[0].split('/').filter(Boolean).map(decodeURIComponent);
  const hit = screens.find((s) => s.parts.length === path.length && s.parts.every((p, i) => /^\[.+\]$/.test(p) || p === path[i]));
  return hit?.file ?? null;
}

describe('yönlendirme', () => {
  const samples: [string, string][] = [
    ['ana sayfa', routes.home as string],
    ['keşfet', routes.explore as string],
    ['kartlarım', routes.myCards as string],
    ['ilerleme', routes.progress as string],
    ['profil', routes.profile as string],
    ['tanıtım', routes.onboarding as string],
    ['kategori', routes.category('technology') as string],
    ['konu', routes.topic('tech-ai') as string],
    ['ders', routes.lesson('ai-1') as string],
    ['kart çalış (ders)', routes.study({ type: 'lesson', id: 'ai-1' }) as string],
    ['kart çalış (tekrar)', routes.study({ type: 'due' }) as string],
    ['test (kategori)', routes.quiz({ type: 'category', id: 'culture' }) as string],
    ['test (yanlışlar)', routes.quiz({ type: 'review' }) as string],
    ['test sonucu', routes.quizResult(3) as string],
    ['yeni kart', routes.cardEditor() as string],
    ['kart düzenle', routes.cardEditor('custom-1') as string],
    ['geçmiş', routes.history as string],
    ['hakkında', routes.about as string],
    ['veri', routes.privacy as string],
  ];
  for (const [name, href] of samples) {
    test(`${name} → ${href}`, () => {
      assert.ok(resolve(href), `"${href}" için ekran dosyası yok`);
    });
  }

  test('kök düzende tanımlı her ekran dosyası mevcut', () => {
    const layout = readFileSync(join(APP, '_layout.tsx'), 'utf8');
    const names = [...layout.matchAll(/<Stack\.Screen name="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(names.length >= 10);
    for (const n of names) {
      const file = n === '(tabs)' ? join(APP, '(tabs)', '_layout.tsx') : join(APP, `${n}.tsx`);
      assert.ok(existsSync(file), `${n} ekranı yok`);
    }
  });

  test('sekme düzenindeki 5 sekmenin dosyası var', () => {
    const layout = readFileSync(join(APP, '(tabs)', '_layout.tsx'), 'utf8');
    const names = [...layout.matchAll(/name: '([^']+)'/g)].map((m) => m[1]);
    assert.deepEqual(names, ['index', 'kesfet', 'kartlarim', 'ilerleme', 'profil']);
    for (const n of names) assert.ok(existsSync(join(APP, '(tabs)', `${n}.tsx`)), n);
  });

  test('kod içinde elle yazılmış adres yok (tüm geçişler routes üzerinden)', () => {
    const offenders = walk(SRC)
      .filter((f) => /\.tsx?$/.test(f) && !f.includes('navigation'))
      .filter((f) => /router\.(push|replace|navigate)\(\s*['`"]/.test(readFileSync(f, 'utf8')))
      .map((f) => relative(SRC, f));
    assert.deepEqual(offenders, []);
  });
});
