import { StyleSheet, Text, View } from 'react-native';
import { LEVEL_LABEL, type Level } from '@/types/content';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';

export function Badge({ text, color, filled }: { text: string; color?: string; filled?: boolean }) {
  const { colors } = useAppTheme();
  const c = color ?? colors.text2;
  return (
    <View style={[styles.badge, { borderColor: c, backgroundColor: filled ? c : 'transparent' }]}>
      <Text style={[styles.text, { color: filled ? colors.onInk : c }]}>{text.toLocaleUpperCase('tr')}</Text>
    </View>
  );
}

export function LevelBadge({ level }: { level: Level }) {
  const { colors } = useAppTheme();
  const color = level === 'beginner' ? colors.success : level === 'intermediate' ? colors.info : colors.primary;
  return <Badge text={LEVEL_LABEL[level]} color={color} />;
}

const styles = StyleSheet.create({
  badge: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  text: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
});
