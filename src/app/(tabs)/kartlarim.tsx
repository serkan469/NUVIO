import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChipRow } from '@/components/Chip';
import { FavoriteButton } from '@/components/FavoriteButton';
import { LessonRow } from '@/components/LessonRow';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Icon } from '@/components/Icon';
import { Body, Caption, Heading, Title } from '@/components/Typography';
import { useDb } from '@/hooks/useDb';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCustomCards, getDueCards } from '@/services/cards';
import { getFavoriteCards, getFavoriteLessons, removeFavorite } from '@/services/favorites';
import { getMistakeQuestionIds } from '@/services/quiz';
import { useAppTheme } from '@/theme/ThemeProvider';
import { softShadow, tint } from '@/theme/tokens';
import type { Flashcard } from '@/types/content';

type Tab = 'review' | 'saved' | 'lessons' | 'custom';

/** Kartlarım: tekrar edilecekler, kaydedilen kelimeler, favori dersler, kişisel kartlar */
export default function MyCardsScreen() {
  const db = useDb();
  const { colors, isDark } = useAppTheme();
  const [tab, setTab] = useState<Tab>('review');
  const q = useDbQuery(async (d) => {
    const [due, saved, lessons, custom, mistakes] = await Promise.all([
      getDueCards(d),
      getFavoriteCards(d),
      getFavoriteLessons(d),
      getCustomCards(d),
      getMistakeQuestionIds(d, 50),
    ]);
    return { due, saved, lessons, custom, mistakes: mistakes.length };
  }, []);

  const options: { value: Tab; label: string }[] = [
    { value: 'review', label: `Tekrar${q.data ? ` (${q.data.due.length})` : ''}` },
    { value: 'saved', label: `Kaydedilenler${q.data ? ` (${q.data.saved.length})` : ''}` },
    { value: 'lessons', label: `Favori dersler${q.data ? ` (${q.data.lessons.length})` : ''}` },
    { value: 'custom', label: `Kişisel${q.data ? ` (${q.data.custom.length})` : ''}` },
  ];

  const unsave = async (id: string) => {
    try {
      await removeFavorite(db, 'flashcard', id);
      await q.reload();
    } catch (e) {
      Alert.alert('Kaldırılamadı', e instanceof Error ? e.message : String(e));
    }
  };

  const CardItem = ({ c, onStar, onEdit }: { c: Flashcard; onStar?: () => void; onEdit?: () => void }) => (
    <Card onPress={onEdit} accessibilityLabel={`${c.front}: ${c.back}`}>
      <View style={styles.cardTop}>
        <View style={styles.flex}>
          <Heading>{c.front}</Heading>
          {c.phonetic ? <Caption>{c.phonetic}</Caption> : null}
        </View>
        {onStar ? <FavoriteButton active onPress={onStar} label={c.front} /> : null}
      </View>
      <Heading color={colors.primary}>{c.back}</Heading>
      {c.detail ? <Body numberOfLines={3}>{c.detail}</Body> : null}
      {onEdit ? (
        <View style={styles.meta}>
          <Icon name="create-outline" size={14} color={colors.primary} />
          <Caption color={colors.primary}>Düzenlemek için dokun</Caption>
        </View>
      ) : null}
    </Card>
  );

  let body: React.ReactNode;
  if (q.error) body = <ErrorState error={q.error} onRetry={q.reload} />;
  else if (!q.data) body = <LoadingState />;
  else if (tab === 'review') {
    body = (
      <>
        <View style={[styles.hero, { backgroundColor: colors.primaryFill }, softShadow(colors.primaryFill, isDark)]}>
          <View style={styles.meta}>
            <Icon name="repeat" size={16} color="rgba(255,255,255,0.85)" />
            <Caption color="rgba(255,255,255,0.85)" style={styles.bold}>Aralıklı tekrar</Caption>
          </View>
          <Heading color="#FFFFFF">{q.data.due.length ? `${q.data.due.length} kartın tekrar zamanı geldi` : 'Şimdilik tekrar edilecek kart yok'}</Heading>
          <Body color="rgba(255,255,255,0.88)">“Tekrar etmeliyim” dediğin kartlar hemen, “Biliyorum” dediklerin giderek uzayan aralıklarla burada belirir.</Body>
          {q.data.due.length ? <Button title="Tekrara başla" icon="play" variant="light" style={{ flexGrow: 0, alignSelf: 'flex-start' }} onPress={() => router.push(routes.study({ type: 'due' }))} /> : null}
        </View>
        {q.data.mistakes ? (
          <Card onPress={() => router.push(routes.quiz({ type: 'review' }))} accessibilityLabel="Yanlış yaptığın soruları tekrar çöz">
            <View style={styles.meta}>
              <View style={[styles.iconBox, { backgroundColor: tint(colors.danger, 0.12) }]}>
                <Icon name="alert-circle-outline" size={20} color={colors.danger} />
              </View>
              <View style={styles.flex}>
                <Heading>{`${q.data.mistakes} yanlış soru`}</Heading>
                <Body>Testlerde yanlış yaptığın soruları yeniden çöz.</Body>
              </View>
              <Icon name="chevron-forward" size={18} color={colors.text2} />
            </View>
          </Card>
        ) : null}
        {q.data.due.length ? <SectionHeader title="Sıradaki kartlar" /> : null}
        {q.data.due.slice(0, 20).map((c) => (
          <CardItem key={c.id} c={c} />
        ))}
        {!q.data.due.length && !q.data.mistakes ? (
          <EmptyState icon="checkmark-done-outline" title="Her şey güncel" message="Bir dersin kartlarını çalıştıkça tekrar listen burada oluşur." action="Keşfet" onAction={() => router.push(routes.explore)} />
        ) : null}
      </>
    );
  } else if (tab === 'saved') {
    body = q.data.saved.length ? (
      <>
        <Button title="Kaydedilenlerle çalış" icon="albums-outline" onPress={() => router.push(routes.study({ type: 'favorites' }))} />
        {q.data.saved.map((c) => (
          <CardItem key={c.id} c={c} onStar={() => unsave(c.id)} />
        ))}
      </>
    ) : (
      <EmptyState icon="star-outline" title="Kaydedilen kelime yok" message="Ders ve kart ekranlarındaki yıldız işaretine dokunarak kelime kaydet." action="Keşfet" onAction={() => router.push(routes.explore)} />
    );
  } else if (tab === 'lessons') {
    body = q.data.lessons.length ? (
      q.data.lessons.map((l) => <LessonRow key={l.id} lesson={l} />)
    ) : (
      <EmptyState icon="bookmark-outline" title="Favori ders yok" message="Ders sayfasının sağ üstündeki yıldız ile dersleri favorilerine ekleyebilirsin." action="Keşfet" onAction={() => router.push(routes.explore)} />
    );
  } else {
    body = (
      <>
        <View style={styles.row}>
          <Button title="Yeni kart" icon="add" onPress={() => router.push(routes.cardEditor())} />
          {q.data.custom.length ? <Button title="Çalış" icon="albums-outline" variant="secondary" onPress={() => router.push(routes.study({ type: 'custom' }))} /> : null}
        </View>
        {q.data.custom.length ? (
          q.data.custom.map((c) => <CardItem key={c.id} c={c} onEdit={() => router.push(routes.cardEditor(c.id))} />)
        ) : (
          <EmptyState icon="create-outline" title="Kişisel kartın yok" message="Kendi kelimelerini ve notlarını kart olarak ekle; diğer kartlar gibi tekrar edebilirsin." />
        )}
      </>
    );
  }

  return (
    <Screen>
      <Title>Kartlarım</Title>
      <ChipRow options={options} value={tab} onChange={setTab} />
      {body}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  flex: { flex: 1, gap: 2 },
  row: { flexDirection: 'row', gap: 10 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bold: { fontWeight: '700' },
  hero: { borderRadius: 20, padding: 18, gap: 10 },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
