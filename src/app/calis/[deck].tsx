import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FavoriteButton } from '@/components/FavoriteButton';
import { FlipCard } from '@/components/FlipCard';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Icon } from '@/components/Icon';
import { Body, Caption, Heading, Title } from '@/components/Typography';
import { useDb } from '@/hooks/useDb';
import { routes } from '@/navigation/routes';
import { getCardStates, getStudyCards, GRADE_LABEL, GRADES, parseStudyDeck, previewInterval, reviewCard, type CardState, type Grade } from '@/services/cards';
import { getLesson } from '@/services/content';
import { getFavoriteIds, toggleFavorite } from '@/services/favorites';
import { completeLesson, getLessonProgress, saveLessonPosition } from '@/services/progress';
import { useAppTheme } from '@/theme/ThemeProvider';
import { tint } from '@/theme/tokens';
import type { Flashcard } from '@/types/content';

const TITLES = { due: 'Tekrar edilecekler', favorites: 'Kaydedilen kelimeler', custom: 'Kişisel kartlarım', lesson: 'Kart çalış' } as const;

/**
 * Kart çalışma: kartı çevir ve ne kadar iyi hatırladığını dört dereceyle işaretle
 * (Tekrar / Zor / İyi / Kolay). Her düğme, kartın bir sonraki tekrar zamanını gösterir.
 * Liste oturum başında sabitlenir (tekrar listesi çalışırken değişse de kartlar kaybolmaz).
 */
export default function StudyScreen() {
  const { deck: raw } = useLocalSearchParams<{ deck: string }>();
  const deck = useMemo(() => parseStudyDeck(raw ? decodeURIComponent(raw) : undefined), [raw]);
  const db = useDb();
  const { colors } = useAppTheme();
  const [cards, setCards] = useState<Flashcard[] | null>(null);
  const [lessonTitle, setLessonTitle] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [tally, setTally] = useState({ known: 0, again: 0 });
  const [favs, setFavs] = useState<Set<string>>(new Set());
  const [states, setStates] = useState<Map<string, CardState>>(new Map());
  const [finished, setFinished] = useState(false);
  const [lessonDone, setLessonDone] = useState(false);
  // "Baştan çalış" ve "Tekrar dene" yeni bir tur başlatır
  const [round, setRound] = useState(0);
  const load = () => setRound((r) => r + 1);

  useEffect(() => {
    if (!deck) return;
    let alive = true;
    (async () => {
      try {
        const list = await getStudyCards(db, deck);
        let start = 0;
        let title: string | null = null;
        let done = false;
        if (deck.type === 'lesson') {
          const [lesson, progress] = await Promise.all([getLesson(db, deck.id), getLessonProgress(db, deck.id)]);
          title = lesson?.title ?? null;
          done = progress?.status === 'completed';
          if (progress && progress.lastCardIndex > 0 && progress.lastCardIndex < list.length) start = progress.lastCardIndex;
        }
        const [f, st] = await Promise.all([getFavoriteIds(db, 'flashcard'), getCardStates(db, list.map((c) => c.id))]);
        if (!alive) return;
        setStates(st);
        setError(null);
        setLessonTitle(title);
        setLessonDone(done);
        setCards(list);
        setIndex(start);
        setFavs(f);
        setFinished(false);
        setTally({ known: 0, again: 0 });
      } catch (e) {
        if (alive) setError(e instanceof Error ? e : new Error(String(e)));
      }
    })();
    return () => {
      alive = false;
    };
  }, [db, deck, round]);

  if (!deck) {
    return (
      <Screen>
        <EmptyState title="Geçersiz deste" message="Bu kart destesi bulunamadı." action="Kartlarım'a dön" onAction={() => router.replace(routes.myCards)} />
      </Screen>
    );
  }
  const title = deck.type === 'lesson' ? lessonTitle ?? TITLES.lesson : TITLES[deck.type];
  if (error) return <Screen><Stack.Screen options={{ title }} /><ErrorState error={error} onRetry={load} /></Screen>;
  if (!cards) return <Screen><Stack.Screen options={{ title }} /><LoadingState /></Screen>;
  if (cards.length === 0) {
    const msg =
      deck.type === 'due'
        ? 'Şu anda tekrar zamanı gelmiş kart yok. Yeni kartlar çalıştıkça burada görünecek.'
        : deck.type === 'favorites'
          ? 'Ders sayfalarındaki yıldız işaretine dokunarak kelime kaydedebilirsin.'
          : deck.type === 'custom'
            ? 'Henüz kişisel kartın yok.'
            : 'Bu derste kart bulunmuyor.';
    return (
      <Screen>
        <Stack.Screen options={{ title }} />
        <EmptyState
          title="Çalışılacak kart yok"
          message={msg}
          action={deck.type === 'custom' ? 'Kart oluştur' : 'Keşfet'}
          onAction={() => router.replace(deck.type === 'custom' ? routes.cardEditor() : routes.explore)}
        />
      </Screen>
    );
  }

  const card = cards[Math.min(index, cards.length - 1)];

  const answer = async (grade: Grade) => {
    if (saving) return;
    setSaving(true);
    try {
      const next0 = await reviewCard(db, card.id, grade);
      setStates((m) => new Map(m).set(card.id, next0));
      const key = grade === 'again' ? 'again' : 'known';
      setTally((t) => ({ ...t, [key]: t[key] + 1 }));
      const next = index + 1;
      if (deck.type === 'lesson') await saveLessonPosition(db, deck.id, next >= cards.length ? 0 : next);
      setFlipped(false);
      if (next >= cards.length) setFinished(true);
      else setIndex(next);
    } catch (e) {
      Alert.alert('Kaydedilemedi', e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const onFav = async () => {
    try {
      const on = await toggleFavorite(db, 'flashcard', card.id);
      setFavs((s) => {
        const n = new Set(s);
        if (on) n.add(card.id);
        else n.delete(card.id);
        return n;
      });
    } catch (e) {
      Alert.alert('Kaydedilemedi', e instanceof Error ? e.message : String(e));
    }
  };

  if (finished) {
    return (
      <Screen>
        <Stack.Screen options={{ title }} />
        <Title>Tur tamamlandı</Title>
        <Card>
          <Heading>{`${tally.known} hatırlandı · ${tally.again} tekrar`}</Heading>
          <ProgressBar value={tally.known / Math.max(1, tally.known + tally.again)} color={colors.success} />
          <Body>
            {tally.again
              ? '"Tekrar" dediğin kartlar Kartlarım › Tekrar listesine eklendi.'
              : 'Kartlar, verdiğin cevaba göre zamanı gelince yeniden sorulacak.'}
          </Body>
        </Card>
        {deck.type === 'lesson' ? (
          <>
            {!lessonDone ? (
              <Button
                title="Dersi tamamla"
                icon="checkmark-circle-outline"
                variant="success"
                onPress={async () => {
                  try {
                    await completeLesson(db, deck.id);
                    setLessonDone(true);
                  } catch (e) {
                    Alert.alert('Kaydedilemedi', e instanceof Error ? e.message : String(e));
                  }
                }}
              />
            ) : (
              <Body style={styles.center}>Ders tamamlandı ✓</Body>
            )}
            <Button title="Teste başla" variant="secondary" onPress={() => router.replace(routes.quiz({ type: 'lesson', id: deck.id }))} />
          </>
        ) : null}
        <Button title="Baştan çalış" variant="secondary" onPress={load} />
        <Button title="Bitir" variant="ghost" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title, headerRight: () => <FavoriteButton active={favs.has(card.id)} onPress={onFav} label={`${card.front} kartını kaydet`} /> }} />
      <View style={styles.progressRow}>
        <Caption style={styles.bold}>{`Kart ${index + 1} / ${cards.length}`}</Caption>
        <View style={styles.tally}>
          <Icon name="checkmark-circle" size={15} color={colors.success} />
          <Caption>{String(tally.known)}</Caption>
          <Icon name="refresh-circle" size={15} color={colors.warning} />
          <Caption>{String(tally.again)}</Caption>
        </View>
      </View>
      <ProgressBar value={index / cards.length} />
      <FlipCard key={card.id} card={card} onFlip={setFlipped} />
      {!flipped ? <Body style={styles.center}>Cevabı düşün, sonra kartı çevir.</Body> : null}
      <Caption style={styles.center}>Ne kadar iyi hatırladın?</Caption>
      <View style={styles.actions}>
        {GRADES.map((g) => {
          const tone = g === 'again' ? colors.danger : g === 'hard' ? colors.warning : g === 'good' ? colors.success : colors.info;
          const when = previewInterval(states.get(card.id) ?? null, g);
          return (
            <Pressable
              key={g}
              accessibilityRole="button"
              accessibilityLabel={`${GRADE_LABEL[g]}, sonraki tekrar ${when}`}
              accessibilityState={{ disabled: saving }}
              disabled={saving}
              onPress={() => answer(g)}
              style={({ pressed }) => [
                styles.grade,
                { borderColor: tone, backgroundColor: pressed ? tint(tone, 0.16) : colors.card, opacity: saving ? 0.6 : 1 },
              ]}
            >
              <Text style={[styles.gradeTitle, { color: tone }]}>{GRADE_LABEL[g]}</Text>
              <Caption style={styles.gradeWhen}>{when}</Caption>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tally: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bold: { fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 8 },
  grade: { flex: 1, minHeight: 58, borderWidth: 1.5, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, gap: 2 },
  gradeTitle: { fontSize: 15, fontWeight: '800' },
  gradeWhen: { fontSize: 11, textAlign: 'center' },
  center: { textAlign: 'center' },
});
