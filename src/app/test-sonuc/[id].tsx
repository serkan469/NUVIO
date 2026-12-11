import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Body, Heading, Label, Title } from '@/components/Typography';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getQuizReview } from '@/services/quiz';
import { useAppTheme } from '@/theme/ThemeProvider';

/** Test sonucu: puan, süre ve yanlış cevapların açıklamaları */
export default function QuizResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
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
      <Label>{result.title.toLocaleUpperCase('tr')}</Label>
      <Title>{`${result.correct} / ${result.total}`}</Title>
      <Heading color={pct >= 50 ? colors.success : colors.accent}>{`%${pct} · ${message}`}</Heading>
      <ProgressBar value={result.correct / result.total} color={pct >= 50 ? colors.success : colors.accent} height={10} />
      <Label>{`SÜRE ${Math.floor(secs / 60)} DK ${secs % 60} SN`}</Label>

      <View style={styles.actions}>
        {result.scope.type !== 'review' ? (
          <Button title="Tekrar çöz" variant="secondary" onPress={() => router.replace(routes.quiz(result.scope))} />
        ) : null}
        {wrong.length ? <Button title="Yanlışlarımı tekrar et" onPress={() => router.replace(routes.quiz({ type: 'review' }))} /> : null}
      </View>
      {result.scope.type === 'lesson' ? (
        <Button title="Derse dön" variant="ghost" onPress={() => router.back()} />
      ) : null}

      <SectionHeader title={wrong.length ? `Cevaplar · ${wrong.length} yanlış` : 'Tüm cevaplar doğru'} />
      {items.map((it, i) => (
        <Card key={it.question.id} style={{ borderColor: it.isCorrect ? colors.border : colors.danger }}>
          <Label color={it.isCorrect ? colors.success : colors.danger}>{`${i + 1}. SORU · ${it.isCorrect ? 'DOĞRU' : 'YANLIŞ'}`}</Label>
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
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  link: { flexGrow: 0, alignSelf: 'flex-start', minHeight: 36, paddingHorizontal: 0 },
});
