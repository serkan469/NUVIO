import type { Db } from '@/db/types';
import type { ThemePreference } from '@/types/progress';

export interface UserSettings {
  theme: ThemePreference;
  /** Günlük hedef: tekrar edilecek kart sayısı */
  dailyGoal: number;
  reminderEnabled: boolean;
  /** Hatırlatma saati, "HH:MM" */
  reminderTime: string;
}

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  dailyGoal: 10,
  reminderEnabled: false,
  reminderTime: '20:00',
};

export const DAILY_GOAL_OPTIONS = [5, 10, 20, 30, 50];

export async function getSetting(db: Db, key: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM user_settings WHERE key = ?', [key]);
  return row?.value ?? null;
}

export async function setSetting(db: Db, key: string, value: string): Promise<void> {
  await db.runAsync(
    'INSERT INTO user_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, value],
  );
}

export async function getSettings(db: Db): Promise<UserSettings> {
  const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM user_settings', []);
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const theme = map.get('theme');
  const goal = Number(map.get('daily_goal'));
  const time = map.get('reminder_time');
  return {
    theme: theme === 'light' || theme === 'dark' || theme === 'system' ? theme : DEFAULT_SETTINGS.theme,
    dailyGoal: Number.isInteger(goal) && goal > 0 ? goal : DEFAULT_SETTINGS.dailyGoal,
    reminderEnabled: map.get('reminder_enabled') === '1',
    reminderTime: time && /^\d{2}:\d{2}$/.test(time) ? time : DEFAULT_SETTINGS.reminderTime,
  };
}

export async function updateSettings(db: Db, patch: Partial<UserSettings>): Promise<void> {
  if (patch.theme) await setSetting(db, 'theme', patch.theme);
  if (patch.dailyGoal !== undefined) {
    if (!Number.isInteger(patch.dailyGoal) || patch.dailyGoal < 1 || patch.dailyGoal > 500) throw new Error('Günlük hedef 1–500 arasında olmalı');
    await setSetting(db, 'daily_goal', String(patch.dailyGoal));
  }
  if (patch.reminderEnabled !== undefined) await setSetting(db, 'reminder_enabled', patch.reminderEnabled ? '1' : '0');
  if (patch.reminderTime !== undefined) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(patch.reminderTime)) throw new Error('Saat biçimi HH:MM olmalı');
    await setSetting(db, 'reminder_time', patch.reminderTime);
  }
}
