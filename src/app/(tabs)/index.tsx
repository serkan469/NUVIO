import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Icon, type IconName } from '@/components/Icon';
import { BrandMark } from '@/components/Logo';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { ErrorState, LoadingState } from '@/components/States';
import { Body, Caption, Heading, Label, Title } from '@/components/Typography';
import { WeekChart } from '@/components/WeekChart';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getCategories, getLessonOfTheDay, getRecommendations, type LessonSummary } from '@/services/content';
import { getCategoryProgress, getCompletedLessons, getContinueLesson, getStats } from '@/services/progress';
import { getQuizHistory } from '@/services/quiz';
import { relativeTime } from '@/services/text';
import { useAppTheme } from '@/theme/ThemeProvider';
import { categoryStyle, radius, softShadow, tint } from '@/theme/tokens';
import { LEVEL_LABEL } from '@/types/content';

function greeting(hour: number): string {
  if (hour < 6) return 'İyi geceler';
  if (hour < 12) return 'Günaydın';
  if (hour < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

type Activity = { key: string; kind: 'lesson' | 'quiz'; title: string; detail: string; at: number; open: () => void };

/**
 * Ana Sayfa (Nuvio): karşılama, günlük hedef ve seri, kaldığın yerden devam, hızlı eylemler,
 * kategoriler, günün önerisi, haftalık ilerleme ve son etkinlikler. Bütün değerler veritabanından gelir.
 */
export default function HomeScreen() {
  const { colors, isDark } = useAppTheme();
  const q = useDbQuery(
    async (db) => {
      const [stats, cont, today, categories, progress, recs, lessonsDone, quizzes] = await Promise.all([
        getStats(db),
        getContinueLesson(db),
        getLessonOfTheDay(db),
        getCategories(db),
        getCategoryProgress(db),
        getRecommendations(db, 3),
        getCompletedLessons(db, 3),
        getQuizHistory(db, 3),
      ]);
      return { stats, cont, today, categories, progress, recs, lessonsDone, quizzes };
    },
    [],
  );

  const header = <HomeHeader />;
  if (q.error) return <Screen>{header}<ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen>{header}<LoadingState /></Screen>;
  const { stats, cont, today, categories, progress, recs, lessonsDone, quizzes } = q.data;

  // Devam edilecek bir ders yoksa ana kart günün dersini önerir; "Günün önerisi" o zaman başka bir ders olur.
  const hero: LessonSummary | null = cont ?? today;
  const suggestion = (cont && today && today.id !== cont.id ? today : recs.find((l) => l.id !== hero?.id)) ?? null;
  const practiceLesson = cont ?? today;

  const goal = Math.max(1, stats.dailyGoal);
  const done = stats.cardsReviewedToday;
  const pct = Math.min(100, Math.round((done / goal) * 100));
  const goalDone = done >= goal;

  const activities: Activity[] = [
    ...lessonsDone.map<Activity>((l) => ({
      key: `l-${l.id}`,
      kind: 'lesson',
      title: l.title,
      detail: 'Ders tamamlandı',
      at: l.completedAt,
      open: () => router.push(routes.lesson(l.id)),
    })),
    ...quizzes.map<Activity>((r) => ({
      key: `q-${r.id}`,
      kind: 'quiz',
      title: r.title,
      detail: `Test · ${r.correct}/${r.total} doğru`,
      at: r.finishedAt,
      open: () => router.push(routes.quizResult(r.id)),
    })),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 3);

  const progressOf = new Map(progress.map((p) => [p.categoryId, p]));

  return (
    <Screen>
      {header}

      {/* Karşılama + seri */}
      <View style={styles.greetRow}>
        <View style={styles.flex}>
          <Title>{greeting(new Date().getHours())}</Title>
          <Caption>Bugün ne öğrenmek istersin?</Caption>
        </View>
        {stats.streak > 0 ? (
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
        {stats.streak === 0 ? <Caption>Bugün bir kart çalışarak öğrenme serini başlat.</Caption> : null}
      </Card>

      {/* Kaldığın yerden devam / ilk ders */}
      {hero ? (
        <View style={[styles.hero, { backgroundColor: colors.primary }]}>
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
        <QuickAction
          icon="refresh-outline"
          title="Tekrar Et"
          detail={stats.dueCount ? `${stats.dueCount} kart` : 'Bekleyen yok'}
          color={colors.info}
          onPress={() => router.push(stats.dueCount ? routes.study({ type: 'due' }) : routes.myCards)}
        />
      </View>

      {/* Kategoriler */}
      <SectionHeader title="Kategoriler" action="Tümünü gör" onAction={() => router.push(routes.explore)} />
      <View style={styles.grid}>
        {categories.map((c) => {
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

      {/* Günün önerisi */}
      {suggestion ? (
        <Card onPress={() => router.push(routes.lesson(suggestion.id))} accessibilityLabel={`Günün önerisi: ${suggestion.title}`}>
          <View style={styles.suggestRow}>
            <View style={[styles.iconBox, { backgroundColor: tint(colors.gold, isDark ? 0.22 : 0.18) }]}>
              <Icon name="bulb" size={22} color={colors.gold} />
            </View>
            <View style={styles.flex}>
              <Caption color={colors.primary} style={styles.bold}>Günün önerisi</Caption>
              <Heading numberOfLines={2}>{suggestion.title}</Heading>
              <Caption numberOfLines={2}>{`${suggestion.minutes} dakikada ${LEVEL_LABEL[suggestion.level].toLocaleLowerCase('tr')} seviye bir ders`}</Caption>
            </View>
            <Icon name="chevron-forward" size={20} color={colors.text2} />
          </View>
        </Card>
      ) : null}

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

      {/* Son etkinlikler */}
      <SectionHeader title="Son etkinlikler" action="Geçmiş" onAction={() => router.push(routes.history)} />
      {activities.length ? (
        <Card style={styles.noGap}>
          {activities.map((a, i) => (
            <Pressable
              key={a.key}
              accessibilityRole="button"
              accessibilityLabel={`${a.title}, ${a.detail}, ${relativeTime(a.at)}`}
              onPress={a.open}
              style={[styles.activity, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
            >
              <View style={[styles.iconBoxSm, { backgroundColor: a.kind === 'lesson' ? tint(colors.success, 0.14) : tint(colors.warning, 0.16) }]}>
                <Icon name={a.kind === 'lesson' ? 'checkmark-done' : 'trophy'} size={17} color={a.kind === 'lesson' ? colors.success : colors.warning} />
              </View>
              <View style={styles.flex}>
                <Heading numberOfLines={1} style={styles.activityTitle}>{a.title}</Heading>
                <Caption>{a.detail}</Caption>
              </View>
              <Caption>{relativeTime(a.at)}</Caption>
            </Pressable>
          ))}
        </Card>
      ) : (
        <Card>
          <Body>Henüz tamamlanan bir ders ya da test yok. İlk dersini bitirdiğinde burada görünecek.</Body>
        </Card>
      )}
    </Screen>
  );
}

/** Üst çubuk: işaret + Nuvio yazısı, hatırlatma ayarı ve profil kısayolu */
function HomeHeader() {
  const { colors } = useAppTheme();
  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <BrandMark size={34} />
        <Heading style={styles.word}>Nuvio</Heading>
      </View>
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
  heroBtn: { marginTop: 10, alignSelf: 'flex-start' },
  quickRow: { flexDirection: 'row', gap: 10 },
  quick: { flex: 1, alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: radius.lg, paddingVertical: 14, paddingHorizontal: 6 },
  quickIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  quickDetail: { fontSize: 11, marginTop: -4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cat: { flexBasis: '46%', flexGrow: 1, gap: 10 },
  catTitle: { fontSize: 15 },
  suggestRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  activity: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  activityTitle: { fontSize: 15 },
});
