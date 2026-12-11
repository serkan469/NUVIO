/// <reference types="node" />
/**
 * Kullanım (geliştirici bilgisayarında):
 *   YOUTUBE_API_KEY=... npm run trends:youtube
 * Çıktı: cikti/trendler/youtube-YYYY-AA-GG.json (git'e girmez). Uygulamaya hiçbir şey eklenmez.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fetchYouTubeCandidates, MissingApiKeyError } from './youtube';

async function main() {
  try {
    const now = new Date();
    const candidates = await fetchYouTubeCandidates({ apiKey: process.env.YOUTUBE_API_KEY, regionCode: process.env.YOUTUBE_REGION ?? 'TR', now });
    const dir = join(__dirname, '..', '..', 'cikti', 'trendler');
    mkdirSync(dir, { recursive: true });
    const file = join(dir, `youtube-${now.toISOString().slice(0, 10)}.json`);
    writeFileSync(file, `${JSON.stringify({ note: 'Editör incelemesi bekleyen adaylar. Yayımlanmış içerik değildir.', candidates }, null, 2)}\n`);
    console.log(`${candidates.length} aday yazıldı: ${file}`);
    console.log('Sonraki adım: konuyu birincil kaynakla doğrula, content-src/facts.mjs içine kendi cümlelerinle yaz, npm run content.');
  } catch (e) {
    if (e instanceof MissingApiKeyError) {
      console.error(e.message);
      process.exit(2);
    }
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  }
}

void main();
