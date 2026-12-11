import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Share } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { ErrorState, LoadingState } from '@/components/States';
import { Body, Heading, Label } from '@/components/Typography';
import { useDb } from '@/hooks/useDb';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { exportUserData, getUserDataSummary, resetUserData } from '@/services/data';
import { applyReminder } from '@/services/reminders';
import { useAppTheme } from '@/theme/ThemeProvider';

const NAMES: Record<string, string> = {
  user_progress: 'Ders ilerlemesi',
  favorites: 'Favoriler',
  card_reviews: 'Kart tekrar kayıtları',
  quiz_results: 'Test sonuçları',
  quiz_answers: 'Test cevapları',
  learning_history: 'Geçmiş olayları',
  custom_cards: 'Kişisel kartlar',
  user_settings: 'Ayarlar',
};

/** Veri ve gizlilik: ne saklanır, dışa aktarma, silme */
export default function PrivacyScreen() {
  const db = useDb();
  const { colors, setPreference } = useAppTheme();
  const q = useDbQuery((d) => getUserDataSummary(d), []);
  const [busy, setBusy] = useState<'export' | 'reset' | null>(null);

  const doExport = async () => {
    setBusy('export');
    try {
      const data = await exportUserData(db);
      await Share.share({ title: 'LEXICON verilerim', message: JSON.stringify(data, null, 2) });
    } catch (e) {
      Alert.alert('Dışa aktarılamadı', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  const doReset = () => {
    Alert.alert(
      'Tüm verilerin silinsin mi?',
      'İlerleme, favoriler, test sonuçları, geçmiş, kişisel kartlar ve ayarlar kalıcı olarak silinir. Bu işlem geri alınamaz.',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            setBusy('reset');
            try {
              await resetUserData(db);
              await applyReminder(false, '20:00').catch(() => undefined);
              setPreference('system');
              await q.reload();
              Alert.alert('Silindi', 'Kişisel verilerin silindi.');
              router.replace(routes.home);
            } catch (e) {
              Alert.alert('Silinemedi', e instanceof Error ? e.message : String(e));
            } finally {
              setBusy(null);
            }
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <Card>
        <Heading>Verilerin nerede?</Heading>
        <Body>
          LEXICON hesap, reklam ya da analiz aracı kullanmaz ve internete veri göndermez. İlerlemen, favorilerin, test sonuçların ve ayarların yalnızca bu
          cihazdaki yerel veritabanında (SQLite) tutulur. Uygulamayı silersen bu veriler de silinir.
        </Body>
        <Body>Günlük hatırlatma, yalnızca açarsan ve izin verirsen cihazın kendi bildirim sistemiyle planlanır.</Body>
      </Card>

      <SectionHeader title="Saklanan kayıtlar" />
      {q.error ? (
        <ErrorState error={q.error} onRetry={q.reload} />
      ) : !q.data ? (
        <LoadingState />
      ) : (
        <Card>
          {Object.entries(q.data)
            .filter(([k]) => NAMES[k])
            .map(([k, n]) => (
              <Label key={k}>{`${NAMES[k]}: ${k === 'user_settings' ? Math.max(0, n - 1) : n}`.toLocaleUpperCase('tr')}</Label>
            ))}
        </Card>
      )}

      <SectionHeader title="İşlemler" />
      <Button title="Verilerimi dışa aktar (JSON)" variant="secondary" onPress={doExport} busy={busy === 'export'} disabled={busy !== null} />
      <Body>Dışa aktarılan dosya paylaşım menüsüyle açılır; nereye göndereceğini sen seçersin.</Body>
      <Button title="Tüm verilerimi sil" variant="danger" onPress={doReset} busy={busy === 'reset'} disabled={busy !== null} />
      <Body color={colors.text2}>Uygulama içeriği (dersler, kartlar, sorular) silinmez.</Body>
    </Screen>
  );
}
