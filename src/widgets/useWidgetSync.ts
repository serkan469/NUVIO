import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { syncWidgets, widgetsSupported } from './index';

/**
 * Uygulama açıldığında ve arka plana geçerken widget'ları günceller.
 * Böylece ders, kart tekrarı ya da keşif sonrası widget'lar bir sonraki bakışta güncel olur.
 */
export function useWidgetSync(): void {
  const db = useSQLiteContext();
  useEffect(() => {
    if (!widgetsSupported) return;
    void syncWidgets(db);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' || state === 'inactive') void syncWidgets(db);
    });
    return () => sub.remove();
  }, [db]);
}
