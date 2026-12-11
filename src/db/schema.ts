/**
 * Yerel veritabanı şeması (expo-sqlite). Sürümler PRAGMA user_version ile takip edilir;
 * yeni tablo gerektiğinde MIGRATIONS listesinin sonuna bir adım eklenir.
 */
export const MIGRATIONS: string[] = [
  // 1: ilk sürüm
  `
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS lesson_progress (
    lesson_id TEXT PRIMARY KEY NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    last_opened_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS favorites (
    item_id TEXT PRIMARY KEY NOT NULL,
    kind TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS quiz_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lesson_id TEXT NOT NULL,
    correct INTEGER NOT NULL,
    total INTEGER NOT NULL,
    finished_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lesson_id TEXT NOT NULL,
    opened_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_history_opened ON history (opened_at DESC);
  `,
];
