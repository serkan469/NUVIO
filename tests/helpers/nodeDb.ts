/**
 * Testler için node:sqlite üzerine kurulu Db bağdaştırıcısı.
 * expo-sqlite'ın SQLiteDatabase arayüzünün servislerde kullanılan kısmını taklit eder;
 * SQL motoru gerçek SQLite olduğu için şema, kısıtlar ve sorgular gerçekten çalıştırılır.
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Db, RunResult, SqlValue } from '../../src/db/types';

export class NodeDb implements Db {
  readonly raw: DatabaseSync;
  constructor(readonly path: string) {
    this.raw = new DatabaseSync(path);
  }
  async execAsync(sql: string): Promise<void> {
    this.raw.exec(sql);
  }
  async runAsync(sql: string, params: SqlValue[]): Promise<RunResult> {
    const r = this.raw.prepare(sql).run(...params);
    return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
  }
  async getFirstAsync<T>(sql: string, params: SqlValue[]): Promise<T | null> {
    const row = this.raw.prepare(sql).get(...params);
    return row ? ({ ...row } as T) : null;
  }
  async getAllAsync<T>(sql: string, params: SqlValue[]): Promise<T[]> {
    // expo-sqlite gibi düz nesne döndür (node:sqlite prototipsiz nesne verir)
    return this.raw.prepare(sql).all(...params).map((row) => ({ ...row }) as T);
  }
  async withTransactionAsync(task: () => Promise<void>): Promise<void> {
    this.raw.exec('BEGIN');
    try {
      await task();
      this.raw.exec('COMMIT');
    } catch (e) {
      this.raw.exec('ROLLBACK');
      throw e;
    }
  }
  close(): void {
    this.raw.close();
  }
}

/** Geçici klasörde gerçek bir veritabanı dosyası (kalıcılık testleri için yeniden açılabilir) */
export function tempDbPath(): { path: string; cleanup: () => void } {
  const dir = mkdtempSync(join(tmpdir(), 'lexicon-test-'));
  return { path: join(dir, 'lexicon.db'), cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}
