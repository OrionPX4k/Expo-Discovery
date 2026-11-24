import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../theme';
import { Heading, Text } from './Text';

/**
 * Le cadre de chaque écran :
 *  - évite l'encoche et la barre du bas (safe area) ;
 *  - fait défiler le contenu, et le remonte au-dessus du clavier ;
 *  - sur le web en grand écran, limite la largeur et centre.
 * Figma › Tâches : titre Space Grotesk 28, marges de 20 px.
 */
export function Screen({
  title,
  subtitle,
  children,
  scroll = true,
  footer,
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  scroll?: boolean;
  /** Toujours visible en bas (bouton flottant, barre d'action). */
  footer?: ReactNode;
}) {
  const theme = useTheme();
  const content = (
    <View style={[styles.inner, { padding: theme.space.xl, gap: theme.space.md }]}>
      {title !== undefined && (
        <View style={{ gap: theme.space.xs, marginBottom: theme.space.sm }}>
          <Heading>{title}</Heading>
          {subtitle !== undefined && <Text color="textMuted">{subtitle}</Text>}
        </View>
      )}
      {children}
    </View>
  );
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: theme.color.background }]}
    >
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={{ paddingBottom: 96 }}
            keyboardShouldPersistTaps="handled"
          >
            {content}
          </ScrollView>
        ) : (
          content
        )}
        {footer}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Figma › Carte de liste : fond carte, rayon 16, marge intérieure 14. */
export function Card({
  children,
  style,
  raised = false,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  raised?: boolean;
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: raised ? theme.color.cardRaised : theme.color.card,
          borderRadius: theme.radius.lg,
          padding: 14,
          gap: 6,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** Éléments côte à côte, qui passent l'un sous l'autre quand le texte est très agrandi. */
export function Row({ children, gap }: { children: ReactNode; gap?: number }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: theme.largeText ? 'column' : 'row',
        flexWrap: 'wrap',
        alignItems: theme.largeText ? 'stretch' : 'center',
        gap: gap ?? theme.space.md,
      }}
    >
      {children}
    </View>
  );
}

/** Figma › Connexion : ligne — « ou » — ligne. */
export function Divider({ label }: { label?: string }) {
  const theme = useTheme();
  const line = <View style={{ flex: 1, height: 1, backgroundColor: theme.color.border }} />;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.md }}>
      {line}
      {label !== undefined && (
        <Text variant="secondary" color="textMuted">
          {label}
        </Text>
      )}
      {line}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  inner: { width: '100%', maxWidth: 640, alignSelf: 'center' },
});
