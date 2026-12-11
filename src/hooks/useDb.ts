import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { useMemo } from 'react';
import type { Db } from '@/db/types';

const cache = new WeakMap<SQLiteDatabase, Db>();

/**
 * expo-sqlite'ta aynı bağlantıda iki işlem (transaction) aynı anda başlatılamaz.
 * Bu sarmalayıcı işlemleri sıraya koyar; hızlı dokunuşlarda "transaction within a transaction" hatası oluşmaz.
 */
export function wrapDb(db: SQLiteDatabase): Db {
  const hit = cache.get(db);
  if (hit) return hit;
  let chain: Promise<unknown> = Promise.resolve();
  const wrapped: Db = {
    execAsync: (sql) => db.execAsync(sql),
    runAsync: (sql, params) => db.runAsync(sql, params),
    getFirstAsync: (sql, params) => db.getFirstAsync(sql, params),
    getAllAsync: (sql, params) => db.getAllAsync(sql, params),
    withTransactionAsync: (task) => {
      const run = chain.then(() => db.withTransactionAsync(task));
      chain = run.catch(() => undefined);
      return run;
    },
  };
  cache.set(db, wrapped);
  return wrapped;
}

/** Ekranlarda kullanılacak veritabanı nesnesi */
export function useDb(): Db {
  const db = useSQLiteContext();
  return useMemo(() => wrapDb(db), [db]);
}
