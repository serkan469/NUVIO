import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Flashcard } from '@/types/content';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Label } from './Typography';

/**
 * Dokununca dönen kart. Ön yüz: terim (+ telaffuz). Arka yüz: anlam, açıklama, örnek.
 * Yalnızca React Native Animated kullanır (ek paket yok).
 */
export function FlipCard({ card, onFlip }: { card: Flashcard; onFlip?: (back: boolean) => void }) {
  const { colors } = useAppTheme();
  const [back, setBack] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  // Yeni kart gelince ön yüze dön
  useEffect(() => {
    anim.setValue(0);
    setBack(false);
  }, [card.id, anim]);

  const flip = () => {
    const next = !back;
    setBack(next);
    onFlip?.(next);
    Animated.spring(anim, { toValue: next ? 1 : 0, useNativeDriver: true, friction: 8, tension: 60 }).start();
  };

  const front = anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const rear = anim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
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
        <Label>ÖN YÜZ · ÇEVİRMEK İÇİN DOKUN</Label>
        <View style={styles.center}>
          <Text style={[styles.term, { color: colors.text }]} adjustsFontSizeToFit numberOfLines={3}>
            {card.front}
          </Text>
          {card.phonetic ? <Text style={[styles.phonetic, { color: colors.text2 }]}>{card.phonetic}</Text> : null}
        </View>
      </Animated.View>
      <Animated.View
        style={[face, styles.back, { borderColor: colors.primary, transform: [{ perspective: 1000 }, { rotateY: rear }] }]}
        importantForAccessibility="no-hide-descendants"
      >
        <Label color={colors.primary}>ARKA YÜZ</Label>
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
  back: { borderWidth: 2 },
  center: { flex: 1, justifyContent: 'center', gap: 12 },
  term: { fontSize: 34, fontWeight: '900', textAlign: 'center' },
  phonetic: { fontSize: 17, textAlign: 'center', fontFamily: 'monospace' },
  meaning: { fontSize: 28, fontWeight: '900', textAlign: 'center' },
  detail: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
  example: { fontSize: 14, fontStyle: 'italic', lineHeight: 20, textAlign: 'center' },
});
