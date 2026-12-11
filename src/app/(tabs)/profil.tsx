import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';
import { Card } from '@/components/Card';
import { ChipRow } from '@/components/Chip';
import { LogoHeader } from '@/components/Logo';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { ErrorState, LoadingState } from '@/components/States';
import { Body, Heading, Label, Title } from '@/components/Typography';
import { useDb } from '@/hooks/useDb';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { applyReminder } from '@/services/reminders';
import { DAILY_GOAL_OPTIONS, getSettings, updateSettings } from '@/services/settings';
import { useAppTheme } from '@/theme/ThemeProvider';
import type { ThemePreference } from '@/types/progress';

const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Sistem' },
  { value: 'light', label: 'Açık' },
  { value: 'dark', label: 'Koyu' },
];
const TIMES = ['08:00', '12:30', '18:00', '20:00', '22:00'];

function Row({ title, subtitle, onPress }: { title: string; subtitle: string; onPress: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}>
      <View style={styles.flex}>
        <Heading style={styles.rowTitle}>{title}</Heading>
        <Body>{subtitle}</Body>
      </View>
      <Heading color={colors.text2}>›</Heading>
    </Pressable>
  );
}

/** Profil: tercihler, tema, günlük hedef, bildirimler, hakkında, veri ve gizlilik */
export default function ProfileScreen() {
  const db = useDb();
  const { colors, preference, setPreference } = useAppTheme();
  const q = useDbQuery((d) => getSettings(d), []);
  const [busy, setBusy] = useState(false);

  if (q.error) return <Screen><Title>Profil</Title><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen><Title>Profil</Title><LoadingState /></Screen>;
  const s = q.data;

  const save = async (patch: Parameters<typeof updateSettings>[1]) => {
    try {
      await updateSettings(db, patch);
      await q.reload();
    } catch (e) {
      Alert.alert('Ayar kaydedilemedi', e instanceof Error ? e.message : String(e));
    }
  };

  const setReminder = async (enabled: boolean, time = s.reminderTime) => {
    setBusy(true);
    try {
      const r = await applyReminder(enabled, time);
      if (r === 'denied') {
        Alert.alert('Bildirim izni yok', 'Hatırlatma için cihaz ayarlarından LEXICON bildirimlerine izin vermelisin.');
        await save({ reminderEnabled: false });
      } else if (r === 'unsupported') {
        Alert.alert('Desteklenmiyor', 'Bu platformda hatırlatma bildirimi kullanılamıyor.');
      } else {
        await save({ reminderEnabled: enabled, reminderTime: time });
      }
    } catch (e) {
      Alert.alert('Hatırlatma ayarlanamadı', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <LogoHeader />
      <Title>Profil</Title>
      <Body>LEXICON hesap gerektirmez. Tüm tercihlerin ve ilerlemen yalnızca bu cihazda saklanır.</Body>

      <SectionHeader title="Görünüm" />
      <ChipRow options={THEMES} value={preference} onChange={setPreference} />

      <SectionHeader title="Günlük hedef" />
      <Body>Her gün tekrar etmek istediğin kart sayısı.</Body>
      <ChipRow
        options={DAILY_GOAL_OPTIONS.map((n) => ({ value: String(n), label: `${n} kart` }))}
        value={String(s.dailyGoal)}
        onChange={(v) => save({ dailyGoal: Number(v) })}
      />

      <SectionHeader title="Bildirimler" />
      <Card>
        <View style={styles.between}>
          <View style={styles.flex}>
            <Heading style={styles.rowTitle}>Günlük hatırlatma</Heading>
            <Body>{s.reminderEnabled ? `Her gün ${s.reminderTime}'da hatırlatılır` : 'Kapalı'}</Body>
          </View>
          <Switch
            accessibilityLabel="Günlük hatırlatma"
            value={s.reminderEnabled}
            disabled={busy}
            onValueChange={(v) => setReminder(v)}
            trackColor={{ true: colors.primary, false: colors.surface2 }}
          />
        </View>
        {s.reminderEnabled ? (
          <>
            <Label>SAAT</Label>
            <ChipRow options={TIMES.map((t) => ({ value: t, label: t }))} value={s.reminderTime} onChange={(t) => setReminder(true, t)} />
          </>
        ) : null}
      </Card>

      <SectionHeader title="Diğer" />
      <Card>
        <Row title="Veri ve gizlilik" subtitle="Verilerini dışa aktar ya da sil" onPress={() => router.push(routes.privacy)} />
        <View style={[styles.sep, { backgroundColor: colors.border }]} />
        <Row title="Öğrenme geçmişi" subtitle="Son etkinliklerin" onPress={() => router.push(routes.history)} />
        <View style={[styles.sep, { backgroundColor: colors.border }]} />
        <Row title="Hakkında" subtitle="Sürüm, içerik ve kaynaklar" onPress={() => router.push(routes.about)} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  rowTitle: { fontSize: 17 },
  flex: { flex: 1, gap: 2 },
  between: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sep: { height: 1 },
});
