/**
 * Veri ve gizlilik: kullanıcı verisini dışa aktarma ve sıfırlama.
 * Tüm veriler yalnızca cihazdaki SQLite dosyasında tutulur; hiçbir sunucuya gönderilmez.
 */
import { MIGRATIONS, USER_TABLES } from '@/db/schema';
import type { Db } from '@/db/types';

export interface UserDataExport {
  app: 'LEXICON';
  schemaVersion: number;
  exportedAt: string;
  tables: Record<string, unknown[]>;
  customCards: unknown[];
}

export async function exportUserData(db: Db, now: number = Date.now()): Promise<UserDataExport> {
  const tables: Record<string, unknown[]> = {};
  for (const t of USER_TABLES) tables[t] = await db.getAllAsync<unknown>(`SELECT * FROM ${t}`, []);
  const customCards = await db.getAllAsync<unknown>('SELECT id, front, back, detail, example, created_at FROM flashcards WHERE is_custom = 1', []);
  return { app: 'LEXICON', schemaVersion: MIGRATIONS.length, exportedAt: new Date(now).toISOString(), tables, customCards };
}

export async function getUserDataSummary(db: Db): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const t of USER_TABLES) out[t] = (await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t}`, []))?.n ?? 0;
  out.custom_cards = (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM flashcards WHERE is_custom = 1', []))?.n ?? 0;
  return out;
}

/**
 * Tüm kişisel veriyi siler (ilerleme, favoriler, testler, geçmiş, kişisel kartlar, ayarlar).
 * Uygulama içeriği ve içerik sürümü korunur, böylece içerik yeniden yüklenmez.
 */
export async function resetUserData(db: Db): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM quiz_answers', []);
    for (const t of USER_TABLES) {
      if (t === 'quiz_answers') continue;
      if (t === 'user_settings') await db.runAsync("DELETE FROM user_settings WHERE key <> 'content_version'", []);
      else await db.runAsync(`DELETE FROM ${t}`, []);
    }
    await db.runAsync('DELETE FROM flashcards WHERE is_custom = 1', []);
  });
}
