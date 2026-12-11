import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/Button';
import { CategoryHeader } from '@/components/CategoryHeader';
import { Caption } from '@/components/Typography';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { TopicCard } from '@/components/TopicCard';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCategory, getTopics } from '@/services/content';

/** Kategori: alt kategoriler + kategori testi */
export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useDbQuery(async (db) => {
    const category = id ? await getCategory(db, id) : null;
    return { category, topics: category ? await getTopics(db, category.id) : [] };
  }, [id]);

  if (q.error) return <Screen><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen><LoadingState /></Screen>;
  const { category, topics } = q.data;
  if (!category) {
    return (
      <Screen>
        <EmptyState title="Kategori bulunamadı" message="Bu kategori kaldırılmış olabilir." action="Keşfet'e dön" onAction={() => router.replace(routes.explore)} />
      </Screen>
    );
  }
  const total = topics.reduce((s, t) => s + t.lessonCount, 0);
  const done = topics.reduce((s, t) => s + t.completedCount, 0);
  return (
    <Screen>
      <Stack.Screen options={{ title: category.title }} />
      <CategoryHeader categoryId={category.id} title={category.title} description={category.description} done={done} total={total} />
      {category.archived ? (
        <Caption>
          Bu bölüm Nuvio’nun altı ana kategorisinin dışında kaldığı için arşivlendi. Keşfet’te ve günlük planda görünmez; buradaki ilerlemen, kayıtlı
          kartların ve tekrarların korunur.
        </Caption>
      ) : null}
      <Button title="Kategori testine başla" icon="trophy-outline" onPress={() => router.push(routes.quiz({ type: 'category', id: category.id }))} />
      <SectionHeader title={`${topics.length} alt kategori`} />
      {topics.length === 0 ? <EmptyState title="Henüz konu yok" message="Bu kategoriye yakında içerik eklenecek." /> : null}
      {topics.map((t) => (
        <TopicCard key={t.id} topic={t} />
      ))}
    </Screen>
  );
}
