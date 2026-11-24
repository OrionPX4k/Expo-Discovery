import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { useTheme } from '../theme';
import { Text } from './Text';

/** Carré avec des initiales (Figma › Vos commerces : « FR », « AL »). */
export function Avatar({
  initials,
  color = 'primary',
  size = 64,
}: {
  initials: string;
  color?: 'primary' | 'orange' | 'raised';
  size?: number;
}) {
  const theme = useTheme();
  const bg =
    color === 'primary'
      ? theme.color.primary
      : color === 'orange'
        ? '#FF7A1A'
        : theme.color.cardRaised;
  const fg = color === 'raised' ? theme.color.primaryText : theme.color.onPrimary;
  return (
    <View
      accessible={false}
      style={{
        width: size,
        height: size,
        borderRadius: theme.radius.lg,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text variant="number" style={{ color: fg }}>
        {initials}
      </Text>
    </View>
  );
}

/**
 * Figma › Carte de liste. Toute la carte est cliquable (grande cible), et le lecteur
 * d'écran lit UNE phrase qui résume la ligne au lieu de trois morceaux séparés.
 */
export function ListCard({
  title,
  description,
  leading,
  trailing,
  onPress,
  accessibilityLabel,
  children,
}: {
  title: string;
  description?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Contenu en plus, au-dessus du titre (un badge d'état par exemple). */
  children?: ReactNode;
}) {
  const theme = useTheme();
  const body = (
    <>
      {leading}
      <View style={{ flex: 1, gap: 4 }}>
        {children}
        <Text variant="itemTitle">{title}</Text>
        {description !== undefined && (
          <Text variant="secondary" color="textMuted">
            {description}
          </Text>
        )}
      </View>
      {trailing}
    </>
  );
  const style = {
    flexDirection: theme.largeText ? ('column' as const) : ('row' as const),
    alignItems: theme.largeText ? ('flex-start' as const) : ('center' as const),
    gap: theme.space.lg,
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.lg,
    padding: 14,
    minHeight: theme.minTouch,
  };
  if (onPress === undefined) return <View style={style}>{body}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? [title, description].filter(Boolean).join(', ')}
      onPress={onPress}
      style={({ pressed }) => [style, pressed && { opacity: 0.85 }]}
    >
      {body}
    </Pressable>
  );
}

/**
 * Figma › Tâches : « Mes tâches · 4 | Proposées · 3 | Toutes ».
 * Pour le lecteur d'écran, c'est une liste d'onglets dont un est sélectionné.
 */
export function Segments<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  const theme = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={{
              minHeight: theme.minTouch,
              justifyContent: 'center',
              paddingHorizontal: 14,
              borderRadius: theme.radius.md,
              backgroundColor: selected ? theme.color.primarySoft : theme.color.card,
            }}
          >
            <Text
              variant="secondary"
              style={{
                color: selected ? theme.color.primaryText : theme.color.textSoft,
                fontFamily: selected
                  ? theme.typography.subtitle.fontFamily
                  : theme.typography.tab.fontFamily,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
