import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';
import { Card } from '@/components/Card';
import { Chip, ChipRow } from '@/components/Chip';
import { LogoHeader } from '@/components/Logo';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { ErrorState, LoadingState } from '@/components/States';
import { Icon, type IconName } from '@/components/Icon';
import { Body, Caption, Heading, Title } from '@/components/Typography';
import { useDb } from '@/hooks/useDb';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { applyReminder } from '@/services/reminders';
import { getCategories } from '@/services/content';
import {
  CEFR_LEVELS,
  DAILY_MINUTE_OPTIONS,
  getPreferences,
  LANGUAGES,
  setDailyMinutes,
  setInterests,
  setLanguageLevel,
  setShowStreak,
} from '@/services/preferences';
import { DAILY_GOAL_OPTIONS, getSettings, updateSettings } from '@/services/settings';
import { useAppTheme } from '@/theme/ThemeProvider';
import { tint } from '@/theme/tokens';
import type { ThemePreference } from '@/types/progress';

const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Sistem' },
  { value: 'light', label: 'Açık' },
  { value: 'dark', label: 'Koyu' },
];
const TIMES = ['08:00', '12:30', '18:00', '20:00', '22:00'];

function IconBox({ name, color }: { name: IconName; color: string }) {
  const { isDark } = useAppTheme();
  return (
    <View style={[styles.iconBox, { backgroundColor: tint(color, isDark ? 0.22 : 0.12) }]}>
      <Icon name={name} size={19} color={color} />
    </View>
  );
}

function Row({ title, subtitle, icon, color, onPress }: { title: string; subtitle: string; icon: IconName; color: string; onPress: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}>
      <IconBox name={icon} color={color} />
      <View style={styles.flex}>
        <Heading style={styles.rowTitle}>{title}</Heading>
        <Body>{subtitle}</Body>
      </View>
      <Icon name="chevron-forward" size={18} color={colors.text2} />
    </Pressable>
  );
}

/** Profil: tercihler, tema, günlük hedef, bildirimler, hakkında, veri ve gizlilik */
export default function ProfileScreen() {
  const db = useDb();
  const { colors, preference, setPreference } = useAppTheme();
  const q = useDbQuery(async (d) => {
    const [settings, prefs, cats] = await Promise.all([getSettings(d), getPreferences(d), getCategories(d)]);
    return { settings, prefs, cats };
  }, []);
  const [busy, setBusy] = useState(false);

  if (q.error) return <Screen><Title>Profil</Title><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen><Title>Profil</Title><LoadingState /></Screen>;
  const s = q.data.settings;
  const { prefs, cats } = q.data;

  const run = async (task: () => Promise<void>) => {
    try {
      await task();
      await q.reload();
    } catch (e) {
      Alert.alert('Tercih kaydedilemedi', e instanceof Error ? e.message : String(e));
    }
  };
  const toggleInterest = (id: string) =>
    run(() => setInterests(db, prefs.interests.includes(id) ? prefs.interests.filter((x) => x !== id) : [...prefs.interests, id]));
  const levelOf = (code: string) => prefs.languages.find((l) => l.language === code)?.level ?? 'none';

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
        Alert.alert('Bildirim izni yok', 'Hatırlatma için cihaz ayarlarından Nuvio bildirimlerine izin vermelisin.');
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
      <Body>Nuvio hesap gerektirmez. Tüm tercihlerin ve ilerlemen yalnızca bu cihazda saklanır.</Body>

      <SectionHeader title="Görünüm" />
      <ChipRow options={THEMES} value={preference} onChange={setPreference} />

      <SectionHeader title="İlgi alanların" />
      <Caption>Günlük plan bu alanlardan hazırlanır. Hiçbirini seçmezsen tüm alanlar kullanılır.</Caption>
      <View style={styles.wrap}>
        {cats.map((c) => (
          <Chip key={c.id} title={c.title} active={prefs.interests.includes(c.id)} onPress={() => toggleInterest(c.id)} />
        ))}
      </View>

      <SectionHeader title="Günlük süre" />
      <ChipRow
        options={DAILY_MINUTE_OPTIONS.map((m) => ({ value: String(m), label: `${m} dk` }))}
        value={String(prefs.dailyMinutes)}
        onChange={(v) => run(() => setDailyMinutes(db, Number(v)))}
      />

      <SectionHeader title="Dil seviyelerin" />
      <Caption>Her dil için seviye ayrı tutulur. Şu an yalnızca İngilizce içerik var; diğer diller için seviyen kaydedilir.</Caption>
      {LANGUAGES.map((l) => (
        <View key={l.code} style={styles.langRow}>
          <Heading style={styles.rowTitle}>{l.title}</Heading>
          <ChipRow
            options={[{ value: 'none', label: 'Yok' }, ...CEFR_LEVELS.map((lv) => ({ value: lv as string, label: lv }))]}
            value={levelOf(l.code)}
            onChange={(v) => run(() => setLanguageLevel(db, l.code, v === 'none' ? null : v))}
          />
        </View>
      ))}

      <Card>
        <View style={styles.between}>
          <IconBox name="flame-outline" color={colors.warning} />
          <View style={styles.flex}>
            <Heading style={styles.rowTitle}>Seriyi göster</Heading>
            <Body>Ana sayfada üst üste çalıştığın gün sayısı</Body>
          </View>
          <Switch
            accessibilityLabel="Seriyi göster"
            value={prefs.showStreak}
            onValueChange={(v) => run(() => setShowStreak(db, v))}
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor="#FFFFFF"
            ios_backgroundColor={colors.border}
          />
        </View>
      </Card>

      <SectionHeader title="Günlük kart hedefi" />
      <Body>Her gün tekrar etmek istediğin kart sayısı.</Body>
      <ChipRow
        options={DAILY_GOAL_OPTIONS.map((n) => ({ value: String(n), label: `${n} kart` }))}
        value={String(s.dailyGoal)}
        onChange={(v) => save({ dailyGoal: Number(v) })}
      />

      <SectionHeader title="Bildirimler" />
      <Card>
        <View style={styles.between}>
          <IconBox name="notifications-outline" color={colors.primary} />
          <View style={styles.flex}>
            <Heading style={styles.rowTitle}>Günlük hatırlatma</Heading>
            <Body>{s.reminderEnabled ? `Her gün ${s.reminderTime}'da hatırlatılır` : 'Kapalı'}</Body>
          </View>
          <Switch
            accessibilityLabel="Günlük hatırlatma"
            value={s.reminderEnabled}
            disabled={busy}
            onValueChange={(v) => setReminder(v)}
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor="#FFFFFF"
            ios_backgroundColor={colors.border}
          />
        </View>
        {s.reminderEnabled ? (
          <>
            <Caption style={styles.bold}>Saat</Caption>
            <ChipRow options={TIMES.map((t) => ({ value: t, label: t }))} value={s.reminderTime} onChange={(t) => setReminder(true, t)} />
          </>
        ) : null}
      </Card>

      <SectionHeader title="Diğer" />
      <Card>
        <Row icon="shield-checkmark-outline" color={colors.success} title="Veri ve gizlilik" subtitle="Verilerini dışa aktar ya da sil" onPress={() => router.push(routes.privacy)} />
        <View style={[styles.sep, { backgroundColor: colors.border }]} />
        <Row icon="time-outline" color={colors.info} title="Öğrenme geçmişi" subtitle="Son etkinliklerin" onPress={() => router.push(routes.history)} />
        <View style={[styles.sep, { backgroundColor: colors.border }]} />
        <Row icon="information-circle-outline" color={colors.secondary} title="Hakkında" subtitle="Sürüm, içerik ve kaynaklar" onPress={() => router.push(routes.about)} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  rowTitle: { fontSize: 16 },
  bold: { fontWeight: '700' },
  iconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: 2 },
  between: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sep: { height: 1, marginLeft: 50 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langRow: { gap: 6 },
});
