import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { useAppTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { Caption } from './Typography';

/** Metin alanı: isteğe bağlı başlık ve sol ikon; odaklanınca mor kenar */
export function TextField({ label, icon, ...props }: TextInputProps & { label?: string; icon?: IconName }) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrap}>
      {label ? <Caption color={colors.text} style={styles.label}>{label}</Caption> : null}
      <View
        style={[
          styles.box,
          { backgroundColor: colors.card, borderColor: focused ? colors.primary : colors.border },
          props.multiline && styles.multi,
        ]}
      >
        {icon ? <Icon name={icon} size={19} color={focused ? colors.primary : colors.text2} /> : null}
        <TextInput
          placeholderTextColor={colors.text2}
          accessibilityLabel={label ?? props.placeholder}
          {...props}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={[styles.input, { color: colors.text }, props.multiline && styles.multiInput, props.style]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontWeight: '700' },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: 14 },
  input: { flex: 1, paddingVertical: 12, fontSize: 16 },
  multi: { alignItems: 'flex-start' },
  multiInput: { minHeight: 84, textAlignVertical: 'top' },
});
