import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Badge } from '@/components/Badge';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { StatTile } from '@/components/StatTile';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Icon } from '@/components/Icon';
import { Body, Caption, Heading, Title } from '@/components/Typography';
import { WeekChart } from '@/components/WeekChart';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCategoryProgress, getCompletedTopics, getStats } from '@/services/progress';
import { getQuizHistory } from '@/services/quiz';
import { relativeTime } from '@/services/text';
import { useAppTheme } from '@/theme/ThemeProvider';
import { categoryStyle, tint } from '@/theme/tokens';

/** İlerleme: istatistikler, haftalık çalışma, kategori ilerlemesi, tamamlanan konular, test geçmişi */
export default function ProgressScreen() {
  const { colors, isDark } = useAppTheme();
  const q = useDbQuery(async (db) => {
    const [stats, cats, topics, quizzes] = await Promise.all([getStats(db), getCategoryProgress(db), getCompletedTopics(db), getQuizHistory(db, 10)]);
    return { stats, cats, topics, quizzes };
  }, []);

  if (q.error) return <Screen><Title>İlerleme</Title><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen><Title>İlerleme</Title><LoadingState /></Screen>;
  const { stats, cats, topics, quizzes } = q.data;
  const empty = stats.lessonsStarted === 0 && stats.quizCount === 0 && stats.cardsLearned === 0 && stats.weekTotal === 0;

  return (
    <Screen>
      <Title>İlerleme</Title>
      {empty ? (
        <EmptyState
          title="Henüz veri yok"
          message="Ders açtıkça, kart çalıştıkça ve test çözdükçe istatistiklerin burada görünecek."
          action="İlk dersine başla"
          onAction={() => router.push(routes.explore)}
        />
      ) : null}

      <Card>
        <View style={styles.meta}>
          <Icon name="today-outline" size={16} color={colors.primary} />
          <Caption color={colors.primary} style={styles.bold}>Bugün</Caption>
        </View>
        <Heading>{`${stats.cardsReviewedToday} / ${stats.dailyGoal} kart`}</Heading>
        <ProgressBar value={stats.cardsReviewedToday / stats.dailyGoal} />
        <View style={styles.metaWrap}>
          <View style={styles.meta}>
            <Icon name="flame" size={15} color={colors.warning} />
            <Caption>{`${stats.streak} gün seri`}</Caption>
          </View>
          <View style={styles.meta}>
            <Icon name="repeat" size={15} color={colors.secondary} />
            <Caption>{`${stats.dueCount} tekrar bekliyor`}</Caption>
          </View>
        </View>
      </Card>

      <View style={styles.grid}>
        <StatTile icon="albums-outline" label="Öğrenilen kart" value={String(stats.cardsLearned)} color={colors.primary} />
        <StatTile icon="book-outline" label="Tamamlanan ders" value={String(stats.lessonsCompleted)} color={colors.info} />
        <StatTile icon="trophy-outline" label="Çözülen test" value={String(stats.quizCount)} color={colors.warning} />
        <StatTile icon="checkmark-done-outline" label="Doğru oranı" value={stats.accuracy === null ? '—' : `%${Math.round(stats.accuracy * 100)}`} color={colors.success} />
        <StatTile icon="help-circle-outline" label="Cevaplanan soru" value={String(stats.questionsAnswered)} color={colors.secondary} />
        <StatTile icon="time-outline" label="Ders süresi" value={`${stats.studyMinutes} dk`} color={colors.info} />
      </View>

      <SectionHeader title={`Son 7 gün · ${stats.weekTotal} etkinlik`} action="Geçmiş" onAction={() => router.push(routes.history)} />
      <Card>
        <WeekChart days={stats.week} />
        <Body>Kart tekrarları, tamamlanan dersler ve bitirilen testler sayılır.</Body>
      </Card>

      <SectionHeader title="Kategorilere göre" />
      {cats.map((c) => {
        const cs = categoryStyle(c.categoryId, isDark);
        return (
        <Card key={c.categoryId} onPress={() => router.push(routes.category(c.categoryId))} accessibilityLabel={`${c.title}: ${c.completed} / ${c.total}`}>
          <View style={styles.between}>
            <View style={[styles.iconBox, { backgroundColor: tint(cs.color, isDark ? 0.22 : 0.12) }]}>
              <Icon name={cs.icon} size={18} color={cs.color} />
            </View>
            <Heading style={styles.flex}>{c.title}</Heading>
            <Caption style={styles.bold}>{`${c.completed}/${c.total}`}</Caption>
          </View>
          <ProgressBar value={c.total ? c.completed / c.total : 0} color={cs.color} height={6} />
        </Card>
        );
      })}

      <SectionHeader title={`Tamamlanan konular (${topics.length})`} />
      {topics.length ? (
        <View style={styles.wrap}>
          {topics.map((t) => (
            <Badge key={t.id} text={t.title} color={colors.success} />
          ))}
        </View>
      ) : (
        <Body>Bir alt kategorideki tüm dersleri tamamladığında burada listelenir.</Body>
      )}

      <SectionHeader title="Test geçmişi" />
      {quizzes.length ? (
        quizzes.map((r) => (
          <Card key={r.id} onPress={() => router.push(routes.quizResult(r.id))} accessibilityLabel={`${r.title}: ${r.correct} / ${r.total}`}>
            <View style={styles.between}>
              <Heading numberOfLines={1} style={styles.flex}>{r.title}</Heading>
              <Heading color={r.correct / r.total >= 0.5 ? colors.success : colors.danger}>{`${r.correct}/${r.total}`}</Heading>
            </View>
            <View style={styles.meta}>
              <Icon name="time-outline" size={14} color={colors.text2} />
              <Caption>{relativeTime(r.finishedAt)}</Caption>
            </View>
          </Card>
        ))
      ) : (
        <Body>Henüz test çözmedin.</Body>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  bold: { fontWeight: '700' },
  iconBox: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
