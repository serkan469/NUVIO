import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';

interface Props {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  busy?: boolean;
  style?: ViewStyle;
  /** Erişilebilirlik için ek açıklama */
  hint?: string;
}

/** LEXICON düğmesi: dolgulu (birincil), çerçeveli (ikincil), yazı (ghost), tehlike ve başarı */
export function Button({ title, onPress, variant = 'primary', disabled, busy, style, hint }: Props) {
  const { colors } = useAppTheme();
  const palette: Record<Variant, { bg: string; fg: string; border: string }> = {
    primary: { bg: colors.text, fg: colors.onInk, border: colors.text },
    secondary: { bg: colors.card, fg: colors.text, border: colors.border },
    ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
    danger: { bg: colors.danger, fg: '#FFFFFF', border: colors.danger },
    success: { bg: colors.success, fg: '#FFFFFF', border: colors.success },
  };
  const p = palette[variant];
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={hint}
      accessibilityState={{ disabled: off, busy }}
      onPress={off ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: p.bg, borderColor: p.border, opacity: off ? 0.45 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      <View style={styles.row}>
        {busy ? <ActivityIndicator color={p.fg} size="small" /> : null}
        <Text style={[styles.text, { color: p.fg }]} numberOfLines={1}>
          {title}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 50, borderRadius: radius.pill, borderWidth: 1, paddingHorizontal: 20, justifyContent: 'center', flexGrow: 1 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 15, fontWeight: '800', letterSpacing: 0.3 },
});
