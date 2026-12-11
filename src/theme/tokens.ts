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
  primary: string;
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

export const light: Palette = {
  bg: '#F8FAFC',
  card: '#FFFFFF',
  surface2: '#F1EEF9',
  primarySoft: '#EFE9FD',
  text: '#211A3A',
  text2: '#6B6680',
  onInk: '#FFFFFF',
  primary: '#7C3AED',
  secondary: '#A855F7',
  accentSoft: '#C4B5FD',
  accent: '#7C3AED',
  gold: '#F5B82E',
  border: '#EEEAF7',
  success: '#22A06B',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
  shadow: '#2A1A5E',
};

/** Aynı sistemin koyu karşılığı */
export const dark: Palette = {
  bg: '#100C1C',
  card: '#1A1529',
  surface2: '#251E39',
  primarySoft: '#2A2045',
  text: '#F3F0FA',
  text2: '#A8A2BD',
  onInk: '#FFFFFF',
  primary: '#8B5CF6',
  secondary: '#B57BFA',
  accentSoft: '#5B4A8A',
  accent: '#C4B5FD',
  gold: '#F7C548',
  border: '#2C2542',
  success: '#2FBF7F',
  warning: '#F7B23B',
  danger: '#F87171',
  info: '#60A5FA',
  shadow: '#000000',
};

/** Kategori renkleri: ayırt edilebilir ve kontrollü (ikon kutusu ve ilerleme çubukları) */
const CATEGORY: Record<string, { light: string; dark: string; icon: CategoryIcon }> = {
  languages: { light: '#3B82F6', dark: '#60A5FA', icon: 'language-outline' },
  technology: { light: '#7C3AED', dark: '#A78BFA', icon: 'laptop-outline' },
  culture: { light: '#E59A0B', dark: '#F7B23B', icon: 'earth-outline' },
  growth: { light: '#22A06B', dark: '#34D399', icon: 'leaf-outline' },
};

export type CategoryIcon = 'language-outline' | 'laptop-outline' | 'earth-outline' | 'leaf-outline' | 'albums-outline';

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
