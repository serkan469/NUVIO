import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Icon, type IconName } from '@/components/Icon';
import { Wordmark } from '@/components/Logo';
import { PlanCard } from '@/components/PlanCard';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { ErrorState, LoadingState } from '@/components/States';
import { Caption, Heading, Label, Title } from '@/components/Typography';
import { WeekChart } from '@/components/WeekChart';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCategories, getLessonOfTheDay, getLessonSummaries, type LessonSummary } from '@/services/content';
import { getFactOfTheDay } from '@/services/discover';
import { getLessonIdsForMethod, getMethodStats, pickMethodOfTheDay } from '@/services/learning';
import { getPlanProgress, getTodayPlan } from '@/services/plan';
import { getPreferences } from '@/services/preferences';
import { getCategoryProgress, getContinueLesson, getStats } from '@/services/progress';
import { useAppTheme } from '@/theme/ThemeProvider';
import { categoryStyle, radius, softShadow, tint } from '@/theme/tokens';
import { LEVEL_LABEL } from '@/types/content';
import { FACT_AREA_LABEL, FACT_FORMAT_LABEL } from '@/types/learning';

function greeting(hour: number): string {
  if (hour < 6) return 'İyi geceler';
  if (hour < 12) return 'Günaydın';
  if (hour < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

/**
 * Ana Sayfa (Nuvio). Sıra: bugün ne öğreniyoruz (karşılama + günlük hedef) → kişisel plan →
 * günün şaşırtıcı bilgisi → günün öğrenme tekniği → rastgele keşif → kaldığın yerden devam →
 * hızlı eylemler → kategoriler → haftalık özet.
 * Seri göstergesi isteğe bağlıdır (Profil). Bütün değerler veritabanından gelir.
 */
export default function HomeScreen() {
  const { colors, isDark } = useAppTheme();
  const q = useDbQuery(
    async (db) => {
      const [stats, cont, today, categories, progress, prefs, plan, methodStats] = await Promise.all([
        getStats(db),
        getContinueLesson(db),
        getLessonOfTheDay(db),
        getCategories(db),
        getCategoryProgress(db),
        getPreferences(db),
        getTodayPlan(db),
        getMethodStats(db),
      ]);
      const planProgress = await getPlanProgress(db, plan);
      const method = pickMethodOfTheDay(methodStats);
      const methodLessons = await getLessonSummaries(db, getLessonIdsForMethod(method.id));
      const methodLesson = methodLessons.find((l) => l.status !== 'completed') ?? methodLessons[0] ?? null;
      return { stats, cont, today, categories, progress, prefs, plan, planProgress, method, methodLesson };
    },
    [],
  );

  const header = <HomeHeader />;
  if (q.error) return <Screen>{header}<ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen>{header}<LoadingState /></Screen>;
  const { stats, cont, today, categories, progress, prefs, plan, planProgress, method, methodLesson } = q.data;
  const fact = getFactOfTheDay();

  // Devam edilecek bir ders yoksa ana kart günün dersini önerir.
  const hero: LessonSummary | null = cont ?? today;
  const practiceLesson = cont ?? today;

  const goal = Math.max(1, stats.dailyGoal);
  const done = stats.cardsReviewedToday;
  const pct = Math.min(100, Math.round((done / goal) * 100));
  const goalDone = done >= goal;

  const progressOf = new Map(progress.map((p) => [p.categoryId, p]));

  return (
    <Screen>
      {header}

      {/* Karşılama + seri */}
      <View style={styles.greetRow}>
        <View style={styles.flex}>
          <Title>{greeting(new Date().getHours())}</Title>
          <Caption>Bugün ne öğreniyoruz?</Caption>
        </View>
        {prefs.showStreak && stats.streak > 0 ? (
          <View
            accessible
            accessibilityLabel={`${stats.streak} günlük öğrenme serisi`}
            style={[styles.streak, { backgroundColor: colors.card, borderColor: colors.border }, softShadow(colors.shadow, isDark)]}
          >
            <Icon name="flame" size={20} color={colors.warning} />
            <View>
              <Heading style={styles.streakNum}>{`${stats.streak} gün`}</Heading>
              <Caption style={styles.streakCap}>Seri</Caption>
            </View>
          </View>
        ) : null}
      </View>

      {/* Günlük hedef */}
      <Card accessibilityLabel={`Günlük hedef: ${done} / ${goal} kart`}>
        <View style={styles.goalTop}>
          <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
            <Icon name={goalDone ? 'checkmark-circle' : 'flag'} size={22} color={goalDone ? colors.success : colors.primary} />
          </View>
          <View style={styles.flex}>
            <Heading>Günlük hedef</Heading>
            <Caption>{goalDone ? 'Bugünkü hedefini tamamladın' : `Bugün ${goal} kart tekrar et`}</Caption>
          </View>
          <View style={styles.goalNums}>
            <Heading color={colors.primary} style={styles.goalCount}>{`${done} / ${goal}`}</Heading>
            <View style={[styles.pctPill, { backgroundColor: colors.primarySoft }]}>
              <Label color={colors.primary}>{`%${pct}`}</Label>
            </View>
          </View>
        </View>
        <ProgressBar value={done / goal} color={goalDone ? colors.success : colors.primary} />
      </Card>

      {/* Kişisel plan */}
      <PlanCard plan={plan} progress={planProgress} onChanged={q.reload} />

      {/* Günün şaşırtıcı bilgisi */}
      <Card onPress={() => router.push(routes.discover(fact.id))} accessibilityLabel={`Günün şaşırtıcı bilgisi: ${fact.title}`}>
        <View style={styles.suggestRow}>
          <View style={[styles.iconBox, { backgroundColor: tint(colors.gold, isDark ? 0.22 : 0.18) }]}>
            <Icon name="bulb" size={22} color={colors.gold} />
          </View>
          <View style={styles.flex}>
            <Caption color={colors.primary} style={styles.bold}>{`Günün şaşırtıcı bilgisi · ${FACT_AREA_LABEL[fact.area]}`}</Caption>
            <Heading numberOfLines={2}>{fact.title}</Heading>
            <Caption numberOfLines={2}>{fact.hook}</Caption>
          </View>
          <Icon name="chevron-forward" size={20} color={colors.text2} />
        </View>
      </Card>

      {/* Günün öğrenme tekniği */}
      <Card accessibilityLabel={`Günün öğrenme tekniği: ${method.title}`}>
        <View style={styles.suggestRow}>
          <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
            <Icon name={method.icon as IconName} size={22} color={colors.primary} />
          </View>
          <View style={styles.flex}>
            <Caption color={colors.primary} style={styles.bold}>Günün öğrenme tekniği</Caption>
            <Heading numberOfLines={2}>{method.title}</Heading>
            <Caption numberOfLines={3}>{method.how}</Caption>
          </View>
        </View>
        <View style={styles.rowBtns}>
          <Button title="Nasıl çalışır?" variant="secondary" onPress={() => router.push(routes.method(method.id))} />
          {methodLesson ? (
            <Button title="Dene" icon="play" hint={methodLesson.title} onPress={() => router.push(routes.learn(methodLesson.id))} />
          ) : null}
        </View>
      </Card>

      {/* Rastgele keşif */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Rastgele keşfet: genel kültürden şaşırtıcı bir bilgi"
        onPress={() => router.push(routes.discover())}
        style={({ pressed }) => [styles.discover, { backgroundColor: colors.card, borderColor: colors.accentSoft, opacity: pressed ? 0.85 : 1 }]}
      >
        <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
          <Icon name="shuffle" size={22} color={colors.primary} />
        </View>
        <View style={styles.flex}>
          <Heading>Rastgele keşfet</Heading>
          <Caption numberOfLines={1}>{`${FACT_FORMAT_LABEL.didyouknow} · ${FACT_FORMAT_LABEL.truefalse} · ${FACT_FORMAT_LABEL.onthisday}`}</Caption>
        </View>
        <Icon name="chevron-forward" size={20} color={colors.text2} />
      </Pressable>

      {/* Kaldığın yerden devam / ilk ders */}
      {hero ? (
        <View style={[styles.hero, { backgroundColor: colors.primaryFill }]}>
          <View style={[styles.blob, styles.blobA, { backgroundColor: colors.secondary }]} />
          <View style={[styles.blob, styles.blobB, { backgroundColor: colors.secondary }]} />
          <View style={styles.heroIcon}>
            <Icon name="library" size={44} color="rgba(255,255,255,0.9)" />
          </View>
          <View style={styles.heroLabel}>
            <Icon name={cont ? 'play-circle' : 'sparkles'} size={16} color={colors.onInk} />
            <Caption color={colors.onInk} style={styles.bold}>{cont ? 'Kaldığın yerden devam et' : 'Başlamak için günün dersi'}</Caption>
          </View>
          <Heading color={colors.onInk} style={styles.heroTitle} numberOfLines={2}>{hero.title}</Heading>
          <Caption color="rgba(255,255,255,0.85)">
            {cont
              ? `${LEVEL_LABEL[cont.level]} · ${Math.min(cont.progress.lastCardIndex, cont.cardCount)} / ${cont.cardCount} kart`
              : `${LEVEL_LABEL[hero.level]} · ${hero.minutes} dk · ${hero.cardCount} kart`}
          </Caption>
          {cont ? (
            <View style={styles.heroBar}>
              <ProgressBar value={cont.cardCount ? cont.progress.lastCardIndex / cont.cardCount : 0} color="#FFFFFF" height={6} track="rgba(255,255,255,0.25)" />
            </View>
          ) : null}
          <View style={styles.heroBtn}>
            <Button
              title={cont ? 'Öğrenmeye devam et' : 'Derse başla'}
              hint={hero.title}
              icon="chevron-forward"
              variant="light"
              style={styles.heroBtnInner}
              onPress={() => router.push(routes.lesson(hero.id))}
            />
          </View>
        </View>
      ) : null}

      {/* Hızlı eylemler */}
      <View style={styles.quickRow}>
        <QuickAction
          icon="albums-outline"
          title="Kart Çalış"
          color={colors.primary}
          disabled={!practiceLesson}
          onPress={() => practiceLesson && router.push(routes.study({ type: 'lesson', id: practiceLesson.id }))}
        />
        <QuickAction
          icon="trophy-outline"
          title="Test Çöz"
          color={colors.warning}
          disabled={!practiceLesson}
          onPress={() => practiceLesson && router.push(routes.quiz({ type: 'lesson', id: practiceLesson.id }))}
        />
        <QuickAction icon="shuffle" title="Karışık" detail="Alıştırma" color={colors.success} onPress={() => router.push(routes.quiz({ type: 'mixed' }))} />
        <QuickAction
          icon="refresh-outline"
          title="Tekrar Et"
          detail={stats.dueCount ? `${stats.dueCount} kart` : 'Bekleyen yok'}
          color={colors.info}
          onPress={() => router.push(stats.dueCount ? routes.study({ type: 'due' }) : routes.myCards)}
        />
      </View>

      {/* Kategoriler: ilgi alanları önce */}
      <SectionHeader title={prefs.interests.length ? 'İlgi alanların' : 'Kategoriler'} action="Tümünü gör" onAction={() => router.push(routes.explore)} />
      <View style={styles.grid}>
        {(prefs.interests.length ? categories.filter((c) => prefs.interests.includes(c.id)) : categories).map((c) => {
          const s = categoryStyle(c.id, isDark);
          const p = progressOf.get(c.id);
          const cPct = p && p.total ? Math.round((p.completed / p.total) * 100) : 0;
          return (
            <Card
              key={c.id}
              style={styles.cat}
              onPress={() => router.push(routes.category(c.id))}
              accessibilityLabel={`${c.title}, ${c.lessonCount} ders, yüzde ${cPct} tamamlandı`}
            >
              <View style={[styles.iconBox, { backgroundColor: tint(s.color, isDark ? 0.22 : 0.12) }]}>
                <Icon name={s.icon} size={21} color={s.color} />
              </View>
              <View>
                <Heading numberOfLines={2} style={styles.catTitle}>{c.title}</Heading>
                <Caption numberOfLines={1}>{`${c.lessonCount} ders · %${cPct}`}</Caption>
              </View>
              <ProgressBar value={cPct / 100} color={s.color} height={4} />
            </Card>
          );
        })}
      </View>

      {/* Haftalık ilerleme */}
      <SectionHeader title="Haftalık ilerleme" action="Detaylar" onAction={() => router.push(routes.progress)} />
      <Card>
        <Caption>
          {stats.weekTotal
            ? `Bu hafta ${stats.weekTotal} öğrenme etkinliği`
            : 'Bu hafta henüz çalışmadın. İlk kartını çalıştığında grafik burada dolacak.'}
        </Caption>
        <WeekChart days={stats.week} />
      </Card>

    </Screen>
  );
}

/** Üst çubuk: işaret + Nuvio yazısı, hatırlatma ayarı ve profil kısayolu */
function HomeHeader() {
  const { colors } = useAppTheme();
  return (
    <View style={styles.header}>
      <Wordmark size={28} />
      <View style={styles.headerActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hatırlatma ayarları"
          hitSlop={8}
          onPress={() => router.push(routes.profile)}
          style={[styles.circle, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Icon name="notifications-outline" size={20} color={colors.text} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profil"
          hitSlop={8}
          onPress={() => router.push(routes.profile)}
          style={[styles.circle, { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft }]}
        >
          <Icon name="person" size={19} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}

function QuickAction({
  icon,
  title,
  detail,
  color,
  disabled,
  onPress,
}: {
  icon: IconName;
  title: string;
  detail?: string;
  color: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { colors, isDark } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detail ? `${title}, ${detail}` : title}
      accessibilityState={{ disabled }}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.quick,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        softShadow(colors.shadow, isDark),
      ]}
    >
      <View style={[styles.quickIcon, { backgroundColor: tint(color, isDark ? 0.22 : 0.13) }]}>
        <Icon name={icon} size={22} color={color} />
      </View>
      <Caption color={colors.text} style={styles.bold} numberOfLines={1}>{title}</Caption>
      {detail ? <Caption style={styles.quickDetail} numberOfLines={1}>{detail}</Caption> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  noGap: { gap: 0, paddingVertical: 4 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  word: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
  headerActions: { flexDirection: 'row', gap: 10 },
  circle: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  greetRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 8 },
  streakNum: { fontSize: 15 },
  streakCap: { fontSize: 11, marginTop: -2 },
  goalTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  goalNums: { alignItems: 'flex-end', gap: 4 },
  goalCount: { fontSize: 18 },
  pctPill: { borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  iconBox: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconBoxSm: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  hero: { borderRadius: radius.xl, padding: 20, gap: 6, overflow: 'hidden' },
  blob: { position: 'absolute', borderRadius: 200, opacity: 0.45 },
  blobA: { width: 180, height: 180, right: -50, top: -70 },
  blobB: { width: 120, height: 120, right: 40, bottom: -70, opacity: 0.25 },
  heroIcon: { position: 'absolute', right: 20, top: 22 },
  heroLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroTitle: { fontSize: 21, fontWeight: '800', marginRight: 64 },
  heroBar: { marginTop: 4, marginRight: 64 },
  // Satır içinde ve büyümeyen düğme: iOS'ta düğmenin dikey olarak uzamasını önler
  heroBtn: { marginTop: 10, flexDirection: 'row' },
  heroBtnInner: { flexGrow: 0 },
  quickRow: { flexDirection: 'row', gap: 10 },
  quick: { flex: 1, alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: radius.lg, paddingVertical: 14, paddingHorizontal: 6 },
  quickIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  quickDetail: { fontSize: 11, marginTop: -4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cat: { flexBasis: '46%', flexGrow: 1, gap: 10 },
  catTitle: { fontSize: 15 },
  suggestRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowBtns: { flexDirection: 'row', gap: 10 },
  discover: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderRadius: radius.xl, padding: 14 },
  activity: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  activityTitle: { fontSize: 15 },
});
