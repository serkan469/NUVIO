import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Badge } from '@/components/Badge';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { StatTile } from '@/components/StatTile';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Body, Heading, Label, Title } from '@/components/Typography';
import { WeekChart } from '@/components/WeekChart';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCategoryProgress, getCompletedTopics, getStats } from '@/services/progress';
import { getQuizHistory } from '@/services/quiz';
import { relativeTime } from '@/services/text';
import { useAppTheme } from '@/theme/ThemeProvider';
import { categoryStyle } from '@/theme/tokens';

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
        <Label>BUGÜN</Label>
        <Heading>{`${stats.cardsReviewedToday} / ${stats.dailyGoal} kart`}</Heading>
        <ProgressBar value={stats.cardsReviewedToday / stats.dailyGoal} color={colors.accent} />
        <Label>{`🔥 ${stats.streak} GÜN SERİ · ${stats.dueCount} TEKRAR BEKLİYOR`}</Label>
      </Card>

      <View style={styles.grid}>
        <StatTile label="Öğrenilen kart" value={String(stats.cardsLearned)} color={colors.primary} />
        <StatTile label="Tamamlanan ders" value={String(stats.lessonsCompleted)} />
        <StatTile label="Çözülen test" value={String(stats.quizCount)} />
        <StatTile label="Doğru oranı" value={stats.accuracy === null ? '—' : `%${Math.round(stats.accuracy * 100)}`} color={colors.success} />
        <StatTile label="Cevaplanan soru" value={String(stats.questionsAnswered)} />
        <StatTile label="Ders süresi" value={`${stats.studyMinutes} dk`} color={colors.accent} />
      </View>

      <SectionHeader title={`Son 7 gün · ${stats.weekTotal} etkinlik`} action="Geçmiş" onAction={() => router.push(routes.history)} />
      <Card>
        <WeekChart days={stats.week} />
        <Body>Kart tekrarları, tamamlanan dersler ve bitirilen testler sayılır.</Body>
      </Card>

      <SectionHeader title="Kategorilere göre" />
      {cats.map((c) => (
        <Card key={c.categoryId} onPress={() => router.push(routes.category(c.categoryId))} accessibilityLabel={`${c.title}: ${c.completed} / ${c.total}`}>
          <View style={styles.between}>
            <Heading>{c.title}</Heading>
            <Label>{`${c.completed}/${c.total}`}</Label>
          </View>
          <ProgressBar value={c.total ? c.completed / c.total : 0} color={categoryStyle(c.categoryId, isDark).color} height={6} />
        </Card>
      ))}

      <SectionHeader title={`Tamamlanan konular (${topics.length})`} />
      {topics.length ? (
        <View style={styles.wrap}>
          {topics.map((t) => (
            <Badge key={t.id} text={`✓ ${t.title}`} color={colors.success} />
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
              <Heading color={r.correct / r.total >= 0.5 ? colors.success : colors.accent}>{`${r.correct}/${r.total}`}</Heading>
            </View>
            <Label>{relativeTime(r.finishedAt).toLocaleUpperCase('tr')}</Label>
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
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
