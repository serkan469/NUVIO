import { StyleSheet, View } from 'react-native';
import { Chip } from '@/components/Chip';
import { Screen } from '@/components/Screen';
import { Body, Label, Title } from '@/components/Typography';
import { useAppTheme } from '@/theme/ThemeProvider';
import type { ThemePreference } from '@/types/progress';

const OPTIONS: { value: ThemePreference; title: string }[] = [
  { value: 'system', title: 'Sistem' },
  { value: 'light', title: 'Açık' },
  { value: 'dark', title: 'Koyu' },
];

/** Profil: tema seçimi (açık/koyu/sistem, SQLite'ta saklanır) */
export default function ProfileScreen() {
  const { preference, setPreference } = useAppTheme();
  return (
    <Screen>
      <Title>Profil</Title>
      <Label>GÖRÜNÜM</Label>
      <View style={styles.row}>
        {OPTIONS.map((o) => (
          <Chip key={o.value} title={o.title} active={preference === o.value} onPress={() => setPreference(o.value)} />
        ))}
      </View>
      <Body>LEXICON · Expo iskeleti (1. aşama)</Body>
    </Screen>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 8 } });
