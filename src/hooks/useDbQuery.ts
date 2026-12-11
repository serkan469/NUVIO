import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import type { Db } from '@/db/types';
import { useDb } from './useDb';

export interface QueryState<T> {
  data: T | undefined;
  error: Error | null;
  /** İlk yükleme sürüyor (önceki veri yok) */
  loading: boolean;
  reload: () => Promise<void>;
}

/**
 * Ekran odaklandığında veritabanı sorgusunu çalıştırır ve sonucu tutar.
 * Başka ekranda yapılan değişiklikler (favori, ilerleme…) geri dönüldüğünde görünür.
 * Yeniden yüklemede eski veri ekranda kalır (titreme olmaz).
 */
export function useDbQuery<T>(query: (db: Db) => Promise<T>, deps: unknown[]): QueryState<T> {
  const db = useDb();
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<Error | null>(null);
  const mounted = useRef(true);
  const ticket = useRef(0);

  // Bağımlılıklar değer olarak karşılaştırılır (sorgu fonksiyonu her render'da yeniden oluşur)
  const depsKey = JSON.stringify(deps);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(() => query(db), [db, depsKey]);

  const reload = useCallback(async () => {
    const id = ++ticket.current;
    try {
      const result = await run();
      if (mounted.current && id === ticket.current) {
        setData(result);
        setError(null);
      }
    } catch (e) {
      if (mounted.current && id === ticket.current) setError(e instanceof Error ? e : new Error(String(e)));
    }
  }, [run]);

  useFocusEffect(
    useCallback(() => {
      mounted.current = true;
      void reload();
      return () => {
        mounted.current = false;
      };
    }, [reload]),
  );

  return { data, error, loading: data === undefined && !error, reload };
}
