import type { SQLiteDatabase } from 'expo-sqlite';
import { contentBundle } from '@/data';
import { seedContent } from '@/services/seed';
import { migrate } from './migrate';

export const DB_NAME = 'lexicon.db';
export type { Db } from './types';
export { migrate } from './migrate';

/** SQLiteProvider onInit: göçler + içerik yükleme (yalnızca içerik sürümü değiştiyse) */
export async function initDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await migrate(db);
  await seedContent(db, contentBundle);
}
