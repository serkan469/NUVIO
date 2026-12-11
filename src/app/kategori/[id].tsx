import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Body, Heading, Label, Title } from '@/components/Typography';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCategory, getTopics } from '@/services/content';
import { useAppTheme } from '@/theme/ThemeProvider';
import { categoryStyle } from '@/theme/tokens';

/** Kategori: alt kategoriler + kategori testi */
export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isDark } = useAppTheme();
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
      <Title>{category.title}</Title>
      <Body>{category.description}</Body>
      <ProgressBar value={total ? done / total : 0} color={categoryStyle(category.id, isDark).color} />
      <Label>{`${done} / ${total} DERS TAMAMLANDI`}</Label>
      <Button title="Kategori testine başla" onPress={() => router.push(routes.quiz({ type: 'category', id: category.id }))} />
      <SectionHeader title={`${topics.length} alt kategori`} />
      {topics.length === 0 ? <EmptyState title="Henüz konu yok" message="Bu kategoriye yakında içerik eklenecek." /> : null}
      {topics.map((t) => (
        <Card key={t.id} onPress={() => router.push(routes.topic(t.id))} accessibilityLabel={t.title}>
          <Heading>{t.title}</Heading>
          <Body>{t.description}</Body>
          <ProgressBar value={t.lessonCount ? t.completedCount / t.lessonCount : 0} height={6} />
          <Label>{`${t.completedCount} / ${t.lessonCount} DERS`}</Label>
        </Card>
      ))}
    </Screen>
  );
}
