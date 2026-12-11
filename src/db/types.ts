/**
 * Servislerin ihtiyaç duyduğu en küçük veritabanı arayüzü.
 * Uygulamada expo-sqlite'ın SQLiteDatabase nesnesi, testlerde node:sqlite üzerine kurulu
 * bir bağdaştırıcı (tests/helpers/nodeDb.ts) bu arayüzü karşılar.
 */
export type SqlValue = string | number | null;

export interface RunResult {
  lastInsertRowId: number;
  changes: number;
}

export interface Db {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params: SqlValue[]): Promise<RunResult>;
  getFirstAsync<T>(sql: string, params: SqlValue[]): Promise<T | null>;
  getAllAsync<T>(sql: string, params: SqlValue[]): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}
