import { router } from 'expo-router';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { Heading, Label } from '@/components/Typography';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getHistory, type HistoryItem } from '@/services/progress';
import { relativeTime } from '@/services/text';

const EVENT: Record<HistoryItem['event'], string> = {
  lesson_open: 'Ders açıldı',
  lesson_complete: 'Ders tamamlandı',
  card_review: 'Kart tekrarı',
  quiz_finish: 'Test bitirildi',
};

/** Öğrenme geçmişi: son 100 olay */
export default function HistoryScreen() {
  const q = useDbQuery((db) => getHistory(db, 100), []);
  if (q.error) return <Screen><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen><LoadingState /></Screen>;
  if (!q.data.length) {
    return (
      <Screen>
        <EmptyState title="Geçmiş boş" message="Ders açtığında, kart çalıştığında ve test çözdüğünde burada listelenir." action="Keşfet" onAction={() => router.push(routes.explore)} />
      </Screen>
    );
  }
  const open = (h: HistoryItem) => {
    if (h.event === 'lesson_open' || h.event === 'lesson_complete') router.push(routes.lesson(h.itemId));
    else if (h.event === 'quiz_finish') router.push(routes.quizResult(Number(h.itemId)));
  };
  return (
    <Screen>
      {q.data.map((h) => (
        <Card key={h.id} onPress={h.event === 'card_review' ? undefined : () => open(h)}>
          <Label>{`${EVENT[h.event]} · ${relativeTime(h.createdAt)}`.toLocaleUpperCase('tr')}</Label>
          <Heading numberOfLines={2}>{h.title}</Heading>
        </Card>
      ))}
    </Screen>
  );
}
