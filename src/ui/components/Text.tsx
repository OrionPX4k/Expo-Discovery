import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useTheme } from '../theme';
import type { ColorTokens, TypographyVariant } from '../tokens';

type TextColor = keyof Pick<
  ColorTokens,
  'text' | 'textSoft' | 'textMuted' | 'primary' | 'primaryText' | 'onPrimary' | 'danger'
>;

export interface TextProps extends RNTextProps {
  /** Style typographique du Figma (`body` par défaut). */
  variant?: TypographyVariant;
  color?: TextColor;
  align?: 'left' | 'center' | 'right';
}

/**
 * Le seul composant texte de l'app : il applique la police et la couleur du thème.
 * `maxFontSizeMultiplier` n'est PAS bloqué : le texte suit le réglage du téléphone.
 */
export function Text({ variant = 'body', color = 'text', align, style, ...rest }: TextProps) {
  const theme = useTheme();
  return (
    <RNText
      {...rest}
      style={[theme.typography[variant], { color: theme.color[color], textAlign: align }, style]}
    />
  );
}

/**
 * Un titre. `accessibilityRole="header"` permet à VoiceOver/TalkBack de sauter de titre
 * en titre, et devient un vrai <h1>/<h2> sur le web.
 */
export function Heading({
  variant = 'title',
  level = 1,
  ...rest
}: TextProps & { level?: 1 | 2 | 3 }) {
  return <Text {...rest} variant={variant} accessibilityRole="header" aria-level={level} />;
}
