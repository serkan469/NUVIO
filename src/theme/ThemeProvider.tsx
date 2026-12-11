import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { getSetting, setSetting } from '@/db';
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
  const db = useSQLiteContext();
  const system = useColorScheme();
  const [preference, setPref] = useState<ThemePreference>('system');

  useEffect(() => {
    getSetting(db, 'theme').then((v) => {
      if (v === 'light' || v === 'dark' || v === 'system') setPref(v);
    });
  }, [db]);

  const setPreference = useCallback(
    (p: ThemePreference) => {
      setPref(p);
      void setSetting(db, 'theme', p);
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
