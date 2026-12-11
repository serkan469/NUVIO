import { Pressable, StyleSheet, Text } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';

/** Yıldız düğmesi: favoriye ekle / çıkar */
export function FavoriteButton({ active, onPress, label }: { active: boolean; onPress: () => void; label?: string }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={active ? `${label ?? 'Favori'}: çıkar` : `${label ?? 'Favori'}: ekle`}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      hitSlop={12}
      style={styles.btn}
    >
      <Text style={[styles.star, { color: active ? colors.accent : colors.text2 }]}>{active ? '★' : '☆'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({ btn: { padding: 4 }, star: { fontSize: 24, lineHeight: 28 } });
