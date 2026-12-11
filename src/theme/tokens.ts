/** LEXICON tasarım belirteçleri (iOS/Android yerel uygulamalarla aynı renkler) */
export interface Palette {
  bg: string;
  card: string;
  surface2: string;
  text: string;
  text2: string;
  onInk: string;
  primary: string;
  accent: string;
  border: string;
  success: string;
  danger: string;
}

export const light: Palette = {
  bg: '#F6F5F0',
  card: '#FFFFFF',
  surface2: '#ECEAE2',
  text: '#141413',
  text2: '#5C5B57',
  onInk: '#FFFFFF',
  primary: '#0044FF',
  accent: '#FF4500',
  border: '#E2E0D8',
  success: '#1A9E4B',
  danger: '#D92D20',
};

export const dark: Palette = {
  bg: '#0E0E0D',
  card: '#1B1B19',
  surface2: '#272724',
  text: '#F3F2ED',
  text2: '#A4A39C',
  onInk: '#141413',
  primary: '#4D7CFF',
  accent: '#FF6A2B',
  border: '#34332F',
  success: '#1DB954',
  danger: '#F97066',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;
export const radius = { sm: 10, md: 14, lg: 20, xl: 24, pill: 999 } as const;
export const font = {
  title: { fontSize: 30, fontWeight: '900' as const },
  heading: { fontSize: 19, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  label: { fontSize: 10, fontWeight: '700' as const, letterSpacing: 1, fontFamily: 'monospace' },
};
