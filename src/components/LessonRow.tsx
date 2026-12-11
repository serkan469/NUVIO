import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { routes } from '@/navigation/routes';
import type { LessonSummary } from '@/services/content';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Badge, LevelBadge } from './Badge';
import { Card } from './Card';
import { Icon, type IconName } from './Icon';
import { Body, Caption, Heading } from './Typography';

function Meta({ icon, text }: { icon: IconName; text: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.meta}>
      <Icon name={icon} size={14} color={colors.text2} />
      <Caption>{text}</Caption>
    </View>
  );
}

/** Ders listesi satırı: seviye ve durum, başlık, özet, süre / kart / soru */
export function LessonRow({ lesson, caption }: { lesson: LessonSummary; caption?: string }) {
  const { colors } = useAppTheme();
  return (
    <Card onPress={() => router.push(routes.lesson(lesson.id))} accessibilityLabel={`${lesson.title}, ${lesson.minutes} dakika`}>
      <View style={styles.top}>
        <LevelBadge level={lesson.level} />
        {lesson.status === 'completed' ? <Badge text="Tamamlandı" color={colors.success} filled /> : null}
        {lesson.status === 'started' ? <Badge text="Devam ediyor" color={colors.secondary} /> : null}
      </View>
      <Heading>{lesson.title}</Heading>
      <Body numberOfLines={2}>{lesson.summary}</Body>
      {caption ? (
        <Caption>{caption}</Caption>
      ) : (
        <View style={styles.metaRow}>
          <Meta icon="time-outline" text={`${lesson.minutes} dk`} />
          <Meta icon="albums-outline" text={`${lesson.cardCount} kart`} />
          <Meta icon="help-circle-outline" text={`${lesson.questionCount} soru`} />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  metaRow: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
