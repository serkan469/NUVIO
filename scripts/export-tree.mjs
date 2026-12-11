// Kategori ağacını (kategori → alt konu → ders sayısı ve içerik durumu) docs/KATEGORI_AGACI.json olarak yazar.
// Kaynak: src/data/*.json (önce `npm run content` çalıştırılmış olmalı). Arşiv kategorileri ayrıca işaretlenir.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (n) => JSON.parse(readFileSync(join(root, 'src/data', n), 'utf8'));
const categories = read('categories.json');
const topics = read('topics.json');
const lessons = read('lessons.json');
const meta = read('meta.json');

const countStatus = (list) => list.reduce((acc, l) => ({ ...acc, [l.contentStatus]: (acc[l.contentStatus] ?? 0) + 1 }), {});

const tree = {
  contentVersion: meta.version ?? null,
  note: 'Otomatik üretilir (npm run content:tree). Elle düzenlemeyin; kaynak content-src/taxonomy.mjs.',
  mainCategories: categories.filter((c) => !c.archived).length,
  categories: categories.map((c) => {
    const ts = topics.filter((t) => t.categoryId === c.id);
    const ls = lessons.filter((l) => ts.some((t) => t.id === l.topicId));
    return {
      id: c.id,
      title: c.title,
      archived: Boolean(c.archived),
      lessons: ls.length,
      status: countStatus(ls),
      topics: ts.map((t) => {
        const tl = lessons.filter((l) => l.topicId === t.id);
        return { id: t.id, title: t.title, lessons: tl.length, status: countStatus(tl) };
      }),
    };
  }),
};
writeFileSync(join(root, 'docs/KATEGORI_AGACI.json'), JSON.stringify(tree, null, 2) + '\n');
console.log(`docs/KATEGORI_AGACI.json yazıldı: ${tree.categories.length} kategori (${tree.mainCategories} ana)`);
