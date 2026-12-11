#!/usr/bin/env node
/**
 * Kaynak denetimi: DOI'si olan kaynakları OpenAlex'te arar, başlık ve yılı karşılaştırır.
 * Sonuç content-src/source-checks.json dosyasına yazılır (ağ gerekir).
 *
 *   npm run content:verify-sources
 *
 * Bu denetim yalnızca "kaynak gerçekten var ve künyesi doğru" sorusunu yanıtlar.
 * Dersteki iddianın kaynakta geçtiğini DOĞRULAMAZ; o adım insan editör incelemesidir (fact_checked).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOURCES } from '../content-src/sources.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'content-src', 'source-checks.json');
const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWork(doi, attempt = 1) {
  const url = `https://api.openalex.org/works/doi:${encodeURIComponent(doi)}?select=id,display_name,publication_year,doi`;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 15000);
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'nuvio-content-check' } });
    clearTimeout(t);
    if (res.status === 404) return { notFound: true };
    if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
    if (!res.ok) return { error: `HTTP ${res.status}` };
    return await res.json();
  } catch (e) {
    if (attempt >= 3) return { error: String(e.message ?? e) };
    await sleep(1000 * attempt);
    return fetchWork(doi, attempt + 1);
  }
}

const today = new Date().toISOString().slice(0, 10);
const previous = (() => {
  try {
    return JSON.parse(readFileSync(OUT, 'utf8'));
  } catch {
    return {};
  }
})();
const checks = {};
let ok = 0;
for (const s of SOURCES) {
  if (!s.doi) {
    checks[s.id] = { status: 'not_checkable', reason: s.url ? 'DOI yok; URL ağ kısıtı nedeniyle doğrulanamadı' : 'DOI yok (kitap)', checkedAt: today };
    continue;
  }
  const w = await fetchWork(s.doi);
  await sleep(120);
  if (w.error) {
    checks[s.id] = previous[s.id] ?? { status: 'error', reason: w.error, checkedAt: today };
    continue;
  }
  if (w.notFound) {
    checks[s.id] = { status: 'failed', reason: 'DOI OpenAlex\'te bulunamadı', checkedAt: today };
    continue;
  }
  const a = norm(w.display_name ?? '');
  const b = norm(s.title);
  const titleOk = a.startsWith(b.slice(0, 40)) || b.startsWith(a.slice(0, 40));
  const yearOk = Math.abs((w.publication_year ?? 0) - s.year) <= 1;
  const passed = titleOk && yearOk;
  if (passed) ok++;
  checks[s.id] = {
    status: passed ? 'passed' : 'failed',
    via: 'openalex',
    openalexId: w.id,
    foundTitle: w.display_name,
    foundYear: w.publication_year,
    ...(passed ? {} : { reason: `${titleOk ? '' : 'başlık uyuşmuyor '}${yearOk ? '' : 'yıl uyuşmuyor'}`.trim() }),
    checkedAt: today,
  };
}
writeFileSync(OUT, JSON.stringify(checks, null, 2) + '\n');
const failed = Object.entries(checks).filter(([, c]) => c.status === 'failed' || c.status === 'error');
console.log(`Kaynak denetimi: ${ok} geçti, ${failed.length} başarısız, ${Object.values(checks).filter((c) => c.status === 'not_checkable').length} denetlenemez`);
for (const [id, c] of failed) console.log(`  ✗ ${id}: ${c.reason}${c.foundTitle ? ` (bulunan: ${c.foundTitle}, ${c.foundYear})` : ''}`);
