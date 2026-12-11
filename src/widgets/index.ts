/**
 * Ana ekran widget'larını kaydeder ve içeriklerini günceller.
 *
 * - iOS: her widget'a zaman çizelgesi gönderilir (bugün + sonraki 3 gün, rastgele kart için
 *   3 saatlik dilimler). Uygulama açılmasa da sistem sıradaki içeriğe kendisi geçer.
 * - Android: expo-widgets zaman çizelgesini desteklemez; anlık içerik gönderilir ve
 *   uygulama her arka plana geçtiğinde yenilenir.
 * - Web: widget yoktur (expo-widgets web'de boş uygulama sunar).
 *
 * Expo Go'da çalışmaz; geliştirme derlemesi ya da APK/IPA gerekir.
 */
import { createWidget, type Widget } from 'expo-widgets';
import { Platform } from 'react-native';
import type { Db } from '@/db/types';
import { buildWidgetTimelines, WIDGETS, type WidgetCard, type WidgetName } from '@/services/widgets';
import NuvioWidgetLayout from './layout';

type Layout = Parameters<typeof createWidget<WidgetCard>>[1];
const layout = NuvioWidgetLayout as unknown as Layout;

const registry = new Map<WidgetName, Widget<WidgetCard>>();

function widget(name: WidgetName): Widget<WidgetCard> {
  let w = registry.get(name);
  if (!w) {
    w = createWidget<WidgetCard>(name, layout);
    registry.set(name, w);
  }
  return w;
}

export const widgetsSupported = Platform.OS === 'ios' || Platform.OS === 'android';

/** Bütün widget'ların içeriğini yeniden hesaplayıp gönderir. Hata olursa uygulamayı etkilemez. */
export async function syncWidgets(db: Db, now: number = Date.now()): Promise<boolean> {
  if (!widgetsSupported) return false;
  try {
    const timelines = await buildWidgetTimelines(db, now);
    for (const { name } of WIDGETS) {
      const entries = timelines[name];
      if (!entries.length) continue;
      if (Platform.OS === 'ios') widget(name).updateTimeline(entries);
      else widget(name).updateSnapshot(entries[0].props);
    }
    return true;
  } catch (e) {
    console.warn('[widgets] güncellenemedi', e);
    return false;
  }
}
