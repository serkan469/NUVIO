import { router, Stack } from 'expo-router';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/States';
import { routes } from '@/navigation/routes';

/** Tanımsız adresler için "bulunamadı" ekranı */
export default function NotFoundScreen() {
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Bulunamadı' }} />
      <EmptyState icon="compass-outline" title="Sayfa bulunamadı" message="Aradığın sayfa mevcut değil ya da taşınmış." action="Ana sayfaya dön" onAction={() => router.replace(routes.home)} />
    </Screen>
  );
}
