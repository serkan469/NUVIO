import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';

/** Seçim hapı: aktifken mor dolgu, beyaz yazı */
export function Chip({ title, active, onPress, color }: { title: string; active?: boolean; onPress?: () => void; color?: string }) {
  const { colors } = useAppTheme();
  const tint = color ?? colors.primaryFill;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: active ? tint : colors.card, borderColor: active ? tint : colors.border }]}
    >
      <Text style={[styles.text, { color: active ? '#FFFFFF' : colors.text }]}>{active ? `✓ ${title}` : title}</Text>
    </Pressable>
  );
}

/** Yatay kaydırılan seçim grubu */
export function ChipRow<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {options.map((o) => (
        <Chip key={o.value} title={o.label} active={o.value === value} onPress={() => onChange(o.value)} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: radius.pill, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  text: { fontSize: 14, fontWeight: '600' },
  row: { gap: 8, paddingRight: 8 },
});
