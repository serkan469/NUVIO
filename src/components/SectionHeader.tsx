import { Pressable, StyleSheet, View } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Icon } from './Icon';
import { Caption, Section } from './Typography';

/** Bölüm başlığı + isteğe bağlı "Tümünü gör ›" bağlantısı */
export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.row}>
      <Section>{title}</Section>
      {action && onAction ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${title}: ${action}`} onPress={onAction} hitSlop={12} style={styles.action}>
          <Caption color={colors.primary} style={styles.actionText}>{action}</Caption>
          <Icon name="chevron-forward" size={15} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  actionText: { fontWeight: '700' },
});
