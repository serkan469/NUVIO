import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Label } from './Typography';

export function StatTile({ label, value, color }: { label: string; value: string; color?: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.tile, { backgroundColor: colors.card, borderColor: colors.border }]} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={[styles.value, { color: color ?? colors.text }]} adjustsFontSizeToFit numberOfLines={1}>
        {value}
      </Text>
      <Label>{label.toLocaleUpperCase('tr')}</Label>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flexBasis: '47%', flexGrow: 1, borderWidth: 1, borderRadius: radius.lg, padding: 16, gap: 4 },
  value: { fontSize: 28, fontWeight: '900' },
});
