import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Button } from './Button';
import { Body, Heading, Label } from './Typography';

/** Yükleniyor durumu */
export function LoadingState({ label = 'Yükleniyor…' }: { label?: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <ActivityIndicator color={colors.primary} />
      <Label>{label.toLocaleUpperCase('tr')}</Label>
    </View>
  );
}

/** Hata durumu: kullanıcıya anlaşılır mesaj + yeniden dene */
export function ErrorState({ error, onRetry }: { error: Error | null; onRetry?: () => void }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.box}>
      <Heading color={colors.danger}>Bir sorun oluştu</Heading>
      <Body style={styles.center}>{error?.message ?? 'Beklenmeyen bir hata oluştu.'}</Body>
      {onRetry ? <Button title="Tekrar dene" variant="secondary" onPress={onRetry} style={styles.btn} /> : null}
    </View>
  );
}

/** Boş durum: açıklama + isteğe bağlı eylem */
export function EmptyState({ title, message, action, onAction }: { title: string; message: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.box}>
      <Heading style={styles.center}>{title}</Heading>
      <Body style={styles.center}>{message}</Body>
      {action && onAction ? <Button title={action} variant="secondary" onPress={onAction} style={styles.btn} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 10, paddingVertical: 32, paddingHorizontal: 12 },
  center: { textAlign: 'center' },
  btn: { flexGrow: 0, alignSelf: 'center', marginTop: 4 },
});
