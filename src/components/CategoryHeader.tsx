import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { categoryStyle, tint } from '@/theme/tokens';
import { Card } from './Card';
import { Icon } from './Icon';
import { ProgressBar } from './ProgressBar';
import { Body, Caption, Title } from './Typography';

/** Kategori / konu sayfası başlığı: kategori ikonu ve rengi, açıklama, ilerleme */
export function CategoryHeader({
  categoryId,
  overline,
  title,
  description,
  done,
  total,
}: {
  categoryId: string;
  overline?: string;
  title: string;
  description: string;
  done: number;
  total: number;
}) {
  const { colors, isDark } = useAppTheme();
  const s = categoryStyle(categoryId, isDark);
  return (
    <Card>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: tint(s.color, isDark ? 0.22 : 0.12) }]}>
          <Icon name={s.icon} size={26} color={s.color} />
        </View>
        <View style={styles.flex}>
          {overline ? <Caption color={s.color} style={styles.bold}>{overline}</Caption> : null}
          <Title style={styles.title}>{title}</Title>
        </View>
      </View>
      <Body>{description}</Body>
      <ProgressBar value={total ? done / total : 0} color={s.color} />
      <Caption color={colors.text2}>{`${done} / ${total} ders tamamlandı`}</Caption>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  icon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24 },
  bold: { fontWeight: '700' },
});
