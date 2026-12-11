import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';
import { Badge, LevelBadge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FavoriteButton } from '@/components/FavoriteButton';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Icon } from '@/components/Icon';
import { Body, Caption, Heading, Title } from '@/components/Typography';
import { useDb } from '@/hooks/useDb';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCardStates } from '@/services/cards';
import { getFlashcards, getLesson, getLessonContext, getQuestions, getSources, sourceLink } from '@/services/content';
import { getFavoriteIds, isFavorite, toggleFavorite } from '@/services/favorites';
import { getMethod, lessonMethods } from '@/services/learning';
import { completeLesson, getLessonProgress, openLesson } from '@/services/progress';
import { useAppTheme } from '@/theme/ThemeProvider';
import { STATUS_LABEL } from '@/types/content';

/** Ders detayı: açıklama, örnekler, kartlar, favori, kart çalışma, test ve tamamlama */
export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useDb();
  const { colors } = useAppTheme();
  const [busy, setBusy] = useState(false);

  // Ders açıldı → ilerleme + geçmiş (ekran başına bir kez)
  useEffect(() => {
    if (id) openLesson(db, id).catch(() => undefined); // ders yoksa aşağıda "bulunamadı" gösterilir
  }, [db, id]);

  const q = useDbQuery(async (d) => {
    const lesson = id ? await getLesson(d, id) : null;
    if (!lesson) return null;
    const [context, cards, questions, progress, fav, favCards, sources] = await Promise.all([
      getLessonContext(d, lesson.id),
      getFlashcards(d, lesson.id),
      getQuestions(d, lesson.id),
      getLessonProgress(d, lesson.id),
      isFavorite(d, 'lesson', lesson.id),
      getFavoriteIds(d, 'flashcard'),
      getSources(d, lesson.sourceIds),
    ]);
    const states = await getCardStates(d, cards.map((c) => c.id));
    return { lesson, context, cards, questions, progress, fav, favCards, states, sources };
  }, [id]);

  if (q.error) return <Screen><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (q.data === undefined) return <Screen><LoadingState /></Screen>;
  if (q.data === null) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Bulunamadı' }} />
        <EmptyState title="İçerik bulunamadı" message="Bu ders mevcut değil ya da kaldırılmış." action="Keşfet'e dön" onAction={() => router.replace(routes.explore)} />
      </Screen>
    );
  }
  const { lesson, context, cards, questions, progress, fav, favCards, states, sources } = q.data;
  const completed = progress?.status === 'completed';
  const resumeAt = progress && progress.lastCardIndex > 0 && progress.lastCardIndex < cards.length ? progress.lastCardIndex : 0;
  const known = cards.filter((c) => states.get(c.id)?.lastResult === 'known').length;

  const onToggleLesson = async () => {
    try {
      await toggleFavorite(db, 'lesson', lesson.id);
      await q.reload();
    } catch (e) {
      Alert.alert('Favori güncellenemedi', e instanceof Error ? e.message : String(e));
    }
  };
  const onToggleCard = async (cardId: string) => {
    try {
      await toggleFavorite(db, 'flashcard', cardId);
      await q.reload();
    } catch (e) {
      Alert.alert('Kart kaydedilemedi', e instanceof Error ? e.message : String(e));
    }
  };
  const onComplete = async () => {
    setBusy(true);
    try {
      await completeLesson(db, lesson.id);
      await q.reload();
    } catch (e) {
      Alert.alert('Kaydedilemedi', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: context?.topic.title ?? 'Ders',
          headerRight: () => <FavoriteButton active={fav} onPress={onToggleLesson} label="Ders favorisi" />,
        }}
      />
      {context ? (
        <Pressable accessibilityRole="link" onPress={() => router.push(routes.topic(context.topic.id))} style={styles.crumb}>
          <Caption color={colors.primary} style={styles.bold}>{context.category.title}</Caption>
          <Icon name="chevron-forward" size={13} color={colors.primary} />
          <Caption color={colors.primary} style={styles.bold}>{context.topic.title}</Caption>
        </Pressable>
      ) : null}
      <Title>{lesson.title}</Title>
      <View style={styles.badges}>
        <LevelBadge level={lesson.level} />
        <Badge text={`${lesson.minutes} dk`} />
        <Badge text={`${cards.length} kart`} />
        <Badge text={`${questions.length} soru`} />
        {completed ? <Badge text="Tamamlandı" color={colors.success} filled /> : null}
      </View>
      <View style={[styles.goal, { backgroundColor: colors.primarySoft }]}>
        <Icon name="flag-outline" size={20} color={colors.primary} />
        <View style={styles.flex}>
          <Caption color={colors.primary} style={styles.bold}>Öğrenme hedefi</Caption>
          <Body style={{ color: colors.text }}>{lesson.objective || lesson.summary}</Body>
        </View>
      </View>

      <View style={[styles.learnBox, { borderColor: colors.accentSoft, backgroundColor: colors.card }]}>
        <Caption color={colors.primary} style={styles.bold}>Bu derste öğrenme yöntemleri</Caption>
        <View style={styles.badges}>
          {lessonMethods(lesson.id).map((m) => {
            const method = getMethod(m);
            return method ? (
              <Pressable key={m} accessibilityRole="link" accessibilityLabel={`Yöntem: ${method.title}`} onPress={() => router.push(routes.method(m))}>
                <Badge text={method.title} color={colors.primary} />
              </Pressable>
            ) : null;
          })}
        </View>
        <Button title={completed ? 'Yeniden öğren' : 'Öğrenmeye başla'} icon="play" onPress={() => router.push(routes.learn(lesson.id))} />
      </View>

      {lesson.sections.map((s, i) => (
        <View key={i} style={styles.section}>
          <Heading>{s.heading}</Heading>
          <Body selectable style={{ color: colors.text }}>{s.body}</Body>
        </View>
      ))}

      {lesson.examples.length ? (
        <Card style={{ backgroundColor: colors.surface2, borderColor: colors.surface2 }}>
          <View style={styles.crumb}>
            <Icon name="bulb-outline" size={17} color={colors.gold} />
            <Caption color={colors.text} style={styles.bold}>Örnekler</Caption>
          </View>
          {lesson.examples.map((e, i) => (
            <Body key={i} style={{ color: colors.text }}>{`• ${e}`}</Body>
          ))}
        </Card>
      ) : null}

      {context?.category.id === 'psychology' ? (
        <Caption>Bu içerik eğitim amaçlıdır; tanı, tedavi ya da psikolojik danışmanlık yerine geçmez.</Caption>
      ) : null}

      <View style={[styles.statusBox, { borderColor: colors.border }]}>
        <View style={styles.crumb}>
          <Icon name={lesson.contentStatus === 'draft' ? 'document-text-outline' : 'shield-checkmark-outline'} size={16} color={colors.text2} />
          <Caption style={styles.bold}>{`İçerik durumu: ${STATUS_LABEL[lesson.contentStatus]}`}</Caption>
        </View>
        <Caption>
          {lesson.origin === 'deck'
            ? 'Terim destesinden otomatik oluşturuldu; henüz bir editör tarafından incelenmedi.'
            : lesson.contentStatus === 'source_checked'
              ? 'Yapay zekâ yardımıyla yazıldı. Kaynakların künyesi otomatik olarak doğrulandı; metin henüz bir uzman editör tarafından incelenmedi.'
              : 'Yapay zekâ yardımıyla yazılmış taslak; henüz bir uzman editör tarafından incelenmedi.'}
        </Caption>
        {sources.length ? (
          <View style={styles.sources}>
            <Caption style={styles.bold}>Kaynaklar</Caption>
            {sources.map((s) => {
              const link = sourceLink(s);
              const text = `${s.authors}${s.year ? ` (${s.year})` : ''}. ${s.title}. ${s.venue}.`;
              return link ? (
                <Pressable key={s.id} accessibilityRole="link" accessibilityLabel={`Kaynak: ${s.title}`} onPress={() => Linking.openURL(link)}>
                  <Caption color={colors.primary}>{text}</Caption>
                </Pressable>
              ) : (
                <Caption key={s.id}>{text}</Caption>
              );
            })}
          </View>
        ) : null}
      </View>

      <View style={styles.actions}>
        <Button
          title={resumeAt ? `Kartlara devam et (${resumeAt + 1}/${cards.length})` : 'Kartlarla çalış'}
          onPress={() => router.push(routes.study({ type: 'lesson', id: lesson.id }))}
          icon="albums-outline"
          variant="secondary"
          disabled={!cards.length}
        />
        <Button title="Teste başla" icon="trophy-outline" variant="secondary" onPress={() => router.push(routes.quiz({ type: 'lesson', id: lesson.id }))} disabled={!questions.length} />
      </View>
      {completed ? (
        <Body style={styles.center}>Bu dersi tamamladın. Kartları tekrar edebilir ya da testi yeniden çözebilirsin.</Body>
      ) : (
        <Button title="Dersi tamamla" icon="checkmark-circle-outline" variant="success" onPress={onComplete} busy={busy} />
      )}

      <SectionHeader title={`Kartlar · ${known}/${cards.length} hatırlanıyor`} />
      {cards.map((c) => {
        const st = states.get(c.id);
        return (
          <Card key={c.id}>
            <View style={styles.cardTop}>
              <View style={styles.flex}>
                <Heading>{c.front}</Heading>
                {c.phonetic ? <Caption>{c.phonetic}</Caption> : null}
              </View>
              <FavoriteButton active={favCards.has(c.id)} onPress={() => onToggleCard(c.id)} label={`${c.front} kartını kaydet`} />
            </View>
            <Heading color={colors.accent}>{c.back}</Heading>
            {c.detail ? <Body>{c.detail}</Body> : null}
            {c.example ? <Body style={styles.italic}>{`“${c.example}”`}</Body> : null}
            {st ? <Badge text={st.lastResult === 'known' ? 'Hatırlanıyor' : 'Tekrar edilecek'} color={st.lastResult === 'known' ? colors.success : colors.warning} /> : null}
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  crumb: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  bold: { fontWeight: '700' },
  goal: { flexDirection: 'row', gap: 10, borderRadius: 16, padding: 14 },
  section: { gap: 6 },
  learnBox: { borderWidth: 1.5, borderRadius: 18, padding: 14, gap: 10 },
  statusBox: { borderWidth: 1, borderRadius: 14, padding: 12, gap: 6 },
  sources: { gap: 6, marginTop: 4 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  center: { textAlign: 'center' },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  flex: { flex: 1, gap: 2 },
  italic: { fontStyle: 'italic' },
});
