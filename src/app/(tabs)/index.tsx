import { router } from 'expo-router';
import { Card } from '@/components/Card';
import { LogoHeader } from '@/components/Logo';
import { Screen } from '@/components/Screen';
import { Body, Heading, Label } from '@/components/Typography';
import { content } from '@/data';
import { useAppTheme } from '@/theme/ThemeProvider';

/** Ana Sayfa: günün öğrenme içeriği (iskelet) */
export default function HomeScreen() {
  const { colors } = useAppTheme();
  const today = content.lessonOfTheDay();
  return (
    <Screen>
      <LogoHeader />
      <Label>GÜNÜN İÇERİĞİ</Label>
      {today ? (
        <Card onPress={() => router.push(`/icerik/${today.id}`)}>
          <Label color={colors.primary}>{content.topic(today.topicId)?.title.toLocaleUpperCase('tr')}</Label>
          <Heading>{today.title}</Heading>
          <Body>{today.summary}</Body>
          <Label color={colors.accent}>{`${today.minutes} DK · ${today.cards.length} KART`}</Label>
        </Card>
      ) : (
        <Body>Henüz içerik yok.</Body>
      )}
    </Screen>
  );
}
