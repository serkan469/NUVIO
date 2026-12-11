import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Body, Caption, Heading } from './Typography';

/** Yükleniyor durumu */
export function LoadingState({ label = 'Yükleniyor…' }: { label?: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <ActivityIndicator color={colors.primary} />
      <Caption>{label}</Caption>
    </View>
  );
}

/** Hata durumu: kullanıcıya anlaşılır mesaj + yeniden dene */
export function ErrorState({ error, onRetry }: { error: Error | null; onRetry?: () => void }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.box}>
      <View style={[styles.icon, { backgroundColor: colors.surface2 }]}>
        <Icon name="alert-circle-outline" size={28} color={colors.danger} />
      </View>
      <Heading color={colors.danger}>Bir sorun oluştu</Heading>
      <Body style={styles.center}>{error?.message ?? 'Beklenmeyen bir hata oluştu.'}</Body>
      {onRetry ? <Button title="Tekrar dene" variant="secondary" onPress={onRetry} style={styles.btn} /> : null}
    </View>
  );
}

/** Boş durum: ikon, açıklama ve isteğe bağlı eylem */
export function EmptyState({
  title,
  message,
  action,
  onAction,
  icon = 'file-tray-outline',
}: {
  title: string;
  message: string;
  action?: string;
  onAction?: () => void;
  icon?: IconName;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.box}>
      <View style={[styles.icon, { backgroundColor: colors.primarySoft }]}>
        <Icon name={icon} size={28} color={colors.primary} />
      </View>
      <Heading style={styles.center}>{title}</Heading>
      <Body style={styles.center}>{message}</Body>
      {action && onAction ? <Button title={action} variant="secondary" onPress={onAction} style={styles.btn} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 10, paddingVertical: 32, paddingHorizontal: 12 },
  icon: { width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  center: { textAlign: 'center' },
  btn: { flexGrow: 0, alignSelf: 'center', marginTop: 4 },
});
