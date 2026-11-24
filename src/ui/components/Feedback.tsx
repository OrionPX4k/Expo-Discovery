import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '../theme';
import type { Tone } from '../tokens';
import { Text } from './Text';

/**
 * Figma › États. Un badge porte TOUJOURS un libellé : la couleur seule n'informe jamais
 * (une personne daltonienne ou un lecteur d'écran ne la « voit » pas).
 */
export function StatusBadge({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const theme = useTheme();
  const { fg, bg } = theme.tone[tone];
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: bg,
        borderRadius: 7,
        paddingHorizontal: 9,
        paddingVertical: 4,
      }}
    >
      <Text variant="badge" style={{ color: fg }}>
        {label}
      </Text>
    </View>
  );
}

const BANNER_ICON: Record<Tone, ComponentProps<typeof Ionicons>['name']> = {
  info: 'information-circle',
  success: 'checkmark-circle',
  warning: 'warning',
  danger: 'alert-circle',
  neutral: 'information-circle',
};

/**
 * Un message dans la page : icône + texte (jamais la couleur seule).
 * `danger` et `warning` sont annoncés tout de suite par le lecteur d'écran (`alert`).
 *
 * Le titre et le message forment UN élément accessible (lu d'un trait), mais le bouton
 * d'action reste à part : regrouper tout le bandeau le rendrait inatteignable.
 */
export function Banner({
  tone = 'info',
  title,
  children,
  action,
  testID,
}: {
  tone?: Tone;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  testID?: string;
}) {
  const theme = useTheme();
  const { fg, bg } = theme.tone[tone];
  const urgent = tone === 'danger' || tone === 'warning';
  return (
    <View
      testID={testID}
      style={{
        backgroundColor: bg,
        borderRadius: theme.radius.md,
        padding: theme.space.md,
        gap: theme.space.sm,
      }}
    >
      <View
        accessible
        accessibilityRole={urgent ? 'alert' : 'summary'}
        accessibilityLiveRegion={urgent ? 'assertive' : 'polite'}
        style={{ flexDirection: 'row', gap: theme.space.sm, alignItems: 'flex-start' }}
      >
        <Ionicons name={BANNER_ICON[tone]} size={20} color={fg} accessible={false} />
        <View style={{ flex: 1, gap: 2 }}>
          {title !== undefined && (
            <Text variant="label" style={{ color: fg }}>
              {title}
            </Text>
          )}
          {children !== undefined &&
            (typeof children === 'string' ? (
              <Text variant="secondary" style={{ color: theme.color.textSoft }}>
                {children}
              </Text>
            ) : (
              children
            ))}
        </View>
      </View>
      {action}
    </View>
  );
}

/** L'écran « rien ici pour l'instant », avec l'action qui permet d'en sortir. */
export function EmptyState({
  icon = 'file-tray-outline',
  title,
  message,
  action,
}: {
  icon?: ComponentProps<typeof Ionicons>['name'];
  title: string;
  message?: string;
  action?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: theme.space.md, paddingVertical: theme.space.xxl }}>
      <Ionicons name={icon} size={40} color={theme.color.textMuted} accessible={false} />
      <Text variant="subtitle" align="center">
        {title}
      </Text>
      {message !== undefined && (
        <Text color="textMuted" align="center">
          {message}
        </Text>
      )}
      {action}
    </View>
  );
}
