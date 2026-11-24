/**
 * PoC ÉTAPE 1 — Thème et tokens.
 * À essayer : changer de thème, passer le téléphone en très grand texte,
 * activer « réduire les animations » ou « contraste élevé » dans les réglages du téléphone.
 */
import { View } from 'react-native';

import { contrastRatio } from '@/ui/contrast';
import { palette, type ColorTokens } from '@/ui/tokens';
import {
  Banner,
  Card,
  Heading,
  Segments,
  Screen,
  StatusBadge,
  Text,
  useTheme,
  useThemeSettings,
  type ThemePreference,
} from '@/ui';

const ROLES: { key: keyof ColorTokens; label: string }[] = [
  { key: 'background', label: 'Fond application' },
  { key: 'card', label: 'Carte' },
  { key: 'cardRaised', label: 'Carte haute' },
  { key: 'border', label: 'Bordure' },
  { key: 'text', label: 'Texte' },
  { key: 'textSoft', label: 'Texte doux' },
  { key: 'textMuted', label: 'Texte secondaire' },
  { key: 'primary', label: 'Principal' },
  { key: 'primaryText', label: 'Texte sur teinté' },
  { key: 'danger', label: 'Danger' },
];

export default function ThemePoc() {
  const theme = useTheme();
  const { preference, setPreference } = useThemeSettings();

  return (
    <Screen>
      <Text color="textSoft">
        Les écrans n’utilisent jamais une couleur en dur : ils lisent `theme.color.xxx`. Changer de
        thème change donc tout l’écran d’un coup.
      </Text>
      <Segments<ThemePreference>
        options={[
          { value: 'system', label: 'Système' },
          { value: 'dark', label: 'Sombre (Figma)' },
          { value: 'light', label: 'Clair' },
          { value: 'contrast', label: 'Contraste' },
        ]}
        value={preference}
        onChange={setPreference}
      />
      {theme.name !== 'dark' && (
        <Banner tone="warning" title="Proposition">
          Ce thème n’existe pas dans le Figma : il montre le mécanisme, ses couleurs sont à valider.
        </Banner>
      )}

      <Heading level={2} variant="subtitle">
        Rôles des couleurs
      </Heading>
      <Text variant="secondary" color="textMuted">
        Le chiffre est le contraste avec le fond de l’application. WCAG AA demande 4,5 pour du
        texte.
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.md }}>
        {ROLES.map(({ key, label }) => {
          const ratio = contrastRatio(theme.color[key], theme.color.background);
          return (
            <View key={key} style={{ width: 140, gap: 4 }}>
              <View
                style={{
                  height: 56,
                  borderRadius: theme.radius.md,
                  backgroundColor: theme.color[key],
                  borderWidth: 1,
                  borderColor: theme.color.border,
                }}
              />
              <Text variant="label">{label}</Text>
              <Text variant="secondary" color="textMuted">
                {theme.color[key]} · {ratio.toFixed(1)}:1
              </Text>
            </View>
          );
        })}
      </View>

      <Heading level={2} variant="subtitle">
        États (toujours un libellé)
      </Heading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.sm }}>
        <StatusBadge tone="warning" label="En cours" />
        <StatusBadge tone="info" label="Attribuée" />
        <StatusBadge tone="success" label="Terminée" />
        <StatusBadge tone="danger" label="Impayée" />
        <StatusBadge tone="neutral" label="Expirée" />
      </View>

      <Heading level={2} variant="subtitle">
        Typographie
      </Heading>
      <Card>
        {(Object.keys(theme.typography) as (keyof typeof theme.typography)[]).map((variant) => (
          <Text key={variant} variant={variant}>
            {variant} · {theme.typography[variant].fontSize} px
          </Text>
        ))}
      </Card>

      <Heading level={2} variant="subtitle">
        Espacements
      </Heading>
      <Card>
        {Object.entries(theme.space).map(([name, size]) => (
          <View key={name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: size, height: 16, backgroundColor: theme.color.primary }} />
            <Text variant="secondary">
              {name} = {size} px
            </Text>
          </View>
        ))}
      </Card>

      <Heading level={2} variant="subtitle">
        Ce que dit le téléphone
      </Heading>
      <Card>
        <Text>Facteur de texte : × {theme.fontScale.toFixed(2)}</Text>
        <Text>Texte très agrandi (≥ 1,5) : {theme.largeText ? 'oui' : 'non'}</Text>
        <Text>Moins d’animations : {theme.reduceMotion ? 'oui' : 'non'}</Text>
        <Text>Thème affiché : {theme.name}</Text>
      </Card>

      <Text variant="secondary" color="textMuted">
        Palette brute du Figma : {Object.keys(palette).length} couleurs, jamais utilisées
        directement par les écrans.
      </Text>
    </Screen>
  );
}
