import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useDb } from '@/hooks/useDb';
import { getSetting, setSetting } from '@/services/settings';
import type { ThemePreference } from '@/types/progress';
import { dark, light, type Palette } from './tokens';

interface ThemeValue {
  colors: Palette;
  isDark: boolean;
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);

/** Açık / koyu / sistem tercihi; seçim SQLite'ta saklanır */
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const db = useDb();
  const system = useColorScheme();
  const [preference, setPref] = useState<ThemePreference>('system');

  useEffect(() => {
    getSetting(db, 'theme')
      .then((v) => {
        if (v === 'light' || v === 'dark' || v === 'system') setPref(v);
      })
      .catch(() => undefined); // okunamazsa sistem teması kullanılır
  }, [db]);

  const setPreference = useCallback(
    (p: ThemePreference) => {
      setPref(p);
      setSetting(db, 'theme', p).catch(() => undefined);
    },
    [db],
  );

  const isDark = preference === 'system' ? system === 'dark' : preference === 'dark';
  const value = useMemo(() => ({ colors: isDark ? dark : light, isDark, preference, setPreference }), [isDark, preference, setPreference]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeValue {
  const v = useContext(ThemeContext);
  if (!v) throw new Error('useAppTheme, AppThemeProvider içinde kullanılmalı');
  return v;
}
