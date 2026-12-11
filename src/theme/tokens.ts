/**
 * Nuvio tasarım belirteçleri — "Soft Purple".
 * Renkler, boşluklar, köşe yarıçapları, yazı ölçüleri ve gölge tek yerden yönetilir;
 * bileşenler renkleri burada tanımlı adlarla kullanır (hardcode yok).
 */
export interface Palette {
  /** Ana arka plan */
  bg: string;
  /** Kart / panel yüzeyi */
  card: string;
  /** İkincil yüzey: ilerleme çubuğu zemini, hap, ikon kutusu */
  surface2: string;
  /** Mor tonlu yumuşak yüzey (seçili / vurgulu alanlar) */
  primarySoft: string;
  text: string;
  text2: string;
  /** Birincil (mor) zemin üzerindeki yazı */
  onInk: string;
  /** Metin, bağlantı ve vurgu moru (zemine göre AA kontrastlı) */
  primary: string;
  /** Beyaz yazı taşıyan mor dolgu: düğme, seçili hap, kahraman kart (beyazla ~6,1:1) */
  primaryFill: string;
  secondary: string;
  /** Hafif görsel vurgu (lavanta) */
  accentSoft: string;
  /** Metin vurgusu: Türkçe anlam, puan gibi öne çıkan değerler */
  accent: string;
  /** Ölçülü sıcak sarı: seri ve yıldız */
  gold: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  /** Gölge rengi */
  shadow: string;
}

/**
 * Açık tema — ana kılavuzdaki başlangıç paleti:
 * Primary #8B6BCB · Primary dark #7050AF · Primary light #F0EAFB · Background #FAF9FC ·
 * Surface #FFFFFF · Text #252331 · Secondary text #777383 · Border #EAE7F0.
 *
 * Erişilebilirlik notu: #8B6BCB beyaz zeminde ~4,15:1 kontrast verir; normal boyutlu metin için
 * WCAG AA (4,5:1) eşiğinin altındadır. Bu yüzden düğme dolgusu ve metin bağlantılarında
 * (`primary`) Primary dark #7050AF (~6,1:1) kullanılır; #8B6BCB (`secondary`) ikon, grafik ve
 * ilerleme çubuğu gibi metin dışı vurgularda kullanılır.
 */
export const light: Palette = {
  bg: '#FAF9FC',
  card: '#FFFFFF',
  surface2: '#F4F1F9',
  primarySoft: '#F0EAFB',
  text: '#252331',
  text2: '#6E6A7B',
  onInk: '#FFFFFF',
  primary: '#7050AF',
  primaryFill: '#7050AF',
  secondary: '#8B6BCB',
  accentSoft: '#D9CCF2',
  accent: '#7050AF',
  gold: '#E8A93A',
  border: '#EAE7F0',
  success: '#1F8F5F',
  warning: '#C77A0A',
  danger: '#D93C3C',
  info: '#2F6FD6',
  shadow: '#3A2A66',
};

/**
 * Aynı sistemin koyu karşılığı. Koyu zeminde metin moru #A88BDD (kartta ~6,1:1); beyaz yazılı
 * dolgularda yine #7050AF kullanılır (#8B6BCB beyazla yalnızca ~4,15:1 verir).
 */
export const dark: Palette = {
  bg: '#121019',
  card: '#1C1926',
  surface2: '#262232',
  primarySoft: '#2C2540',
  text: '#F2F0F7',
  text2: '#A9A4B8',
  onInk: '#FFFFFF',
  primary: '#A88BDD',
  primaryFill: '#7050AF',
  secondary: '#8B6BCB',
  accentSoft: '#4D4170',
  accent: '#C9B7EE',
  gold: '#F0BE5A',
  border: '#2E2A3B',
  success: '#3CC48A',
  warning: '#F0A93B',
  danger: '#F27A7A',
  info: '#6EA2F2',
  shadow: '#000000',
};

/** Kategori renkleri: ayırt edilebilir ve kontrollü (ikon kutusu ve ilerleme çubukları) */
const CATEGORY: Record<string, { light: string; dark: string; icon: CategoryIcon }> = {
  mind: { light: '#7050AF', dark: '#A88BDD', icon: 'bulb-outline' },
  languages: { light: '#2F6FD6', dark: '#6EA2F2', icon: 'language-outline' },
  culture: { light: '#B7770A', dark: '#F0B048', icon: 'earth-outline' },
  psychology: { light: '#C2456A', dark: '#EE8AA8', icon: 'happy-outline' },
  philosophy: { light: '#0E8584', dark: '#4FC9C5', icon: 'chatbubbles-outline' },
  growth: { light: '#1F8F5F', dark: '#3CC48A', icon: 'leaf-outline' },
  technology: { light: '#6E6A7B', dark: '#A9A4B8', icon: 'archive-outline' },
};

export type CategoryIcon =
  | 'bulb-outline'
  | 'language-outline'
  | 'earth-outline'
  | 'happy-outline'
  | 'chatbubbles-outline'
  | 'leaf-outline'
  | 'archive-outline'
  | 'albums-outline';

export function categoryStyle(id: string, isDark: boolean): { color: string; icon: CategoryIcon } {
  const c = CATEGORY[id];
  if (!c) return { color: isDark ? dark.primary : light.primary, icon: 'albums-outline' };
  return { color: isDark ? c.dark : c.light, icon: c.icon };
}

/** Renge saydamlık ekler (#RRGGBB + alfa) — ikon kutusu zeminleri için */
export function tint(hex: string, alpha: number): string {
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`;
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;
/** Kart 20, buton 14, küçük öğeler 10–12 */
export const radius = { sm: 10, md: 14, lg: 18, xl: 20, pill: 999 } as const;

/**
 * Yazı ölçüleri. Sistem fontu kullanılır (iOS'ta SF Pro, Android'de Roboto): ek font paketi
 * ve indirme gerektirmez, büyük yazı ayarına uyar.
 */
export const font = {
  title: { fontSize: 26, fontWeight: '800' as const, letterSpacing: -0.3 },
  section: { fontSize: 19, fontWeight: '700' as const },
  heading: { fontSize: 17, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  caption: { fontSize: 13, fontWeight: '500' as const },
  label: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 0.6 },
};

/** Yumuşak gölge (iOS shadow* + Android elevation) */
export function softShadow(color: string, isDark: boolean) {
  return isDark
    ? {}
    : { shadowColor: color, shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 2 };
}
