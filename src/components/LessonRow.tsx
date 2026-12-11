import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { routes } from '@/navigation/routes';
import type { LessonSummary } from '@/services/content';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Badge, LevelBadge } from './Badge';
import { Card } from './Card';
import { Body, Heading, Label } from './Typography';

/** Ders listesi satırı: başlık, özet, seviye, süre ve durum */
export function LessonRow({ lesson, caption }: { lesson: LessonSummary; caption?: string }) {
  const { colors } = useAppTheme();
  return (
    <Card onPress={() => router.push(routes.lesson(lesson.id))} accessibilityLabel={`${lesson.title}, ${lesson.minutes} dakika`}>
      <View style={styles.top}>
        <LevelBadge level={lesson.level} />
        {lesson.status === 'completed' ? <Badge text="Tamamlandı" color={colors.success} filled /> : null}
        {lesson.status === 'started' ? <Badge text="Devam ediyor" color={colors.accent} /> : null}
      </View>
      <Heading>{lesson.title}</Heading>
      <Body numberOfLines={2}>{lesson.summary}</Body>
      <Label>{caption ?? `${lesson.minutes} DK · ${lesson.cardCount} KART · ${lesson.questionCount} SORU`}</Label>
    </Card>
  );
}

const styles = StyleSheet.create({ top: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' } });
