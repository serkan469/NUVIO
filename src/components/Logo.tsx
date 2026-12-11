import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';

/**
 * Nuvio yazı markası (wordmark). Logo henüz kesinleşmediği için sembol kullanılmaz;
 * yalnızca adın tipografik hâli gösterilir. Kesin logo, uygulama ikonu ve açılış ekranı
 * marka kararı verildiğinde bu bileşenin yerine geçecek.
 */
export function Wordmark({ size = 24, color }: { size?: number; color?: string }) {
  const { colors } = useAppTheme();
  return (
    <Text accessibilityRole="header" accessibilityLabel="Nuvio" style={[styles.word, { fontSize: size, color: color ?? colors.primary }]}>
      Nuvio
    </Text>
  );
}

/** Yazı markası + slogan */
export function LogoHeader({ slogan = true, size = 26 }: { slogan?: boolean; size?: number }) {
  const { colors } = useAppTheme();
  return (
    <View>
      <Wordmark size={size} />
      {slogan ? <Text style={[styles.slogan, { color: colors.text2 }]}>Keşfet • Öğren • Geliş</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  word: { fontWeight: '800', letterSpacing: -0.8 },
  slogan: { fontSize: 12, fontWeight: '600', marginTop: 0 },
});
