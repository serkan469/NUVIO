import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Icon } from '@/components/Icon';
import { Body, Caption, Heading } from '@/components/Typography';
import { useDb } from '@/hooks/useDb';
import { routes } from '@/navigation/routes';
import { getCategory, getLesson, getTopic } from '@/services/content';
import { buildQuiz, parseQuizScope, saveQuizResult, type QuizAnswer } from '@/services/quiz';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius, tint } from '@/theme/tokens';
import type { Question } from '@/types/content';

/** Çoktan seçmeli test: cevap anında doğru/yanlış ve açıklama gösterilir; sonunda sonuç kaydedilir */
export default function QuizScreen() {
  const { scope: raw } = useLocalSearchParams<{ scope: string }>();
  const scope = useMemo(() => parseQuizScope(raw ? decodeURIComponent(raw) : undefined), [raw]);
  const db = useDb();
  const { colors, isDark } = useAppTheme();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [title, setTitle] = useState('Test');
  const [error, setError] = useState<Error | null>(null);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [saving, setSaving] = useState(false);
  const started = useRef(0);

  // "Tekrar dene" yeni bir yükleme başlatır
  const [round, setRound] = useState(0);
  const load = () => setRound((r) => r + 1);

  useEffect(() => {
    if (!scope) return;
    let alive = true;
    (async () => {
      try {
        const qs = await buildQuiz(db, scope);
        const name =
          scope.type === 'lesson'
            ? (await getLesson(db, scope.id))?.title
            : scope.type === 'topic'
              ? (await getTopic(db, scope.id))?.title
              : scope.type === 'category'
                ? (await getCategory(db, scope.id))?.title
                : scope.type === 'mixed'
                  ? 'Karışık alıştırma'
                  : 'Yanlışlarımı tekrar et';
        if (!alive) return;
        setError(null);
        setTitle(name ?? 'Test');
        setQuestions(qs);
        setIndex(0);
        setChosen(null);
        setAnswers([]);
        started.current = Date.now();
      } catch (e) {
        if (alive) setError(e instanceof Error ? e : new Error(String(e)));
      }
    })();
    return () => {
      alive = false;
    };
  }, [db, scope, round]);

  if (!scope) {
    return (
      <Screen>
        <EmptyState title="Geçersiz test" message="Bu test bulunamadı." action="Keşfet'e dön" onAction={() => router.replace(routes.explore)} />
      </Screen>
    );
  }
  if (error) return <Screen><ErrorState error={error} onRetry={load} /></Screen>;
  if (!questions) return <Screen><LoadingState label="Sorular hazırlanıyor…" /></Screen>;
  if (questions.length === 0) {
    return (
      <Screen>
        <Stack.Screen options={{ title }} />
        <EmptyState
          title="Soru yok"
          message={scope.type === 'review' ? 'Tekrar edilecek yanlış cevabın yok. Tebrikler!' : 'Bu kapsamda henüz soru bulunmuyor.'}
          action="Geri dön"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const q = questions[index];
  const answered = chosen !== null;
  const last = index === questions.length - 1;
  const correctSoFar = answers.filter((a) => questions.find((x) => x.id === a.questionId)?.answerIndex === a.chosenIndex).length;

  const choose = (i: number) => {
    if (answered) return;
    setChosen(i);
    setAnswers((a) => [...a, { questionId: q.id, chosenIndex: i }]);
  };

  const next = async () => {
    if (!last) {
      setIndex(index + 1);
      setChosen(null);
      return;
    }
    setSaving(true);
    try {
      const saved = await saveQuizResult(db, scope, answers, Date.now() - started.current);
      router.replace(routes.quizResult(saved.id));
    } catch (e) {
      Alert.alert('Sonuç kaydedilemedi', e instanceof Error ? e.message : String(e));
      setSaving(false);
    }
  };

  const quit = () => {
    if (!answers.length) return router.back();
    Alert.alert('Testten çıkılsın mı?', 'Bu testteki cevapların kaydedilmeyecek.', [
      { text: 'Devam et', style: 'cancel' },
      { text: 'Çık', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  return (
    <Screen>
      <Stack.Screen
        options={{
          title,
          headerLeft: () => (
            <Pressable accessibilityRole="button" onPress={quit} hitSlop={10}>
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>Kapat</Text>
            </Pressable>
          ),
        }}
      />
      <View style={styles.row}>
        <Caption style={styles.bold}>{`Soru ${index + 1} / ${questions.length}`}</Caption>
        <View style={styles.tally}>
          <Icon name="checkmark-circle" size={15} color={colors.success} />
          <Caption>{`${correctSoFar} doğru`}</Caption>
        </View>
      </View>
      <ProgressBar value={(index + (answered ? 1 : 0)) / questions.length} />
      <Heading style={styles.prompt}>{q.prompt}</Heading>
      <View style={styles.choices}>
        {q.choices.map((c, i) => {
          const isRight = i === q.answerIndex;
          const isChosen = i === chosen;
          const border = answered ? (isRight ? colors.success : isChosen ? colors.danger : colors.border) : colors.border;
          const tone = answered && (isRight || isChosen) ? (isRight ? colors.success : colors.danger) : null;
          const bg = tone ? tint(tone, isDark ? 0.22 : 0.1) : colors.card;
          const fg = colors.text;
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityState={{ disabled: answered, selected: isChosen }}
              accessibilityLabel={`${String.fromCharCode(65 + i)} şıkkı: ${c}${answered && isRight ? ', doğru cevap' : ''}`}
              onPress={() => choose(i)}
              style={({ pressed }) => [styles.choice, { borderColor: border, backgroundColor: bg, opacity: pressed && !answered ? 0.8 : 1 }]}
            >
              <View style={[styles.letterBox, { backgroundColor: tone ?? colors.primarySoft }]}>
                <Text style={[styles.letter, { color: tone ? '#FFFFFF' : colors.primary }]}>{String.fromCharCode(65 + i)}</Text>
              </View>
              <Text style={[styles.choiceText, { color: fg }]}>{c}</Text>
              {answered && isRight ? <Icon name="checkmark-circle" size={22} color={colors.success} /> : null}
              {answered && isChosen && !isRight ? <Icon name="close-circle" size={22} color={colors.danger} /> : null}
            </Pressable>
          );
        })}
      </View>
      {answered ? (
        <Card style={{ borderColor: chosen === q.answerIndex ? colors.success : colors.danger }}>
          <View style={styles.tally}>
            <Icon
              name={chosen === q.answerIndex ? 'checkmark-circle' : 'close-circle'}
              size={18}
              color={chosen === q.answerIndex ? colors.success : colors.danger}
            />
            <Caption color={chosen === q.answerIndex ? colors.success : colors.danger} style={styles.bold}>
              {chosen === q.answerIndex ? 'Doğru' : 'Yanlış'}
            </Caption>
          </View>
          {chosen !== q.answerIndex ? <Heading>{`Doğru cevap: ${q.choices[q.answerIndex]}`}</Heading> : null}
          <Body style={{ color: colors.text }}>{q.explanation}</Body>
        </Card>
      ) : null}
      <Button title={last ? 'Sonucu gör' : 'Sonraki soru'} onPress={next} disabled={!answered} busy={saving} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tally: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bold: { fontWeight: '700' },
  letterBox: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  prompt: { fontSize: 21, lineHeight: 28 },
  choices: { gap: 10 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderRadius: radius.lg, padding: 14, minHeight: 56 },
  letter: { fontWeight: '800', fontSize: 14 },
  choiceText: { flex: 1, fontSize: 16, lineHeight: 22 },
});
