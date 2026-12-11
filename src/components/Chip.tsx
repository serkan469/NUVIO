import { Pressable, StyleSheet, Text } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';

/** Kategori hapı: aktifken mavi dolgu */
export function Chip({ title, active, onPress }: { title: string; active?: boolean; onPress?: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: active ? colors.primary : colors.card, borderColor: active ? colors.primary : colors.border },
      ]}
    >
      <Text style={[styles.text, { color: active ? '#FFFFFF' : colors.text }]}>{active ? `✓ ${title}` : title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: radius.pill, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  text: { fontSize: 14, fontWeight: '600' },
});
