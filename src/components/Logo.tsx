import { Image, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Label } from './Typography';

/** Açık kitap işareti + LEXICON yazısı (yerel uygulamalardaki başlıkla aynı) */
export function LogoHeader() {
  const { colors } = useAppTheme();
  return (
    <View style={styles.row}>
      <Image source={require('../../assets/logo-mark.png')} style={styles.mark} />
      <View style={styles.texts}>
        <Text style={[styles.word, { color: colors.text }]}>LEXICON</Text>
        <View style={[styles.badge, { backgroundColor: colors.surface2 }]}>
          <Label>LEARN ANYTHING</Label>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mark: { width: 48, height: 48 },
  texts: { gap: 4, alignItems: 'flex-start' },
  word: { fontSize: 26, fontWeight: '900', letterSpacing: 4 },
  badge: { borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 },
});
