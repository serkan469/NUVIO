/**
 * Günlük çalışma hatırlatması (yerel bildirim; sunucu ya da push servisi kullanılmaz).
 */
import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  SchedulableTriggerInputTypes,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL = 'daily-reminder';

setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export type ReminderResult = 'scheduled' | 'denied' | 'cancelled' | 'unsupported';

/** Hatırlatmayı açar/kapatır. Açarken bildirim izni istenir. */
export async function applyReminder(enabled: boolean, time: string): Promise<ReminderResult> {
  if (Platform.OS === 'web') return 'unsupported';
  await cancelAllScheduledNotificationsAsync();
  if (!enabled) return 'cancelled';

  const current = await getPermissionsAsync();
  let granted = current.granted;
  if (!granted && current.canAskAgain) granted = (await requestPermissionsAsync()).granted;
  if (!granted) return 'denied';

  if (Platform.OS === 'android') {
    await setNotificationChannelAsync(CHANNEL, {
      name: 'Günlük hatırlatma',
      importance: AndroidImportance.DEFAULT,
    });
  }
  const [hour, minute] = time.split(':').map(Number);
  await scheduleNotificationAsync({
    content: { title: 'LEXICON', body: 'Bugünkü kartların seni bekliyor. Birkaç dakika ayırmaya ne dersin?' },
    trigger: { type: SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL },
  });
  return 'scheduled';
}
