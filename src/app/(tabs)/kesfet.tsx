import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput } from 'react-native';
import { router } from 'expo-router';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Screen } from '@/components/Screen';
import { Body, Heading, Label, Title } from '@/components/Typography';
import { content } from '@/data';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';

/** Keşfet: arama + kategori → konu listesi (iskelet) */
export default function ExploreScreen() {
  const { colors } = useAppTheme();
  const [categoryId, setCategoryId] = useState(content.categories()[0]?.id);
  const [query, setQuery] = useState('');
  const results = content.search(query);
  return (
    <Screen>
      <Title>Keşfet</Title>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Ders, kelime ya da konu ara"
        placeholderTextColor={colors.text2}
        style={[styles.search, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
      />
      {query ? (
        results.map((l) => (
          <Card key={l.id} onPress={() => router.push(`/icerik/${l.id}`)}>
            <Heading>{l.title}</Heading>
            <Body>{l.summary}</Body>
          </Card>
        ))
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {content.categories().map((c) => (
              <Chip key={c.id} title={c.title} active={c.id === categoryId} onPress={() => setCategoryId(c.id)} />
            ))}
          </ScrollView>
          <Label>KONULAR</Label>
          {content.topics(categoryId).map((t) => (
            <Card key={t.id}>
              <Heading>{t.title}</Heading>
              <Body>{t.description}</Body>
              <Label color={colors.primary}>{`${content.lessons(t.id).length} DERS`}</Label>
            </Card>
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  chips: { gap: 8 },
});
