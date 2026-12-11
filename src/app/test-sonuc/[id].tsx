import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Icon } from '@/components/Icon';
import { Body, Caption, Heading, Title } from '@/components/Typography';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getQuizReview } from '@/services/quiz';
import { useAppTheme } from '@/theme/ThemeProvider';
import { softShadow } from '@/theme/tokens';

/** Test sonucu: puan, süre ve yanlış cevapların açıklamaları */
export default function QuizResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useAppTheme();
  const q = useDbQuery((db) => getQuizReview(db, Number(id)), [id]);

  if (q.error) return <Screen><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (q.data === undefined) return <Screen><LoadingState /></Screen>;
  if (q.data === null) {
    return (
      <Screen>
        <EmptyState title="Sonuç bulunamadı" message="Bu test sonucu silinmiş olabilir." action="İlerleme'ye git" onAction={() => router.replace(routes.progress)} />
      </Screen>
    );
  }
  const { result, items } = q.data;
  const pct = Math.round((result.correct / result.total) * 100);
  const wrong = items.filter((i) => !i.isCorrect);
  const secs = Math.round(result.durationMs / 1000);
  const message = pct >= 90 ? 'Mükemmel!' : pct >= 70 ? 'Çok iyi!' : pct >= 50 ? 'İyi gidiyorsun.' : 'Biraz daha tekrar iyi olur.';

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Test sonucu' }} />
      <View style={[styles.hero, { backgroundColor: colors.primaryFill }, softShadow(colors.primaryFill, isDark)]}>
        <Caption color="rgba(255,255,255,0.85)" style={styles.bold}>{result.title}</Caption>
        <View style={styles.scoreRow}>
          <View style={styles.trophy}>
            <Icon name={pct >= 50 ? 'trophy' : 'barbell-outline'} size={28} color={colors.gold} />
          </View>
          <View style={styles.flex}>
            <Title color="#FFFFFF">{`${result.correct} / ${result.total}`}</Title>
            <Body color="rgba(255,255,255,0.9)">{`%${pct} · ${message}`}</Body>
          </View>
        </View>
        <ProgressBar value={result.correct / result.total} color="#FFFFFF" track="rgba(255,255,255,0.25)" height={8} />
        <View style={styles.meta}>
          <Icon name="time-outline" size={14} color="rgba(255,255,255,0.85)" />
          <Caption color="rgba(255,255,255,0.85)">{`Süre: ${Math.floor(secs / 60)} dk ${secs % 60} sn`}</Caption>
        </View>
      </View>

      <View style={styles.actions}>
        {result.scope.type !== 'review' ? (
          <Button title="Tekrar çöz" icon="refresh" variant="secondary" onPress={() => router.replace(routes.quiz(result.scope))} />
        ) : null}
        {wrong.length ? <Button title="Yanlışlarımı tekrar et" icon="repeat" onPress={() => router.replace(routes.quiz({ type: 'review' }))} /> : null}
      </View>
      {result.scope.type === 'lesson' ? (
        <Button title="Derse dön" variant="ghost" onPress={() => router.back()} />
      ) : null}

      <SectionHeader title={wrong.length ? `Cevaplar · ${wrong.length} yanlış` : 'Tüm cevaplar doğru'} />
      {items.map((it, i) => (
        <Card key={it.question.id} style={{ borderColor: it.isCorrect ? colors.border : colors.danger }}>
          <View style={styles.meta}>
            <Icon name={it.isCorrect ? 'checkmark-circle' : 'close-circle'} size={16} color={it.isCorrect ? colors.success : colors.danger} />
            <Caption color={it.isCorrect ? colors.success : colors.danger} style={styles.bold}>
              {`${i + 1}. soru · ${it.isCorrect ? 'Doğru' : 'Yanlış'}`}
            </Caption>
          </View>
          <Heading>{it.question.prompt}</Heading>
          {!it.isCorrect ? <Body color={colors.danger}>{`Senin cevabın: ${it.question.choices[it.chosenIndex] ?? '—'}`}</Body> : null}
          <Body color={colors.success}>{`Doğru cevap: ${it.question.choices[it.question.answerIndex]}`}</Body>
          <Body style={{ color: colors.text }}>{it.question.explanation}</Body>
          <Button title="Dersi aç" variant="ghost" onPress={() => router.push(routes.lesson(it.question.lessonId))} style={styles.link} />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 20, padding: 18, gap: 12 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  trophy: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bold: { fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  link: { flexGrow: 0, alignSelf: 'flex-start', minHeight: 36, paddingHorizontal: 0 },
});
