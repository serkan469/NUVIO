import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Button } from '@/components/Button';
import { ChipRow } from '@/components/Chip';
import { LessonRow } from '@/components/LessonRow';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { CategoryHeader } from '@/components/CategoryHeader';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCategory, getLessons, getTopic } from '@/services/content';
import { LEVEL_LABEL, LEVELS, type Level } from '@/types/content';

type LevelFilter = 'all' | Level;

/** Alt kategori: seviyeye göre filtrelenebilen konu (ders) listesi */
export default function TopicScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [level, setLevel] = useState<LevelFilter>('all');
  const q = useDbQuery(async (db) => {
    const topic = id ? await getTopic(db, id) : null;
    if (!topic) return { topic: null, category: null, lessons: [] };
    const [category, lessons] = await Promise.all([getCategory(db, topic.categoryId), getLessons(db, { topicId: topic.id })]);
    return { topic, category, lessons };
  }, [id]);

  if (q.error) return <Screen><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen><LoadingState /></Screen>;
  const { topic, category, lessons } = q.data;
  if (!topic) {
    return (
      <Screen>
        <EmptyState title="Konu bulunamadı" message="Bu konu kaldırılmış olabilir." action="Keşfet'e dön" onAction={() => router.replace(routes.explore)} />
      </Screen>
    );
  }
  const present = LEVELS.filter((l) => lessons.some((x) => x.level === l));
  const options = [{ value: 'all' as LevelFilter, label: `Tümü (${lessons.length})` }, ...present.map((l) => ({ value: l as LevelFilter, label: `${LEVEL_LABEL[l]} (${lessons.filter((x) => x.level === l).length})` }))];
  const shown = level === 'all' ? lessons : lessons.filter((l) => l.level === level);
  const done = lessons.filter((l) => l.status === 'completed').length;

  return (
    <Screen>
      <Stack.Screen options={{ title: topic.title }} />
      <CategoryHeader
        categoryId={topic.categoryId}
        overline={category?.title}
        title={topic.title}
        description={topic.description}
        done={done}
        total={lessons.length}
      />
      <Button title="Bu konudan test çöz" icon="trophy-outline" variant="secondary" onPress={() => router.push(routes.quiz({ type: 'topic', id: topic.id }))} />
      {options.length > 2 ? <ChipRow options={options} value={level} onChange={setLevel} /> : null}
      <SectionHeader title="Dersler" />
      {shown.length === 0 ? <EmptyState title="Ders yok" message="Bu seviyede ders bulunmuyor." /> : null}
      {shown.map((l) => (
        <LessonRow key={l.id} lesson={l} />
      ))}
    </Screen>
  );
}
