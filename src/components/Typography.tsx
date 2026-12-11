import type { ReactNode } from 'react';
import { Text, type TextStyle } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { font } from '@/theme/tokens';

type Props = { children: ReactNode; style?: TextStyle; color?: string; numberOfLines?: number; selectable?: boolean };

export function Title({ children, style, color, numberOfLines }: Props) {
  const { colors } = useAppTheme();
  return (
    <Text accessibilityRole="header" numberOfLines={numberOfLines} style={[font.title, { color: color ?? colors.text }, style]}>
      {children}
    </Text>
  );
}

export function Heading({ children, style, color, numberOfLines }: Props) {
  const { colors } = useAppTheme();
  return (
    <Text numberOfLines={numberOfLines} style={[font.heading, { color: color ?? colors.text }, style]}>
      {children}
    </Text>
  );
}

export function Body({ children, style, color, numberOfLines, selectable }: Props) {
  const { colors } = useAppTheme();
  return (
    <Text numberOfLines={numberOfLines} selectable={selectable} style={[font.body, { color: color ?? colors.text2, lineHeight: 22 }, style]}>
      {children}
    </Text>
  );
}

/** Küçük, büyük harfli, monospace etiket */
export function Label({ children, style, color, numberOfLines }: Props) {
  const { colors } = useAppTheme();
  return (
    <Text numberOfLines={numberOfLines} style={[font.label, { color: color ?? colors.text2 }, style]}>
      {children}
    </Text>
  );
}
