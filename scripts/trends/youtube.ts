/// <reference types="node" />
/**
 * YouTube trend adayları — yalnızca resmi YouTube Data API v3 ile.
 *
 * Kurallar (NUVIO görev tanımı, bölüm 6):
 * - Kazıma yok: yalnızca resmi API, yalnızca herkese açık "en popüler" listesi.
 * - API anahtarı uygulamaya gömülmez: bu betik geliştirici bilgisayarında / CI'da çalışır,
 *   anahtar YOUTUBE_API_KEY ortam değişkeninden okunur ve hiçbir dosyaya yazılmaz.
 * - Anahtar yoksa çalışmaz; sahte trend verisi üretmez.
 * - Telif: video açıklaması, küçük resim ya da metni kopyalanmaz. Yalnızca başlık, kanal adı,
 *   bağlantı, tarih ve sayısal istatistik (editörün kaynağa gidebilmesi için künye) tutulur.
 * - İzlenme sayısı doğruluk göstergesi değildir; her aday "editör incelemesi bekliyor" durumundadır.
 * - Hiçbir aday kendiliğinden uygulamaya girmez: editör konuyu bağımsız birincil kaynaklarla
 *   doğrulayıp content-src/facts.mjs'e kendisi yazar; build-content kaynak kurallarını uygular.
 */

export const API_URL = 'https://www.googleapis.com/youtube/v3/videos';

/** YouTube video kategorileri → Nuvio keşif alanı önerisi (yalnızca öneri; editör değiştirebilir) */
export const CATEGORY_AREA: Record<string, string> = {
  '27': 'bilim', // Education
  '28': 'teknoloji', // Science & Technology
  '19': 'cografya', // Travel & Events
};

export const CANDIDATE_WARNINGS = [
  'İzlenme ve beğeni sayısı doğruluk göstergesi değildir.',
  'Videodaki iddialar bağımsız, birincil bir kaynakla doğrulanmadan yayımlanamaz.',
  'Video metni, açıklaması ve görselleri kopyalanmaz; konu Nuvio dilinde yeniden yazılır.',
];

export interface TrendCandidate {
  id: string;
  platform: 'youtube';
  videoId: string;
  title: string;
  channelTitle: string;
  url: string;
  publishedAt: string;
  categoryId: string;
  suggestedArea: string | null;
  viewCount: number | null;
  fetchedAt: string;
  status: 'editor_review';
  editor: { decision: null | 'approved' | 'rejected'; factId: string | null; note: string };
  warnings: string[];
}

interface ApiVideo {
  id: string;
  snippet?: { title?: string; channelTitle?: string; publishedAt?: string; categoryId?: string };
  statistics?: { viewCount?: string };
}

export class MissingApiKeyError extends Error {
  constructor() {
    super(
      'YOUTUBE_API_KEY tanımlı değil. Trend adayı üretilmedi (sahte veri üretilmez). ' +
        'Google Cloud Console\'da YouTube Data API v3 için bir anahtar oluşturup ortam değişkeni olarak verin.',
    );
  }
}

/** API yanıtındaki videoları aday kayıtlarına çevirir (saf fonksiyon) */
export function toCandidates(items: ApiVideo[], fetchedAt: Date): TrendCandidate[] {
  const out: TrendCandidate[] = [];
  for (const v of items) {
    const s = v.snippet;
    if (!v.id || !s?.title) continue;
    const categoryId = s.categoryId ?? '';
    const views = v.statistics?.viewCount;
    out.push({
      id: `yt-${v.id}`,
      platform: 'youtube',
      videoId: v.id,
      title: s.title,
      channelTitle: s.channelTitle ?? '',
      url: `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`,
      publishedAt: s.publishedAt ?? '',
      categoryId,
      suggestedArea: CATEGORY_AREA[categoryId] ?? null,
      viewCount: views !== undefined && /^\d+$/.test(views) ? Number(views) : null,
      fetchedAt: fetchedAt.toISOString(),
      status: 'editor_review',
      editor: { decision: null, factId: null, note: '' },
      warnings: CANDIDATE_WARNINGS,
    });
  }
  return out;
}

export interface FetchOptions {
  apiKey: string | undefined;
  regionCode?: string;
  categoryIds?: string[];
  maxResults?: number;
  fetchImpl?: typeof fetch;
  now?: Date;
}

/** Resmi API'den "en popüler" eğitim/bilim videolarını çeker. Anahtar yoksa hata verir. */
export async function fetchYouTubeCandidates(opts: FetchOptions): Promise<TrendCandidate[]> {
  if (!opts.apiKey) throw new MissingApiKeyError();
  const doFetch = opts.fetchImpl ?? fetch;
  const all: TrendCandidate[] = [];
  const seen = new Set<string>();
  for (const categoryId of opts.categoryIds ?? Object.keys(CATEGORY_AREA)) {
    const params = new URLSearchParams({
      part: 'snippet,statistics',
      chart: 'mostPopular',
      regionCode: opts.regionCode ?? 'TR',
      videoCategoryId: categoryId,
      maxResults: String(Math.min(50, opts.maxResults ?? 20)),
      key: opts.apiKey,
    });
    const res = await doFetch(`${API_URL}?${params.toString()}`);
    if (!res.ok) {
      // Anahtar adresin içinde olduğu için adres hata mesajına yazılmaz.
      if (res.status === 404 || res.status === 400) continue; // bölgede bu kategori yoksa atla
      throw new Error(`YouTube Data API hatası: HTTP ${res.status} (kategori ${categoryId})`);
    }
    const body = (await res.json()) as { items?: ApiVideo[] };
    for (const c of toCandidates(body.items ?? [], opts.now ?? new Date())) {
      if (seen.has(c.id)) continue;
      seen.add(c.id);
      all.push(c);
    }
  }
  return all;
}
