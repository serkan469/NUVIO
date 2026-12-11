import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Title } from '@/components/Typography';

/** Kartlarım: favoriler ve kayıtlı kartlar — 2. aşamada SQLite'tan dolacak */
export default function MyCardsScreen() {
  return (
    <Screen>
      <Title>Kartlarım</Title>
      <EmptyState title="Henüz kart yok" message="Favorilere eklediğin dersler ve kartlar burada görünecek." />
    </Screen>
  );
}
