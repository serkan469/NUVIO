/**
 * Günlük çalışma hatırlatması (yerel bildirim; sunucu ya da push servisi kullanılmaz).
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL = 'daily-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export type ReminderResult = 'scheduled' | 'denied' | 'cancelled' | 'unsupported';

/** Hatırlatmayı açar/kapatır. Açarken bildirim izni istenir. */
export async function applyReminder(enabled: boolean, time: string): Promise<ReminderResult> {
  if (Platform.OS === 'web') return 'unsupported';
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled) return 'cancelled';

  const current = await Notifications.getPermissionsAsync();
  let granted = current.granted;
  if (!granted && current.canAskAgain) granted = (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return 'denied';

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Günlük hatırlatma',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const [hour, minute] = time.split(':').map(Number);
  await Notifications.scheduleNotificationAsync({
    content: { title: 'LEXICON', body: 'Bugünkü kartların seni bekliyor. Birkaç dakika ayırmaya ne dersin?' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL },
  });
  return 'scheduled';
}
