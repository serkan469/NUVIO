import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Icon } from '@/components/Icon';
import { LogoHeader } from '@/components/Logo';
import { ProgressBar } from '@/components/ProgressBar';
import { ErrorState, LoadingState } from '@/components/States';
import { Body, Caption, Heading, Title } from '@/components/Typography';
import { useDb } from '@/hooks/useDb';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCategories } from '@/services/content';
import {
  CEFR_LEVELS,
  completeOnboarding,
  DAILY_MINUTE_OPTIONS,
  LANGUAGES,
  setDailyMinutes,
  setInterests,
  setLanguageLevel,
  type CefrLevel,
  type DailyMinutes,
  type LanguageCode,
} from '@/services/preferences';
import { applyReminder } from '@/services/reminders';
import { updateSettings } from '@/services/settings';
import { useAppTheme } from '@/theme/ThemeProvider';
import { categoryStyle, space, tint } from '@/theme/tokens';

const STEPS = 4;
const MINUTE_HINT: Record<DailyMinutes, string> = {
  5: 'Kısa bir mola kadar',
  10: 'Bir ders ve birkaç kart',
  15: 'İki ders ve tekrar',
  20: 'Daha çeşitli bir plan',
};

/**
 * Tanıtım: ilgi alanları, günlük süre, hedef diller ve seviyeler, isteğe bağlı hatırlatma.
 * Her adım atlanabilir; seçimler sonradan Profil'den değiştirilebilir.
 */
export default function OnboardingScreen() {
  const db = useDb();
  const { colors, isDark } = useAppTheme();
  const cats = useDbQuery((d) => getCategories(d), []);
  const [step, setStep] = useState(0);
  const [interests, setPicked] = useState<string[]>([]);
  const [minutes, setMinutes] = useState<DailyMinutes>(10);
  const [langs, setLangs] = useState<Partial<Record<LanguageCode, CefrLevel>>>({});
  const [reminder, setReminder] = useState(false);
  const [saving, setSaving] = useState(false);

  const finish = async (save: boolean) => {
    setSaving(true);
    try {
      if (save) {
        await setInterests(db, interests);
        await setDailyMinutes(db, minutes);
        for (const l of LANGUAGES) await setLanguageLevel(db, l.code, langs[l.code] ?? null);
        if (reminder) {
          const r = await applyReminder(true, '20:00');
          if (r === 'scheduled') await updateSettings(db, { reminderEnabled: true, reminderTime: '20:00' });
          else if (r === 'denied') Alert.alert('Bildirim izni verilmedi', 'Hatırlatmayı istediğin zaman Profil’den açabilirsin.');
        }
      }
      await completeOnboarding(db);
      router.replace(routes.home);
    } catch (e) {
      Alert.alert('Kaydedilemedi', e instanceof Error ? e.message : String(e));
      setSaving(false);
    }
  };

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  let body: React.ReactNode;
  if (step === 0) {
    body = (
      <View style={styles.gap}>
        <LogoHeader size={40} />
        <Title>Kısa zamanlarını öğrenmeye dönüştür</Title>
        <Body>
          Nuvio; zihin becerileri, yabancı diller, genel kültür, psikoloji, felsefe ve iletişim alanlarında birkaç dakikalık dersler, kartlar ve mini
          testler sunar. Birkaç soruyla planını sana göre ayarlayalım.
        </Body>
        <Caption>Hesap gerekmez. Seçimlerin yalnızca bu cihazda saklanır ve istediğin zaman değiştirilebilir.</Caption>
      </View>
    );
  } else if (step === 1) {
    body = (
      <View style={styles.gap}>
        <Title>Neleri öğrenmek istersin?</Title>
        <Caption>Birden fazla seçebilirsin. Hiçbirini seçmezsen planın tüm alanlardan karışık hazırlanır.</Caption>
        {cats.error ? <ErrorState error={cats.error} onRetry={cats.reload} /> : null}
        {!cats.data && !cats.error ? <LoadingState /> : null}
        {cats.data?.map((c) => {
          const s = categoryStyle(c.id, isDark);
          const on = interests.includes(c.id);
          return (
            <Pressable
              key={c.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${c.title}. ${c.description}`}
              onPress={() => toggle(c.id)}
              style={[styles.option, { backgroundColor: on ? tint(s.color, isDark ? 0.2 : 0.08) : colors.card, borderColor: on ? s.color : colors.border }]}
            >
              <View style={[styles.iconBox, { backgroundColor: tint(s.color, isDark ? 0.22 : 0.12) }]}>
                <Icon name={s.icon} size={20} color={s.color} />
              </View>
              <View style={styles.flex}>
                <Heading style={styles.optTitle}>{c.title}</Heading>
                <Caption numberOfLines={2}>{c.description}</Caption>
              </View>
              <Icon name={on ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={on ? s.color : colors.border} />
            </Pressable>
          );
        })}
      </View>
    );
  } else if (step === 2) {
    body = (
      <View style={styles.gap}>
        <Title>Günde ne kadar zaman ayırmak istersin?</Title>
        <Caption>Plan bu süreye göre hazırlanır. Kaçırdığın günler için sayaç ya da ceza yok.</Caption>
        {DAILY_MINUTE_OPTIONS.map((m) => {
          const on = m === minutes;
          return (
            <Pressable
              key={m}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`Günde ${m} dakika. ${MINUTE_HINT[m]}`}
              onPress={() => setMinutes(m)}
              style={[styles.option, { backgroundColor: on ? colors.primarySoft : colors.card, borderColor: on ? colors.primary : colors.border }]}
            >
              <Heading style={styles.minutes} color={on ? colors.primary : colors.text}>{`${m} dk`}</Heading>
              <Caption style={styles.flex}>{MINUTE_HINT[m]}</Caption>
              <Icon name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? colors.primary : colors.border} />
            </Pressable>
          );
        })}
      </View>
    );
  } else if (step === 3) {
    body = (
      <View style={styles.gap}>
        <Title>Hangi dilleri öğreniyorsun?</Title>
        <Caption>Her dil için seviyen ayrı tutulur. Emin değilsen A1 ile başla; sonradan değiştirebilirsin.</Caption>
        {LANGUAGES.map((l) => {
          const level = langs[l.code];
          return (
            <View key={l.code} style={[styles.langCard, { backgroundColor: colors.card, borderColor: level ? colors.primary : colors.border }]}>
              <View style={styles.langHead}>
                <View style={styles.flex}>
                  <Heading style={styles.optTitle}>{l.title}</Heading>
                  {!l.available ? <Caption>İçerik hazırlanıyor; seviyen kaydedilir.</Caption> : null}
                </View>
                <Switch
                  accessibilityLabel={`${l.title} öğreniyorum`}
                  value={Boolean(level)}
                  onValueChange={(v) => setLangs((p) => ({ ...p, [l.code]: v ? 'A1' : undefined }))}
                  trackColor={{ true: colors.primary, false: colors.border }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor={colors.border}
                />
              </View>
              {level ? (
                <View style={styles.levels}>
                  {CEFR_LEVELS.map((lv) => (
                    <Chip key={lv} title={lv} active={lv === level} onPress={() => setLangs((p) => ({ ...p, [l.code]: lv }))} />
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    );
  } else {
    body = (
      <View style={styles.gap}>
        <Title>Hatırlatma ister misin?</Title>
        <Caption>İsteğe bağlı. Günde en fazla bir bildirim, akşam 20.00’de. Saati Profil’den değiştirebilir ya da kapatabilirsin.</Caption>
        <View style={[styles.option, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
            <Icon name="notifications-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.flex}>
            <Heading style={styles.optTitle}>Günlük hatırlatma</Heading>
            <Caption>{reminder ? 'Her gün 20:00' : 'Kapalı'}</Caption>
          </View>
          <Switch
            accessibilityLabel="Günlük hatırlatma"
            value={reminder}
            onValueChange={setReminder}
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor="#FFFFFF"
            ios_backgroundColor={colors.border}
          />
        </View>
      </View>
    );
  }

  const last = step === STEPS;
  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.root, { backgroundColor: colors.bg }]}>
      <View style={styles.top}>
        {step > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Geri" hitSlop={10} onPress={() => setStep(step - 1)} style={styles.topBtn}>
            <Icon name="chevron-back" size={22} color={colors.text} />
          </Pressable>
        ) : (
          <View style={styles.topBtn} />
        )}
        <View style={styles.flex}>{step > 0 ? <ProgressBar value={step / STEPS} height={6} /> : null}</View>
        <Pressable accessibilityRole="button" accessibilityLabel="Tanıtımı atla" hitSlop={10} disabled={saving} onPress={() => finish(step > 0)} style={styles.topBtn}>
          <Caption color={colors.primary} style={styles.bold}>Atla</Caption>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>{body}</ScrollView>
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Button
          title={step === 0 ? 'Başlayalım' : last ? 'Planımı oluştur' : 'Devam'}
          icon={last ? 'checkmark' : 'arrow-forward'}
          busy={saving}
          onPress={() => (last ? finish(true) : setStep(step + 1))}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: space.lg, paddingTop: 8, minHeight: 48 },
  topBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  content: { padding: space.xl, paddingTop: space.md },
  footer: { padding: space.xl, paddingTop: space.md, borderTopWidth: 1 },
  gap: { gap: 14 },
  flex: { flex: 1, gap: 2 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderRadius: 16, padding: 14, minHeight: 64 },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  optTitle: { fontSize: 16 },
  minutes: { width: 64, fontSize: 20 },
  langCard: { borderWidth: 1.5, borderRadius: 16, padding: 14, gap: 12 },
  langHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  levels: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bold: { fontWeight: '700' },
});
