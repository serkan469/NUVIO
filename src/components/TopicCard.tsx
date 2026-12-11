import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { routes } from '@/navigation/routes';
import type { TopicSummary } from '@/services/content';
import { useAppTheme } from '@/theme/ThemeProvider';
import { categoryStyle } from '@/theme/tokens';
import { Card } from './Card';
import { Icon } from './Icon';
import { ProgressBar } from './ProgressBar';
import { Body, Caption, Heading } from './Typography';

/** Alt kategori kartı: başlık, açıklama, kategori renginde ilerleme */
export function TopicCard({ topic }: { topic: TopicSummary }) {
  const { colors, isDark } = useAppTheme();
  const { color } = categoryStyle(topic.categoryId, isDark);
  const pct = topic.lessonCount ? topic.completedCount / topic.lessonCount : 0;
  return (
    <Card
      onPress={() => router.push(routes.topic(topic.id))}
      accessibilityLabel={`${topic.title}, ${topic.lessonCount} ders, ${topic.completedCount} tamamlandı`}
    >
      <View style={styles.row}>
        <View style={styles.flex}>
          <Heading>{topic.title}</Heading>
          <Body numberOfLines={2}>{topic.description}</Body>
        </View>
        <Icon name="chevron-forward" size={20} color={colors.text2} />
      </View>
      <ProgressBar value={pct} color={color} height={6} />
      <Caption>{`${topic.completedCount} / ${topic.lessonCount} ders tamamlandı`}</Caption>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1, gap: 2 },
});
