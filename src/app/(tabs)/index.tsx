import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Badge, LevelBadge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { LessonRow } from '@/components/LessonRow';
import { LogoHeader } from '@/components/Logo';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { ErrorState, LoadingState } from '@/components/States';
import { Body, Heading, Label } from '@/components/Typography';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCategories, getLessonOfTheDay, getRecommendations } from '@/services/content';
import { getContinueLesson, getRecentLessons, getStats } from '@/services/progress';
import { relativeTime } from '@/services/text';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 6) return 'İyi geceler';
  if (h < 12) return 'Günaydın';
  if (h < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

/** Ana Sayfa: günlük hedef, devam et, günün içeriği, kategoriler, son görüntülenenler, öneriler */
export default function HomeScreen() {
  const { colors } = useAppTheme();
  const q = useDbQuery(
    async (db) => {
      const [stats, cont, today, categories, recent, recs] = await Promise.all([
        getStats(db),
        getContinueLesson(db),
        getLessonOfTheDay(db),
        getCategories(db),
        getRecentLessons(db, 6),
        getRecommendations(db, 3),
      ]);
      return { stats, cont, today, categories, recent, recs };
    },
    [],
  );

  if (q.error) return <Screen><LogoHeader /><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen><LogoHeader /><LoadingState /></Screen>;
  const { stats, cont, today, categories, recent, recs } = q.data;
  const goalDone = stats.cardsReviewedToday >= stats.dailyGoal;

  return (
    <Screen>
      <LogoHeader />

      {/* Günlük hedef */}
      <Card style={{ backgroundColor: colors.text, borderColor: colors.text }}>
        <Label color={colors.onInk}>{`${greeting().toLocaleUpperCase('tr')} · GÜNLÜK HEDEF`}</Label>
        <Heading color={colors.onInk}>
          {goalDone ? 'Bugünkü hedefini tamamladın!' : `${stats.cardsReviewedToday} / ${stats.dailyGoal} kart`}
        </Heading>
        <ProgressBar value={stats.cardsReviewedToday / stats.dailyGoal} color={colors.accent} />
        <View style={styles.goalRow}>
          <Label color={colors.onInk}>{`🔥 ${stats.streak} GÜN SERİ`}</Label>
          <Label color={colors.onInk}>{`${stats.dueCount} TEKRAR BEKLİYOR`}</Label>
        </View>
        {stats.dueCount > 0 ? (
          <Button title="Tekrar et" variant="secondary" onPress={() => router.push(routes.study({ type: 'due' }))} />
        ) : null}
      </Card>

      {/* Devam et */}
      {cont ? (
        <>
          <SectionHeader title="Devam et" />
          <Card onPress={() => router.push(routes.lesson(cont.id))} accessibilityLabel={`Devam et: ${cont.title}`}>
            <View style={styles.badges}>
              <LevelBadge level={cont.level} />
              <Badge text={relativeTime(cont.progress.lastOpenedAt)} />
            </View>
            <Heading>{cont.title}</Heading>
            <ProgressBar value={cont.cardCount ? cont.progress.lastCardIndex / cont.cardCount : 0} color={colors.accent} />
            <Label>{`${Math.min(cont.progress.lastCardIndex, cont.cardCount)} / ${cont.cardCount} KART`}</Label>
          </Card>
        </>
      ) : null}

      {/* Günün içeriği */}
      {today ? (
        <>
          <SectionHeader title="Günün içeriği" />
          <LessonRow lesson={today} />
        </>
      ) : null}

      {/* Kategoriler */}
      <SectionHeader title="Kategoriler" action="Tümü" onAction={() => router.push(routes.explore)} />
      <View style={styles.grid}>
        {categories.map((c) => (
          <Card key={c.id} style={styles.cat} onPress={() => router.push(routes.category(c.id))} accessibilityLabel={c.title}>
            <View style={[styles.dot, { backgroundColor: c.color === '#141413' ? colors.text : c.color }]} />
            <Heading numberOfLines={2}>{c.title}</Heading>
            <Label>{`${c.topicCount} KONU · ${c.lessonCount} DERS`}</Label>
          </Card>
        ))}
      </View>

      {/* Son görüntülenen */}
      {recent.length ? (
        <>
          <SectionHeader title="Son görüntülenenler" action="Geçmiş" onAction={() => router.push(routes.history)} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hlist}>
            {recent.map((l) => (
              <Card key={l.id} style={styles.recent} onPress={() => router.push(routes.lesson(l.id))} accessibilityLabel={l.title}>
                <Label>{relativeTime(l.lastOpenedAt).toLocaleUpperCase('tr')}</Label>
                <Heading numberOfLines={2} style={styles.recentTitle}>{l.title}</Heading>
                {l.status === 'completed' ? <Badge text="Tamamlandı" color={colors.success} /> : null}
              </Card>
            ))}
          </ScrollView>
        </>
      ) : (
        <Card>
          <Heading>Hoş geldin!</Heading>
          <Body>Bir kategori seçerek başla. İlerlemen, favorilerin ve test sonuçların yalnızca bu cihazda saklanır.</Body>
        </Card>
      )}

      {/* Öneriler */}
      {recs.length ? (
        <>
          <SectionHeader title="Sana önerilenler" />
          {recs.map((l) => (
            <LessonRow key={l.id} lesson={l} />
          ))}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  goalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  badges: { flexDirection: 'row', gap: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cat: { flexBasis: '47%', flexGrow: 1, minHeight: 130, borderRadius: radius.lg },
  dot: { width: 14, height: 14, borderRadius: 4 },
  hlist: { gap: 12, paddingRight: 8 },
  recent: { width: 200, minHeight: 120 },
  recentTitle: { fontSize: 16 },
});
