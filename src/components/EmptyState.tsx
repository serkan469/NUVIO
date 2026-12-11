import { StyleSheet, View } from 'react-native';
import { Body, Heading } from './Typography';

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.box}>
      <Heading>{title}</Heading>
      <Body style={styles.center}>{message}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 8, paddingVertical: 32 },
  center: { textAlign: 'center' },
});
