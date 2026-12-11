import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Badge } from '@/components/Badge';
import { Card } from '@/components/Card';
import { Icon, type IconName } from '@/components/Icon';
import { useEvidenceColor } from '@/components/learning/evidence';
import { Screen } from '@/components/Screen';
import { ErrorState, LoadingState } from '@/components/States';
import { Body, Caption, Heading, Title } from '@/components/Typography';
import { useDbQuery } from '@/hooks/useDbQuery';
import { routes } from '@/navigation/routes';
import { getMethods, getMethodStats } from '@/services/learning';
import { useAppTheme } from '@/theme/ThemeProvider';
import { EVIDENCE_LABEL } from '@/types/learning';

/** Öğrenme yöntemleri kataloğu: her yöntemin ne olduğu ve kanıt düzeyi */
export default function MethodsScreen() {
  const { colors } = useAppTheme();
  const evidenceColor = useEvidenceColor();
  const q = useDbQuery((db) => getMethodStats(db), []);
  if (q.error) return <Screen><ErrorState error={q.error} onRetry={q.reload} /></Screen>;
  if (!q.data) return <Screen><LoadingState /></Screen>;
  const stats = q.data;
  return (
    <Screen>
      <Title>Nasıl öğreniyoruz?</Title>
      <Body>
        Nuvio her derste tek bir yönteme bağlı kalmaz; konuya göre farklı yöntemleri karıştırır. Her yöntemin yanında, araştırmaların onu ne kadar desteklediğini dürüstçe gösteriyoruz.
      </Body>
      {getMethods().map((m) => {
        const st = stats.get(m.id);
        return (
          <Card key={m.id} onPress={() => router.push(routes.method(m.id))} accessibilityLabel={`${m.title}, ${EVIDENCE_LABEL[m.evidence]}`}>
            <View style={styles.row}>
              <View style={[styles.icon, { backgroundColor: colors.primarySoft }]}>
                <Icon name={m.icon as IconName} size={20} color={colors.primary} />
              </View>
              <View style={styles.flex}>
                <Caption color={colors.primary} style={styles.bold}>{`Yöntem ${m.letter}`}</Caption>
                <Heading>{m.title}</Heading>
              </View>
              <Icon name="chevron-forward" size={18} color={colors.text2} />
            </View>
            <Body numberOfLines={2}>{m.purpose}</Body>
            <View style={styles.badges}>
              <Badge text={EVIDENCE_LABEL[m.evidence]} color={evidenceColor(m.evidence)} />
              {st ? <Badge text={`${st.total} adım yaptın`} color={colors.primary} /> : <Badge text="Henüz denemedin" />}
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
