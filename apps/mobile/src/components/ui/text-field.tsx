import { useId } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { FontSize, LineHeight, Radius, Spacing, type ThemePalette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const INPUT_HEIGHT = 48;

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  /** Validation message shown under the input; also marks the field invalid. */
  error?: string;
};

/** Labeled single-line text input with an inline validation message. */
export function TextField({ label, error, ...inputProps }: TextFieldProps) {
  const colors = useTheme();
  const styles = createStyles(colors);
  const errorId = useId();

  return (
    <View style={styles.field}>
      <ThemedText style={styles.label}>{label}</ThemedText>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        accessibilityHint={error}
        aria-invalid={error !== undefined}
        aria-describedby={error ? errorId : undefined}
        placeholderTextColor={colors.textSecondary}
        style={[styles.input, error !== undefined && styles.inputInvalid]}
      />
      {error ? (
        <ThemedText nativeID={errorId} style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    field: {
      gap: Spacing.one + Spacing.half,
    },
    label: {
      fontSize: FontSize.label,
      lineHeight: LineHeight.small,
      fontWeight: 'bold',
    },
    input: {
      height: INPUT_HEIGHT,
      paddingHorizontal: Spacing.three,
      borderRadius: Radius.control,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.backgroundElement,
      color: colors.text,
      fontSize: FontSize.body,
    },
    inputInvalid: {
      borderColor: colors.danger,
    },
    error: {
      color: colors.danger,
      fontSize: FontSize.small,
      lineHeight: LineHeight.small,
      fontWeight: 'normal',
    },
  });
}
