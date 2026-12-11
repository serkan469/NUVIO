import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Label } from './Typography';

export function TextField({ label, ...props }: TextInputProps & { label?: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.wrap}>
      {label ? <Label>{label.toLocaleUpperCase('tr')}</Label> : null}
      <TextInput
        placeholderTextColor={colors.text2}
        accessibilityLabel={label ?? props.placeholder}
        {...props}
        style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }, props.multiline && styles.multi, props.style]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  multi: { minHeight: 84, textAlignVertical: 'top' },
});
