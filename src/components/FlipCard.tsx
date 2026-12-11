import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Flashcard } from '@/types/content';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon } from './Icon';
import { Caption } from './Typography';

/**
 * Dokununca dönen kart. Ön yüz: terim (+ telaffuz). Arka yüz: anlam, açıklama, örnek.
 * Yalnızca React Native Animated kullanır (ek paket yok).
 * Her yeni kart için `key={card.id}` ile yeniden oluşturulmalıdır (ön yüzden başlar).
 */
export function FlipCard({ card, onFlip }: { card: Flashcard; onFlip?: (back: boolean) => void }) {
  const { colors } = useAppTheme();
  const [back, setBack] = useState(false);
  const [anim] = useState(() => new Animated.Value(0));
  const [front] = useState(() => anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }));
  const [rear] = useState(() => anim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] }));
  // "Hareketi azalt" açıksa kart animasyonsuz döner
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => alive && setReduceMotion(v))
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  const flip = () => {
    const next = !back;
    setBack(next);
    onFlip?.(next);
    if (reduceMotion) anim.setValue(next ? 1 : 0);
    else Animated.spring(anim, { toValue: next ? 1 : 0, useNativeDriver: true, friction: 8, tension: 60 }).start();
  };

  const face = [styles.face, { backgroundColor: colors.card, borderColor: colors.border }];

  return (
    <Pressable
      onPress={flip}
      accessibilityRole="button"
      accessibilityLabel={back ? `${card.back}. ${card.detail ?? ''}` : `${card.front}. Çevirmek için dokun`}
      accessibilityHint="Kartı çevirir"
      style={styles.wrap}
    >
      <Animated.View style={[face, { transform: [{ perspective: 1000 }, { rotateY: front }] }]} importantForAccessibility="no-hide-descendants">
        <View style={styles.top}>
          <Caption style={styles.bold}>Ön yüz</Caption>
          <View style={styles.hint}>
            <Icon name="sync-outline" size={14} color={colors.text2} />
            <Caption>Çevirmek için dokun</Caption>
          </View>
        </View>
        <View style={styles.center}>
          <Text style={[styles.term, { color: colors.text }]} adjustsFontSizeToFit numberOfLines={3}>
            {card.front}
          </Text>
          {card.phonetic ? <Text style={[styles.phonetic, { color: colors.text2 }]}>{card.phonetic}</Text> : null}
        </View>
      </Animated.View>
      <Animated.View
        style={[face, styles.back, { backgroundColor: colors.primarySoft, borderColor: colors.accentSoft, transform: [{ perspective: 1000 }, { rotateY: rear }] }]}
        importantForAccessibility="no-hide-descendants"
      >
        <Caption color={colors.primary} style={styles.bold}>Arka yüz</Caption>
        <View style={styles.center}>
          <Text style={[styles.meaning, { color: colors.accent }]} adjustsFontSizeToFit numberOfLines={3}>
            {card.back}
          </Text>
          {card.detail ? <Text style={[styles.detail, { color: colors.text }]}>{card.detail}</Text> : null}
          {card.example ? <Text style={[styles.example, { color: colors.text2 }]}>{`“${card.example}”`}</Text> : null}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { minHeight: 340 },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: 24,
    backfaceVisibility: 'hidden',
  },
  back: { borderWidth: 1.5 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bold: { fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', gap: 12 },
  term: { fontSize: 34, fontWeight: '800', textAlign: 'center' },
  phonetic: { fontSize: 17, textAlign: 'center', fontFamily: 'monospace' },
  meaning: { fontSize: 28, fontWeight: '800', textAlign: 'center' },
  detail: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  example: { fontSize: 14, fontStyle: 'italic', lineHeight: 20, textAlign: 'center' },
});
