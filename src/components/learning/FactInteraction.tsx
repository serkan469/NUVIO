import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Caption } from '@/components/Typography';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import type { FactInteraction } from '@/types/learning';

/** Keşif kartının küçük etkileşimi: doğru/yanlış, tahmin et ya da karşılaştırma çubukları */
export function FactInteractionView({ interaction, onAnswer }: { interaction: FactInteraction; onAnswer?: (correct: boolean) => void }) {
  const { colors } = useAppTheme();
  const [picked, setPicked] = useState<number | null>(null);

  if (interaction.type === 'bars') {
    const max = Math.max(...interaction.items.map(([, v]) => v));
    return (
      <View style={styles.gap} accessible accessibilityLabel={interaction.items.map(([l, v]) => `${l}: ${v.toLocaleString('tr-TR')} ${interaction.unit}`).join(', ')}>
        {interaction.items.map(([label, value], i) => (
          <View key={label} style={styles.barRow}>
            <Caption color={colors.text}>{label}</Caption>
            <View style={styles.barLine}>
              <View style={[styles.bar, { width: `${Math.max(6, (value / max) * 100)}%`, backgroundColor: i === 0 ? colors.primaryFill : colors.secondary }]} />
            </View>
            <Caption style={styles.bold}>{`${value.toLocaleString('tr-TR')} ${interaction.unit}`}</Caption>
          </View>
        ))}
      </View>
    );
  }

  const options = interaction.type === 'truefalse' ? ['Doğru', 'Yanlış'] : interaction.options;
  const answer = interaction.type === 'truefalse' ? (interaction.answer ? 0 : 1) : interaction.answerIndex;
  const prompt = interaction.type === 'truefalse' ? interaction.statement : interaction.question;
  return (
    <View style={[styles.box, { backgroundColor: colors.primarySoft }]}>
      <Caption color={colors.primary} style={styles.bold}>{interaction.type === 'truefalse' ? 'Sence doğru mu?' : 'Önce tahmin et'}</Caption>
      <Text style={[styles.prompt, { color: colors.text }]}>{prompt}</Text>
      <View style={styles.row}>
        {options.map((o, i) => {
          const state = picked === null ? 'idle' : i === answer ? 'right' : i === picked ? 'wrong' : 'dim';
          const border = state === 'right' ? colors.success : state === 'wrong' ? colors.danger : colors.border;
          return (
            <Pressable
              key={o}
              accessibilityRole="button"
              accessibilityState={{ disabled: picked !== null }}
              onPress={
                picked === null
                  ? () => {
                      setPicked(i);
                      onAnswer?.(i === answer);
                    }
                  : undefined
              }
              style={[styles.opt, { borderColor: border, backgroundColor: colors.card, opacity: state === 'dim' ? 0.55 : 1 }]}
            >
              <Text style={[styles.optText, { color: colors.text }]}>{o}</Text>
            </Pressable>
          );
        })}
      </View>
      {picked !== null ? (
        <Caption color={picked === answer ? colors.success : colors.danger} style={styles.bold}>
          {picked === answer ? 'Doğru!' : `Doğrusu: ${options[answer]}`}
          {interaction.type === 'truefalse' ? ` — ${interaction.explain}` : ''}
        </Caption>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: 10 },
  bold: { fontWeight: '700' },
  barRow: { gap: 4 },
  barLine: { height: 14, borderRadius: 7, overflow: 'hidden' },
  bar: { height: 14, borderRadius: 7 },
  box: { borderRadius: radius.md, padding: 12, gap: 8 },
  prompt: { fontSize: 15, fontWeight: '600', lineHeight: 21 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opt: { borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 10, flexGrow: 1 },
  optText: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
});
