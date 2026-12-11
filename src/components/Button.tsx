import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'light';

interface Props {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  busy?: boolean;
  style?: ViewStyle;
  /** Yazının sağında gösterilen ikon */
  icon?: IconName;
  /** Erişilebilirlik için ek açıklama */
  hint?: string;
}

/** Nuvio düğmesi: mor dolgu (birincil), çerçeveli (ikincil), yazı (ghost), tehlike, başarı ve mor zemin üstü (light) */
export function Button({ title, onPress, variant = 'primary', disabled, busy, style, icon, hint }: Props) {
  const { colors } = useAppTheme();
  const palette: Record<Variant, { bg: string; fg: string; border: string }> = {
    primary: { bg: colors.primaryFill, fg: colors.onInk, border: colors.primaryFill },
    secondary: { bg: colors.card, fg: colors.text, border: colors.border },
    ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
    danger: { bg: colors.danger, fg: colors.onInk, border: colors.danger },
    success: { bg: colors.success, fg: colors.onInk, border: colors.success },
    light: { bg: '#FFFFFF', fg: '#4C1D95', border: '#FFFFFF' },
  };
  const p = palette[variant];
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={hint}
      accessibilityState={{ disabled: off, busy }}
      onPress={off ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: p.bg, borderColor: p.border, opacity: off ? 0.45 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      <View style={styles.row}>
        {busy ? <ActivityIndicator color={p.fg} size="small" /> : null}
        <Text style={[styles.text, { color: p.fg }]} numberOfLines={1}>
          {title}
        </Text>
        {icon ? <Icon name={icon} size={17} color={p.fg} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 48, borderRadius: radius.md, borderWidth: 1, paddingHorizontal: 18, justifyContent: 'center', flexGrow: 1 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
});
