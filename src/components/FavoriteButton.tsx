import { Pressable, StyleSheet } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Icon } from './Icon';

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
      <Icon name={active ? 'star' : 'star-outline'} size={23} color={active ? colors.gold : colors.text2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({ btn: { padding: 4 } });
