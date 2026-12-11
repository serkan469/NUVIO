import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Icon, type IconName } from '@/components/Icon';
import { useEvidenceColor } from '@/components/learning/evidence';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Body, Caption, Heading, Title } from '@/components/Typography';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getLessonSummaries, getSources, sourceLink } from '@/services/content';
import { getLessonIdsForMethod, getMethod, getMethodStats } from '@/services/learning';
import { useAppTheme } from '@/theme/ThemeProvider';
import { EVIDENCE_LABEL } from '@/types/learning';

/** Yöntem detayı: nasıl çalışır, amacı, uygulamadaki karşılığı, kanıt, kaynaklar, senin kullanımın */
export default function MethodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const evidenceColor = useEvidenceColor();
  const method = id ? getMethod(id) : null;
  const q = useDbQuery(async (db) => {
    if (!method) return null;
    const [stats, sources, lessons] = await Promise.all([
      getMethodStats(db),
      getSources(db, method.sourceIds),
      getLessonSummaries(db, getLessonIdsForMethod(method.id)),
    ]);
    return { stat: stats.get(method.id) ?? null, sources, lessons };
  }, [id]);

  if (!method) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Bulunamadı' }} />
        <EmptyState title="Yöntem bulunamadı" message="Bu yöntem mevcut değil." action="Yöntemlere dön" onAction={() => router.replace(routes.methods)} />
      </Screen>
    );
  }
  if (q.error) return <Screen><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen><LoadingState /></Screen>;
  const { stat, sources, lessons } = q.data;
  const graded = stat ? stat.correct + stat.incorrect : 0;

  return (
    <Screen>
      <Stack.Screen options={{ title: `Yöntem ${method.letter}` }} />
      <View style={[styles.hero, { backgroundColor: colors.primaryFill }]}>
        <Icon name={method.icon as IconName} size={28} color="#FFFFFF" />
        <Title color="#FFFFFF">{method.title}</Title>
        <Body color="rgba(255,255,255,0.9)">{method.purpose}</Body>
      </View>
      <Block icon="construct-outline" title="Nasıl çalışır?" text={method.how} />
      <Block icon="phone-portrait-outline" title="Nuvio'da nasıl uygulanıyor?" text={method.application} />

      <Card>
        <View style={styles.row}>
          <Icon name="flask-outline" size={18} color={evidenceColor(method.evidence)} />
          <Heading>Araştırmalar ne diyor?</Heading>
        </View>
        <Badge text={EVIDENCE_LABEL[method.evidence]} color={evidenceColor(method.evidence)} />
        <Body style={{ color: colors.text }}>{method.evidenceNote}</Body>
        {sources.length ? (
          <View style={styles.sources}>
            <Caption style={styles.bold}>Kaynaklar</Caption>
            {sources.map((s) => {
              const link = sourceLink(s);
              const text = `${s.authors}${s.year ? ` (${s.year})` : ''}. ${s.title}. ${s.venue}.`;
              return link ? (
                <Pressable key={s.id} accessibilityRole="link" onPress={() => Linking.openURL(link)}>
                  <Caption color={colors.primary}>{text}</Caption>
                </Pressable>
              ) : (
                <Caption key={s.id}>{text}</Caption>
              );
            })}
          </View>
        ) : (
          <Caption>Bu yöntem için uygulamada ayrıca bir kaynak gösterilmiyor; açıklamadaki sınırlamalara dikkat et.</Caption>
        )}
      </Card>

      <Card>
        <Heading>Senin kullanımın</Heading>
        {stat ? (
          <Body>
            {`Bu yöntemle ${stat.total} adım tamamladın.${graded ? ` Cevaplı adımlarda ${stat.correct}/${graded} doğru.` : ''}`}
          </Body>
        ) : (
          <Body>Bu yöntemi henüz denemedin.</Body>
        )}
        <Caption>Bu sayılar yalnızca bu cihazda tutulur. Bir yöntemdeki başarı oranı, o yöntemin senin için “en iyi” olduğunu tek başına göstermez; farklı yöntemleri karıştırmak öğrenmeyi destekler.</Caption>
      </Card>

      {method.id === 'spaced' ? (
        <Button title="Bugünkü tekrarlara git" icon="albums-outline" onPress={() => router.push(routes.myCards)} />
      ) : null}
      {method.id === 'interleaved' ? (
        <Button title="Karışık alıştırma başlat" icon="shuffle" onPress={() => router.push(routes.quiz({ type: 'mixed' }))} />
      ) : null}

      {lessons.length ? (
        <>
          <SectionHeader title="Bu yöntemle çalışabileceğin dersler" />
          {lessons.map((l) => (
            <Card key={l.id} onPress={() => router.push(routes.learn(l.id))} accessibilityLabel={`${l.title}: öğrenmeye başla`}>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <Heading>{l.title}</Heading>
                  <Caption numberOfLines={1}>{l.summary}</Caption>
                </View>
                <Icon name="play-circle-outline" size={24} color={colors.primary} />
              </View>
            </Card>
          ))}
        </>
      ) : null}
    </Screen>
  );
}

function Block({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.block}>
      <View style={styles.row}>
        <Icon name={icon} size={18} color={colors.primary} />
        <Heading>{title}</Heading>
      </View>
      <Body style={{ color: colors.text }}>{text}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 24, padding: 20, gap: 8 },
  block: { gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1, gap: 2 },
  bold: { fontWeight: '700' },
  sources: { gap: 6, marginTop: 4 },
});
