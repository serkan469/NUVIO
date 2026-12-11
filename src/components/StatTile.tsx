import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius, softShadow, tint } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { Caption } from './Typography';

/** İstatistik kutusu: ikon, büyük değer, açıklama */
export function StatTile({ label, value, color, icon }: { label: string; value: string; color?: string; icon?: IconName }) {
  const { colors, isDark } = useAppTheme();
  const c = color ?? colors.primary;
  return (
    <View
      style={[styles.tile, { backgroundColor: colors.card, borderColor: colors.border }, softShadow(colors.shadow, isDark)]}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      {icon ? (
        <View style={[styles.icon, { backgroundColor: tint(c, isDark ? 0.22 : 0.12) }]}>
          <Icon name={icon} size={18} color={c} />
        </View>
      ) : null}
      <Text style={[styles.value, { color: colors.text }]} adjustsFontSizeToFit numberOfLines={1}>
        {value}
      </Text>
      <Caption numberOfLines={2}>{label}</Caption>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flexBasis: '46%', flexGrow: 1, borderWidth: 1, borderRadius: radius.xl, padding: 16, gap: 4 },
  icon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  value: { fontSize: 26, fontWeight: '800' },
});
