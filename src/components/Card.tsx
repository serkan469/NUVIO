import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius, softShadow, space } from '@/theme/tokens';

interface Props {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/** Nuvio kart yüzeyi: beyaz zemin, ince lavanta kenar, 20px köşe, yumuşak gölge */
export function Card({ children, onPress, style, accessibilityLabel }: Props) {
  const { colors, isDark } = useAppTheme();
  const base = [styles.card, { backgroundColor: colors.card, borderColor: colors.border }, softShadow(colors.shadow, isDark), style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [...base, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.xl, borderWidth: 1, padding: space.lg, gap: space.sm },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
