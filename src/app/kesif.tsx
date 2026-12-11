import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { FactInteractionView } from '@/components/learning/FactInteraction';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/States';
import { Body, Caption, Heading, Title } from '@/components/Typography';
import { useDb } from '@/hooks/useDb';
import { routes } from '@/navigation/routes';
import { getSources, sourceLink } from '@/services/content';
import { FACTS, getFact, getFactReaction, nextFact, recordFactAnswer, recordFactView, setFactReaction, type FactReaction } from '@/services/discover';
import { useAppTheme } from '@/theme/ThemeProvider';
import type { Source } from '@/types/content';
import { FACT_AREA_LABEL, FACT_FORMAT_LABEL, type Fact, type FactArea } from '@/types/learning';

/**
 * Genel Kültür keşfi: katalog değil, merak akışı. Her "Yeni keşif" bu oturumda görülmemiş bir kart getirir;
 * "Daha fazla böyle" aynı alandan devam eder ve o alanın ileride daha sık gelmesini sağlar.
 */
export default function DiscoverScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const db = useDb();
  const { colors } = useAppTheme();
  const seen = useRef(new Set<string>());
  const [fact, setFact] = useState<Fact | null | undefined>(undefined);
  const [area, setArea] = useState<FactArea | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [reaction, setReaction] = useState<FactReaction | null>(null);
  const [showMore, setShowMore] = useState(false);
  // Soru/tahmin varsa açıklama cevaptan sonra açılır (cevabı ele vermesin)
  const [answered, setAnswered] = useState(false);

  const areas = useMemo(() => [...new Set(FACTS.map((f) => f.area))], []);

  const show = async (f: Fact | null) => {
    let r: FactReaction | null = null;
    let src: Source[] = [];
    if (f) {
      seen.current.add(f.id);
      try {
        await recordFactView(db, f.id);
        r = await getFactReaction(db, f.id);
        src = await getSources(db, f.sourceIds);
      } catch {
        // Kayıt başarısız olsa da kart gösterilir
      }
    }
    setShowMore(false);
    setAnswered(false);
    setReaction(r);
    setSources(src);
    setFact(f);
  };

  const next = async (opts: { area?: FactArea | null } = {}) => {
    const a = opts.area === undefined ? area : opts.area;
    let f = await nextFact(db, { exclude: seen.current, area: a ?? undefined });
    if (!f) {
      // Bu oturumda hepsi görüldü: oturum listesini sıfırla
      seen.current = new Set(fact ? [fact.id] : []);
      f = await nextFact(db, { exclude: seen.current, area: a ?? undefined });
    }
    await show(f);
  };

  useEffect(() => {
    const initial = id ? getFact(id) : null;
    void (async () => {
      if (initial) await show(initial);
      else await next();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const react = async (r: FactReaction) => {
    if (!fact) return;
    const value = reaction === r ? null : r;
    setReaction(value);
    await setFactReaction(db, fact.id, value);
    if (r === 'more') {
      setArea(fact.area);
      await next({ area: fact.area });
    } else if (r === 'dislike') {
      await next();
    }
  };

  return (
    <Screen>
      <View style={styles.headerRow}>
        <Icon name="compass-outline" size={22} color={colors.primary} />
        <Title>Keşfet</Title>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip title="Rastgele" active={area === null} onPress={() => { setArea(null); void next({ area: null }); }} />
        {areas.map((a) => (
          <Chip key={a} title={FACT_AREA_LABEL[a]} active={area === a} onPress={() => { setArea(a); void next({ area: a }); }} />
        ))}
      </ScrollView>

      {fact === undefined ? null : fact === null ? (
        <EmptyState title="Keşif kartı yok" message="Bu alanda henüz kart bulunmuyor." action="Rastgele keşfet" onAction={() => { setArea(null); void next({ area: null }); }} />
      ) : (
        <Card>
          <View style={styles.badges}>
            <Badge text={FACT_FORMAT_LABEL[fact.format]} color={colors.primary} filled />
            <Badge text={FACT_AREA_LABEL[fact.area]} color={colors.primary} />
            <Badge text={fact.status === 'source_checked' ? 'Kaynak künyesi doğrulandı' : 'Taslak · editör incelemesi bekliyor'} color={fact.status === 'source_checked' ? colors.success : colors.warning} />
          </View>
          <Heading>{fact.title}</Heading>
          <Body style={{ color: colors.text, fontStyle: 'italic' }}>{fact.hook}</Body>
          {fact.interaction ? (
            <FactInteractionView
              key={fact.id}
              interaction={fact.interaction}
              onAnswer={(ok) => {
                setAnswered(true);
                void recordFactAnswer(db, fact.id, ok);
              }}
            />
          ) : null}
          {fact.interaction && fact.interaction.type !== 'bars' && !answered ? (
            <Button title="Cevaplamadan açıklamayı göster" variant="ghost" onPress={() => setAnswered(true)} />
          ) : (
            <Body style={{ color: colors.text }}>{fact.body}</Body>
          )}
          {showMore ? (
            <View style={[styles.more, { backgroundColor: colors.surface2 }]}>
              <Caption color={colors.primary} style={styles.bold}>Arka plan</Caption>
              <Body>{fact.background}</Body>
            </View>
          ) : (
            <Button title="Neden? Arka planı göster" variant="ghost" icon="chevron-down" onPress={() => setShowMore(true)} />
          )}
          <View style={styles.sources}>
            <Caption style={styles.bold}>Kaynak</Caption>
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
          {fact.lessonId ? (
            <Button title="İlgili dersi aç" variant="secondary" icon="school-outline" onPress={() => router.push(routes.lesson(fact.lessonId as string))} />
          ) : null}
        </Card>
      )}

      {fact ? (
        <>
          <View style={styles.reactions}>
            <Reaction icon={reaction === 'like' ? 'heart' : 'heart-outline'} label="Beğendim" active={reaction === 'like'} onPress={() => react('like')} />
            <Reaction icon="add-circle-outline" label="Daha fazla böyle" active={reaction === 'more'} onPress={() => react('more')} />
            <Reaction icon="thumbs-down-outline" label="İlgimi çekmedi" active={reaction === 'dislike'} onPress={() => react('dislike')} />
          </View>
          <Button title="Yeni keşif" icon="shuffle" onPress={() => next()} />
          <Caption style={styles.center}>
            Tepkilerin yalnızca bu cihazda tutulur ve hangi alanlardan daha sık kart gösterileceğini belirler. Hiçbir alan tamamen gizlenmez.
          </Caption>
        </>
      ) : null}
    </Screen>
  );
}

function Reaction({ icon, label, active, onPress }: { icon: 'heart' | 'heart-outline' | 'add-circle-outline' | 'thumbs-down-outline'; label: string; active: boolean; onPress: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.reaction, { borderColor: active ? colors.primary : colors.border, backgroundColor: active ? colors.primarySoft : colors.card }]}
    >
      <Icon name={icon} size={18} color={active ? colors.primary : colors.text2} />
      <Caption color={active ? colors.primary : colors.text2} style={styles.bold}>{label}</Caption>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chips: { gap: 8, paddingRight: 8 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  bold: { fontWeight: '700' },
  more: { borderRadius: 14, padding: 12, gap: 4 },
  sources: { gap: 4 },
  reactions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  reaction: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, flexGrow: 1, justifyContent: 'center' },
  center: { textAlign: 'center' },
});
