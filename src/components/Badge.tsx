import { StyleSheet, Text, View } from 'react-native';
import { LEVEL_LABEL, type Level } from '@/types/content';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius, tint } from '@/theme/tokens';

/** Küçük etiket: yumuşak renkli zemin (ya da dolgulu) */
export function Badge({ text, color, filled }: { text: string; color?: string; filled?: boolean }) {
  const { colors, isDark } = useAppTheme();
  const c = color ?? colors.text2;
  return (
    <View style={[styles.badge, { backgroundColor: filled ? c : tint(c, isDark ? 0.24 : 0.12) }]}>
      <Text style={[styles.text, { color: filled ? colors.onInk : c }]}>{text}</Text>
    </View>
  );
}

export function LevelBadge({ level }: { level: Level }) {
  const { colors } = useAppTheme();
  const color = level === 'beginner' ? colors.success : level === 'intermediate' ? colors.info : colors.primary;
  return <Badge text={LEVEL_LABEL[level]} color={color} />;
}

const styles = StyleSheet.create({
  badge: { borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 3, alignSelf: 'flex-start' },
  text: { fontSize: 11, fontWeight: '700' },
});
