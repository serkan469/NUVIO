import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChipRow } from '@/components/Chip';
import { LessonRow } from '@/components/LessonRow';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { TextField } from '@/components/TextField';
import { TopicCard } from '@/components/TopicCard';
import { Body, Heading, Title } from '@/components/Typography';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCategories, getLessons, getTopics } from '@/services/content';
import { useAppTheme } from '@/theme/ThemeProvider';
import { categoryStyle, tint } from '@/theme/tokens';
import { LEVEL_LABEL, LEVELS, type Level } from '@/types/content';

type LevelFilter = 'all' | Level;
const LEVEL_OPTIONS: { value: LevelFilter; label: string }[] = [
  { value: 'all', label: 'Tüm seviyeler' },
  ...LEVELS.map((l) => ({ value: l, label: LEVEL_LABEL[l] })),
];

/** Kısa bir gecikmeyle değer (her tuşta sorgu çalışmasın) */
function useDebounced<T>(value: T, ms = 250): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Keşfet: kategoriler, alt kategoriler, arama ve filtreleme */
export default function ExploreScreen() {
  const { isDark } = useAppTheme();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string>('all');
  const [level, setLevel] = useState<LevelFilter>('all');
  const search = useDebounced(query.trim());
  const filtering = search.length > 0 || level !== 'all';

  const cats = useDbQuery((db) => getCategories(db), []);
  const topics = useDbQuery((db) => getTopics(db, categoryId === 'all' ? undefined : categoryId), [categoryId]);
  const results = useDbQuery(
    async (db) =>
      filtering
        ? getLessons(db, {
            query: search || undefined,
            level: level === 'all' ? undefined : level,
            categoryId: categoryId === 'all' ? undefined : categoryId,
            limit: 60,
          })
        : [],
    [search, level, categoryId, filtering],
  );

  const catOptions = [{ value: 'all', label: 'Tümü' }, ...(cats.data ?? []).map((c) => ({ value: c.id, label: c.title }))];
  const selectedCat = cats.data?.find((c) => c.id === categoryId);

  return (
    <Screen>
      <Title>Keşfet</Title>
      <TextField
        value={query}
        onChangeText={setQuery}
        placeholder="Ders, kelime ya da konu ara"
        returnKeyType="search"
        autoCorrect={false}
        clearButtonMode="while-editing"
        accessibilityLabel="Arama"
        icon="search"
      />
      {cats.error ? <ErrorState error={cats.error} onRetry={cats.reload} /> : <ChipRow options={catOptions} value={categoryId} onChange={setCategoryId} />}
      <ChipRow options={LEVEL_OPTIONS} value={level} onChange={setLevel} />

      {filtering ? (
        results.error ? (
          <ErrorState error={results.error} onRetry={results.reload} />
        ) : !results.data ? (
          <LoadingState label="Aranıyor…" />
        ) : results.data.length === 0 ? (
          <EmptyState
            title="Sonuç bulunamadı"
            message={search ? `"${search}" için eşleşen ders yok. Farklı bir kelime ya da filtre dene.` : 'Bu filtrelerle eşleşen ders yok.'}
            action="Filtreleri temizle"
            onAction={() => {
              setQuery('');
              setLevel('all');
            }}
          />
        ) : (
          <>
            <SectionHeader title={`${results.data.length}${results.data.length === 60 ? '+' : ''} ders`} />
            {results.data.map((l) => (
              <LessonRow key={l.id} lesson={l} />
            ))}
          </>
        )
      ) : (
        <>
          {selectedCat ? (
            <Card>
              <View style={styles.catRow}>
                <View style={[styles.catIcon, { backgroundColor: tint(categoryStyle(selectedCat.id, isDark).color, isDark ? 0.22 : 0.12) }]}>
                  <Icon name={categoryStyle(selectedCat.id, isDark).icon} size={22} color={categoryStyle(selectedCat.id, isDark).color} />
                </View>
                <Heading style={styles.flex}>{selectedCat.title}</Heading>
              </View>
              <Body>{selectedCat.description}</Body>
              <View style={styles.actions}>
                <Button title="Kategori sayfası" variant="secondary" onPress={() => router.push(routes.category(selectedCat.id))} />
                <Button title="Kategori testi" onPress={() => router.push(routes.quiz({ type: 'category', id: selectedCat.id }))} />
              </View>
            </Card>
          ) : null}
          <SectionHeader title="Alt kategoriler" />
          {topics.error ? (
            <ErrorState error={topics.error} onRetry={topics.reload} />
          ) : !topics.data ? (
            <LoadingState />
          ) : topics.data.length === 0 ? (
            <EmptyState title="Henüz konu yok" message="Bu kategoriye yakında içerik eklenecek." />
          ) : (
            topics.data.map((t) => <TopicCard key={t.id} topic={t} />)
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 4 },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  catIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
});
