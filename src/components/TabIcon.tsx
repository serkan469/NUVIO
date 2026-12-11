import { StyleSheet, View } from 'react-native';

/**
 * Ek paket kullanmadan çizilen sade sekme ikonları (geometrik, logodaki çizgiyle uyumlu).
 */
export type TabIconName = 'home' | 'explore' | 'cards' | 'progress' | 'profile';

export function TabIcon({ name, color }: { name: TabIconName; color: string }) {
  switch (name) {
    case 'home':
      return (
        <View style={styles.box}>
          <View style={[styles.roof, { borderBottomColor: color }]} />
          <View style={[styles.house, { backgroundColor: color }]} />
        </View>
      );
    case 'explore':
      return (
        <View style={styles.box}>
          <View style={[styles.ring, { borderColor: color }]} />
          <View style={[styles.handle, { backgroundColor: color }]} />
        </View>
      );
    case 'cards':
      return (
        <View style={styles.box}>
          <View style={[styles.cardBack, { borderColor: color }]} />
          <View style={[styles.cardFront, { backgroundColor: color }]} />
        </View>
      );
    case 'progress':
      return (
        <View style={[styles.box, styles.bars]}>
          {[8, 14, 20].map((h) => (
            <View key={h} style={[styles.bar, { height: h, backgroundColor: color }]} />
          ))}
        </View>
      );
    case 'profile':
      return (
        <View style={[styles.box, styles.center]}>
          <View style={[styles.head, { backgroundColor: color }]} />
          <View style={[styles.body, { backgroundColor: color }]} />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  box: { width: 24, height: 24, alignItems: 'center', justifyContent: 'flex-end' },
  center: { justifyContent: 'center', gap: 2 },
  roof: { width: 0, height: 0, borderLeftWidth: 11, borderRightWidth: 11, borderBottomWidth: 9, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
  house: { width: 16, height: 11, borderBottomLeftRadius: 2, borderBottomRightRadius: 2 },
  ring: { position: 'absolute', top: 2, left: 2, width: 15, height: 15, borderRadius: 8, borderWidth: 2.5 },
  handle: { position: 'absolute', right: 2, bottom: 2, width: 3, height: 8, borderRadius: 2, transform: [{ rotate: '-45deg' }] },
  cardBack: { position: 'absolute', top: 2, left: 6, width: 15, height: 18, borderRadius: 3, borderWidth: 2 },
  cardFront: { position: 'absolute', top: 5, left: 2, width: 15, height: 18, borderRadius: 3 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { width: 5, borderRadius: 1.5 },
  head: { width: 9, height: 9, borderRadius: 5 },
  body: { width: 18, height: 8, borderTopLeftRadius: 9, borderTopRightRadius: 9 },
});
