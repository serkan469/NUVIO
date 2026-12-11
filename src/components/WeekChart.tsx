import { StyleSheet, Text, View } from 'react-native';
import type { DayActivity } from '@/services/progress';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Caption } from './Typography';

/** Son 7 günün etkinlik çubukları (bugün vurgulu) */
export function WeekChart({ days }: { days: DayActivity[] }) {
  const { colors } = useAppTheme();
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <View style={styles.row} accessible accessibilityLabel={days.map((d) => `${d.label} ${d.count}`).join(', ')}>
      {days.map((d, i) => {
        const today = i === days.length - 1;
        return (
          <View key={d.day} style={styles.col}>
            <Text style={[styles.count, { color: colors.text2 }]}>{d.count || ''}</Text>
            <View style={[styles.track, { backgroundColor: colors.surface2 }]}>
              <View style={{ height: `${(d.count / max) * 100}%`, backgroundColor: today ? colors.primary : colors.accentSoft, borderRadius: 8 }} />
            </View>
            <Caption color={today ? colors.primary : undefined} style={{ fontWeight: today ? '700' : '500' }}>{d.label}</Caption>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  col: { flex: 1, alignItems: 'center', gap: 6 },
  count: { fontSize: 11, fontWeight: '700', minHeight: 14 },
  track: { width: '100%', height: 90, borderRadius: 8, justifyContent: 'flex-end', overflow: 'hidden' },
});
