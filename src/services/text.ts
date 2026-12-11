/** Metin ve tarih yardımcıları (saf fonksiyonlar, testlerde doğrudan kullanılır) */

const FOLD: Record<string, string> = { ı: 'i', ş: 's', ğ: 'g', ç: 'c', ö: 'o', ü: 'u', â: 'a', î: 'i', û: 'u', é: 'e' };

/**
 * Arama için metni sadeleştirir: Türkçe büyük/küçük harf ve aksan farkı gözetmez.
 * ("İnternet" ↔ "internet", "güvenlik" ↔ "guvenlik")
 */
export function foldText(text: string): string {
  return text
    .replace(/[İI]/g, 'i')
    .toLowerCase()
    .replace(/[ışğçöüâîûé]/g, (ch) => FOLD[ch] ?? ch)
    .replace(/\s+/g, ' ')
    .trim();
}

/** Yerel saate göre YYYY-MM-DD */
export function localDay(ts: number = Date.now()): string {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Bugünden geriye doğru n günün YYYY-MM-DD listesi (eskiden yeniye) */
export function lastDays(n: number, now: number = Date.now()): string[] {
  const out: string[] = [];
  const base = new Date(now);
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i, 12);
    out.push(localDay(d.getTime()));
  }
  return out;
}

const WEEKDAYS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
export function weekdayShort(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return WEEKDAYS[new Date(y, m - 1, d, 12).getDay()];
}

/** "3 dk önce", "dün" gibi kısa göreli zaman */
export function relativeTime(ts: number, now: number = Date.now()): string {
  const diff = Math.max(0, now - ts);
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'az önce';
  if (min < 60) return `${min} dk önce`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} sa önce`;
  const days = Math.floor(h / 24);
  if (days === 1) return 'dün';
  if (days < 7) return `${days} gün önce`;
  return new Date(ts).toLocaleDateString('tr-TR');
}

/** Dizi içinde tekrarlanabilir karıştırma (aynı tohum → aynı sıra) */
export function seededShuffle<T>(items: T[], seed: number): T[] {
  let a = seed >>> 0 || 1;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
