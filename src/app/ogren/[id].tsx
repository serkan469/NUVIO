import { router, Stack, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Icon, type IconName } from '@/components/Icon';
import { ActivityView } from '@/components/learning/ActivityView';
import { ProgressBar } from '@/components/ProgressBar';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Body, Caption, Heading, Title } from '@/components/Typography';
import { useDb } from '@/hooks/useDb';
import { routes } from '@/navigation/routes';
import { getLesson } from '@/services/content';
import { buildFlow, finishFlow, getMethod, saveActivityResult } from '@/services/learning';
import { openLesson } from '@/services/progress';
import { useAppTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import type { Lesson } from '@/types/content';
import type { Activity, ActivityOutcome } from '@/types/learning';

/**
 * Öğrenme akışı: dersin yöntem karışımı adım adım (önce tahmin et → hikâye/benzetme → eşleştir →
 * kendi cümlenle açıkla → hatırlama kontrolü). Her adımın sonucu cihazda kaydedilir.
 */
export default function LearnScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useDb();
  const { colors } = useAppTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [lesson, setLesson] = useState<Lesson | null | undefined>(undefined);
  const [steps, setSteps] = useState<Activity[]>([]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<ActivityOutcome[]>([]);
  const [error, setError] = useState<Error | null>(null);
  const [firstTime, setFirstTime] = useState(false);
  const [round, setRound] = useState(0);

  // Akış bir kez kurulur (ekrana geri dönüldüğünde yeniden karışmaz)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const l = id ? await getLesson(db, id) : null;
        if (!alive) return;
        if (!l) {
          setLesson(null);
          return;
        }
        await openLesson(db, l.id);
        const flow = await buildFlow(db, l.id);
        if (!alive) return;
        setLesson(l);
        setSteps(flow);
        setIndex(0);
        setResults([]);
        setError(null);
      } catch (e) {
        if (alive) setError(e instanceof Error ? e : new Error(String(e)));
      }
    })();
    return () => {
      alive = false;
    };
  }, [db, id, round]);

  if (error) return <SafeAreaView style={styles.root}><ErrorState error={error} onRetry={() => setRound((r) => r + 1)} /></SafeAreaView>;
  if (lesson === undefined) return <SafeAreaView style={styles.root}><LoadingState /></SafeAreaView>;
  if (lesson === null || !steps.length) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.bg }]}>
        <EmptyState title="Bu ders için etkinlik yok" message="Dersi okuyup kartlarla çalışabilirsin." action="Geri dön" onAction={() => router.back()} />
      </SafeAreaView>
    );
  }

  const finished = index >= steps.length;
  const current = steps[Math.min(index, steps.length - 1)];
  const method = getMethod(current.method);

  const onComplete = async (outcome: ActivityOutcome) => {
    try {
      await saveActivityResult(db, current, outcome);
    } catch (e) {
      Alert.alert('Sonuç kaydedilemedi', e instanceof Error ? e.message : String(e));
    }
    const next = [...results, outcome];
    setResults(next);
    if (index + 1 >= steps.length) {
      try {
        setFirstTime((await finishFlow(db, lesson.id)).firstTime);
      } catch (e) {
        Alert.alert('Ders tamamlanamadı', e instanceof Error ? e.message : String(e));
      }
    }
    setIndex((i) => i + 1);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const leave = () => {
    if (finished || index === 0) return router.back();
    Alert.alert('Akıştan çıkılsın mı?', 'Tamamladığın adımlar kaydedildi. Ders tamamlandı sayılmaz.', [
      { text: 'Devam et', style: 'cancel' },
      { text: 'Çık', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.root, { backgroundColor: colors.bg }]}>
      <Stack.Screen
        options={{
          title: lesson.title,
          headerLeft: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Kapat" onPress={leave} hitSlop={12}>
              <Icon name="close" size={24} color={colors.text} />
            </Pressable>
          ),
        }}
      />
      <View style={styles.top}>
        <ProgressBar value={finished ? 1 : index / steps.length} />
        <Caption>{finished ? 'Tamamlandı' : `Adım ${index + 1} / ${steps.length}`}</Caption>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {finished ? (
          <Summary lesson={lesson} steps={steps} results={results} firstTime={firstTime} />
        ) : (
          <>
            {method ? (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Yöntem: ${method.title}. Nasıl çalıştığını gör.`}
                onPress={() => router.push(routes.method(method.id))}
                style={[styles.methodChip, { backgroundColor: colors.primarySoft }]}
              >
                <Icon name={method.icon as IconName} size={16} color={colors.primary} />
                <Caption color={colors.primary} style={styles.bold}>{method.title}</Caption>
                <Icon name="information-circle-outline" size={15} color={colors.primary} />
              </Pressable>
            ) : null}
            <Card>
              <ActivityView key={current.id} activity={current} onComplete={onComplete} />
            </Card>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Summary({ lesson, steps, results, firstTime }: { lesson: Lesson; steps: Activity[]; results: ActivityOutcome[]; firstTime: boolean }) {
  const { colors } = useAppTheme();
  const graded = results.filter((r) => r === 'correct' || r === 'incorrect');
  const correct = results.filter((r) => r === 'correct').length;
  const used = [...new Set(steps.map((s) => s.method))].map((m) => getMethod(m)).filter((m) => m !== null);
  return (
    <View style={styles.gap}>
      <View style={[styles.hero, { backgroundColor: colors.primaryFill }]}>
        <Icon name="sparkles-outline" size={28} color="#FFFFFF" />
        <Title color="#FFFFFF">{firstTime ? 'Ders tamamlandı!' : 'Akış tamamlandı'}</Title>
        <Body color="rgba(255,255,255,0.9)">
          {graded.length ? `Cevaplı adımlarda ${correct}/${graded.length} doğru.` : 'Tüm adımları bitirdin.'}
        </Body>
      </View>
      <Heading>Bu derste kullandığın yöntemler</Heading>
      <View style={styles.wrap}>
        {used.map((m) => (
          <Pressable key={m.id} accessibilityRole="link" onPress={() => router.push(routes.method(m.id))}>
            <Badge text={`${m.letter} · ${m.title}`} color={colors.primary} />
          </Pressable>
        ))}
      </View>
      <Caption>
        Yanlış yaptığın yerler sorun değil: hatırlamaya çalışmak, cevabı hemen görmekten daha kalıcı öğrenmeye yardımcı olur. Kartları birkaç gün sonra tekrar etmek (aralıklı tekrar) bilgiyi pekiştirir.
      </Caption>
      <Button title="Kartlarla tekrar et" icon="albums-outline" onPress={() => router.replace(routes.study({ type: 'lesson', id: lesson.id }))} />
      <View style={styles.row}>
        <Button title="Derse dön" variant="secondary" onPress={() => router.back()} />
        <Button title="Test çöz" variant="secondary" icon="trophy-outline" onPress={() => router.replace(routes.quiz({ type: 'lesson', id: lesson.id }))} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { paddingHorizontal: space.xl, paddingTop: space.sm, gap: 6 },
  content: { padding: space.xl, gap: space.lg, paddingBottom: 48 },
  methodChip: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  bold: { fontWeight: '700' },
  gap: { gap: space.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', gap: 10 },
  hero: { borderRadius: 24, padding: 20, gap: 8 },
});
