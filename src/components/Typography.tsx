import type { ReactNode } from 'react';
import { Text, type TextStyle } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { font } from '@/theme/tokens';

type Props = { children: ReactNode; style?: TextStyle; color?: string };

export function Title({ children, style }: Props) {
  const { colors } = useAppTheme();
  return <Text style={[font.title, { color: colors.text }, style]}>{children}</Text>;
}

export function Heading({ children, style, color }: Props) {
  const { colors } = useAppTheme();
  return <Text style={[font.heading, { color: color ?? colors.text }, style]}>{children}</Text>;
}

export function Body({ children, style, color }: Props) {
  const { colors } = useAppTheme();
  return <Text style={[font.body, { color: color ?? colors.text2, lineHeight: 21 }, style]}>{children}</Text>;
}

/** Küçük, büyük harfli, monospace etiket */
export function Label({ children, style, color }: Props) {
  const { colors } = useAppTheme();
  return <Text style={[font.label, { color: color ?? colors.text2 }, style]}>{children}</Text>;
}
