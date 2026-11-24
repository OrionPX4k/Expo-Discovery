import { useId, useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { useTheme } from '../theme';
import { Text } from './Text';

export interface TextFieldProps {
  /** Toujours visible au-dessus du champ : un placeholder seul disparaît dès qu'on tape. */
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  /** Aide sous le champ (« 12 caractères minimum »). */
  hint?: string;
  /** Erreur sous le champ, en rouge ET en texte, annoncée au lecteur d'écran. */
  error?: string | null;
  secure?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  autoComplete?: TextInputProps['autoComplete'];
  placeholder?: string;
  testID?: string;
}

/** Figma › Connexion › champ E-mail : fond carte, bordure, 56 px, rayon 16, texte 17 px. */
export function TextField({
  label,
  value,
  onChangeText,
  hint,
  error,
  secure = false,
  keyboardType,
  autoComplete,
  placeholder,
  testID,
}: TextFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  const id = useId();
  const hasError = error !== undefined && error !== null && error !== '';
  const borderColor = hasError
    ? theme.color.danger
    : focused
      ? theme.color.focus
      : theme.color.border;

  return (
    <View style={{ gap: 6, alignSelf: 'stretch' }}>
      <Text variant="label" nativeID={`${id}-label`}>
        {label}
      </Text>
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        secureTextEntry={secure}
        keyboardType={keyboardType}
        autoComplete={autoComplete}
        autoCapitalize={keyboardType === 'email-address' || secure ? 'none' : 'sentences'}
        placeholder={placeholder}
        placeholderTextColor={theme.color.textMuted}
        // Le lecteur d'écran lit : libellé, puis l'erreur ou l'aide.
        accessibilityLabel={label}
        accessibilityHint={hasError ? error : hint}
        aria-invalid={hasError}
        style={[
          styles.input,
          theme.typography.input,
          {
            color: theme.color.text,
            backgroundColor: theme.color.card,
            borderColor,
            borderRadius: theme.radius.lg,
            borderWidth: focused || hasError ? 2 : 1,
          },
        ]}
      />
      {hasError ? (
        <Text
          variant="secondary"
          color="danger"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : hint !== undefined ? (
        <Text variant="secondary" color="textMuted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 56, paddingHorizontal: 16, paddingVertical: 12 },
});
