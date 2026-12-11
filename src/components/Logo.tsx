import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { light } from '@/theme/tokens';
import { Icon } from './Icon';

/**
 * Nuvio işareti: mor yuvarlatılmış kare, beyaz açık kitap ve sıcak sarı parıltı.
 * Geçici sürüm: son aşamada vektör (SVG) logo, uygulama ikonu ve açılış ekranıyla değiştirilecek.
 */
export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <View
      accessible
      accessibilityLabel="Nuvio"
      style={[styles.mark, { width: size, height: size, borderRadius: size * 0.28, backgroundColor: light.primary }]}
    >
      <Icon name="book" size={size * 0.56} color="#FFFFFF" />
      <View style={[styles.spark, { top: size * 0.08, right: size * 0.1 }]}>
        <Icon name="sparkles" size={size * 0.32} color={light.gold} />
      </View>
    </View>
  );
}

/** İşaret + "Nuvio" yazısı; slogan isteğe bağlı */
export function LogoHeader({ slogan = true, size = 40 }: { slogan?: boolean; size?: number }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.row}>
      <BrandMark size={size} />
      <View>
        <Text style={[styles.word, { color: colors.text, fontSize: size * 0.62 }]}>Nuvio</Text>
        {slogan ? <Text style={[styles.slogan, { color: colors.text2 }]}>Keşfet • Öğren • Geliş</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { alignItems: 'center', justifyContent: 'center' },
  spark: { position: 'absolute' },
  word: { fontWeight: '800', letterSpacing: -0.5 },
  slogan: { fontSize: 12, fontWeight: '600', marginTop: -1 },
});
