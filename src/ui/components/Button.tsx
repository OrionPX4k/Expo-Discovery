import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { useTheme, type Theme } from '../theme';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'tinted' | 'secondary' | 'destructive';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  /** Figma › Boutons : principale, teintée, secondaire, destructive. */
  variant?: ButtonVariant;
  /** `md` = 48 px (Figma › Boutons), `lg` = 56 px (écran de connexion). */
  size?: 'md' | 'lg';
  /** Affiche un indicateur et bloque le bouton pendant une action. */
  loading?: boolean;
  disabled?: boolean;
  icon?: ComponentProps<typeof Ionicons>['name'];
  /** Prend toute la largeur (boutons empilés des écrans mobiles). */
  block?: boolean;
  /** Ce qui va se passer, lu par le lecteur d'écran après le libellé. */
  hint?: string;
  testID?: string;
}

function colors(theme: Theme, variant: ButtonVariant) {
  const c = theme.color;
  switch (variant) {
    case 'primary':
      return { bg: c.primary, fg: c.onPrimary, border: c.primary };
    case 'tinted':
      return { bg: c.primarySoft, fg: c.primaryText, border: 'transparent' };
    case 'secondary':
      return { bg: c.cardRaised, fg: c.text, border: 'transparent' };
    case 'destructive':
      return { bg: 'transparent', fg: c.danger, border: c.danger };
  }
}

/**
 * Le bouton de l'app. L'accessibilité est intégrée :
 *  - rôle « bouton » ;
 *  - état « occupé » pendant le chargement, « désactivé » sinon ;
 *  - 48 px de haut minimum, et la hauteur grandit si le texte grandit (`minHeight`).
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  block = false,
  hint,
  testID,
}: ButtonProps) {
  const theme = useTheme();
  const { bg, fg, border } = colors(theme, variant);
  const inactive = disabled || loading;
  const bold = variant === 'primary' || variant === 'tinted';

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: size === 'lg' ? 56 : 48,
          borderRadius: size === 'lg' ? theme.radius.lg : theme.radius.md,
          paddingHorizontal: theme.space.xl,
          backgroundColor: bg,
          borderColor: border,
          alignSelf: block ? 'stretch' : 'flex-start',
          opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={fg} size="small" />
        ) : icon !== undefined ? (
          <Ionicons name={icon} size={20} color={fg} accessible={false} />
        ) : null}
        <Text
          style={{
            color: fg,
            fontFamily: bold
              ? theme.typography.subtitle.fontFamily
              : theme.typography.label.fontFamily,
            fontSize: size === 'lg' ? 17 : 15,
            lineHeight: 20,
          }}
          align="center"
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderWidth: 1, justifyContent: 'center', paddingVertical: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
