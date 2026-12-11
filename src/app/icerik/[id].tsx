import { useLocalSearchParams } from 'expo-router';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Body, Heading, Label, Title } from '@/components/Typography';
import { content } from '@/data';
import { useAppTheme } from '@/theme/ThemeProvider';

/** İçerik detay: dersin kartları (iskelet) */
export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const lesson = id ? content.lesson(id) : undefined;
  if (!lesson) {
    return (
      <Screen>
        <EmptyState title="Bulunamadı" message="Bu içerik mevcut değil." />
      </Screen>
    );
  }
  return (
    <Screen>
      <Title>{lesson.title}</Title>
      <Body>{lesson.summary}</Body>
      {lesson.cards.map((c) =>
        c.kind === 'word' ? (
          <Card key={c.id}>
            <Heading>{c.term}</Heading>
            {c.phonetic ? <Label>{c.phonetic}</Label> : null}
            <Heading color={colors.accent}>{c.meaning}</Heading>
            {c.example ? <Body>{`“${c.example}”`}</Body> : null}
          </Card>
        ) : (
          <Card key={c.id}>
            <Label color={colors.primary}>BİLGİ KARTI</Label>
            <Heading>{c.title}</Heading>
            <Body>{c.body}</Body>
          </Card>
        ),
      )}
    </Screen>
  );
}
