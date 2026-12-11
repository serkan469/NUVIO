import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useDb } from '@/hooks/useDb';
import { routes } from '@/navigation/routes';
import { skipPlanLesson, type DailyPlan, type PlanItem } from '@/services/plan';
import { useAppTheme } from '@/theme/ThemeProvider';
import { categoryStyle, tint } from '@/theme/tokens';
import { Card } from './Card';
import { Icon } from './Icon';
import { ProgressBar } from './ProgressBar';
import { Caption, Heading } from './Typography';

/**
 * Bugünkü kişisel plan. Her öğe neden önerildiğini gösterir; ders öğeleri atlanabilir
 * (atlanan ders 7 gün önerilmez). Tamamlanan öğeler işaretlenir.
 */
export function PlanCard({ plan, progress, onChanged }: { plan: DailyPlan; progress: { done: Set<string>; reviewDone: boolean }; onChanged: () => void }) {
  const db = useDb();
  const { colors, isDark } = useAppTheme();
  const [busy, setBusy] = useState(false);

  const isDone = (i: PlanItem) => (i.kind === 'review' ? progress.reviewDone : progress.done.has(i.lessonId));
  const doneCount = plan.items.filter(isDone).length;

  const skip = async (lessonId: string) => {
    setBusy(true);
    try {
      await skipPlanLesson(db, lessonId);
      onChanged();
    } catch (e) {
      Alert.alert('Plan güncellenemedi', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card style={styles.noGap}>
      <View style={styles.head}>
        <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
          <Icon name="calendar-outline" size={20} color={colors.primary} />
        </View>
        <View style={styles.flex}>
          <Heading>Bugünkü planın</Heading>
          <Caption>{plan.items.length ? `${plan.totalMinutes} dk · ${doneCount} / ${plan.items.length} tamamlandı` : 'Plan oluşturulamadı'}</Caption>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Plan tercihlerini değiştir" hitSlop={8} onPress={() => router.push(routes.profile)}>
          <Icon name="options-outline" size={20} color={colors.text2} />
        </Pressable>
      </View>
      {plan.items.length ? <ProgressBar value={doneCount / plan.items.length} height={4} /> : null}
      {plan.items.length === 0 ? (
        <Caption style={styles.empty}>Seçtiğin alanlarda şu an önerilecek yeni ders kalmadı. Profil’den ilgi alanı ekleyebilirsin.</Caption>
      ) : null}
      {plan.items.map((item) => {
        const done = isDone(item);
        const cs = item.kind === 'lesson' ? categoryStyle(item.categoryId, isDark) : { color: colors.info, icon: 'refresh-outline' as const };
        const title = item.kind === 'review' ? `${item.count} kartı tekrar et` : item.title;
        const open = () => router.push(item.kind === 'review' ? routes.study({ type: 'due' }) : routes.lesson(item.lessonId));
        return (
          <View key={item.kind === 'review' ? 'review' : item.lessonId} style={[styles.row, { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${title}, ${item.minutes} dakika. ${item.reason}${done ? '. Tamamlandı' : ''}`}
              onPress={open}
              style={({ pressed }) => [styles.main, { opacity: pressed ? 0.6 : 1 }]}
            >
              <View style={[styles.iconSm, { backgroundColor: done ? tint(colors.success, 0.14) : tint(cs.color, isDark ? 0.22 : 0.12) }]}>
                <Icon name={done ? 'checkmark' : cs.icon} size={17} color={done ? colors.success : cs.color} />
              </View>
              <View style={styles.flex}>
                <Heading numberOfLines={2} style={done ? { ...styles.itemTitle, ...styles.doneText } : styles.itemTitle}>{title}</Heading>
                <Caption numberOfLines={2}>{`${item.minutes} dk · ${item.reason}`}</Caption>
              </View>
            </Pressable>
            {item.kind === 'lesson' && !done ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.title} dersini bugünkü plandan çıkar`}
                disabled={busy}
                hitSlop={10}
                onPress={() => skip(item.lessonId)}
                style={styles.skip}
              >
                <Caption color={colors.primary} style={styles.bold}>Atla</Caption>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  noGap: { gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1, gap: 2 },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconSm: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 10 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  itemTitle: { fontSize: 15 },
  doneText: { textDecorationLine: 'line-through', opacity: 0.6 },
  skip: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  bold: { fontWeight: '700' },
  empty: { paddingTop: 4 },
});
