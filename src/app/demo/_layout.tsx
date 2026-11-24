/**
 * PoC ÉTAPE 4 — Les gardes de navigation.
 *
 * `Stack.Protected` n'autorise ses écrans que si `guard` est vrai. Si la personne est
 * sur un écran qui devient interdit (session expirée…), Expo Router l'emmène sur le
 * premier écran autorisé de la liste. On n'écrit donc AUCUN `router.replace` à la main :
 *
 *   pas de session           → seul « sign-in » est autorisé
 *   mot de passe à changer   → seul « change-password » est autorisé
 *   session active           → les commerces et l'intérieur d'un commerce
 */
import { Stack } from 'expo-router';

import { useSession } from '@/features/session';
import { useTheme } from '@/ui';

export default function DemoLayout() {
  const { session } = useSession();
  const theme = useTheme();
  const signedOut = session === null;
  const mustChange = session?.state === 'password_change_required';
  const active = session?.state === 'active';

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.color.background },
        // Moins d'animations demandé → pas de glissement entre les écrans.
        animation: theme.reduceMotion ? 'none' : 'default',
      }}
    >
      <Stack.Protected guard={active}>
        <Stack.Screen name="index" />
        <Stack.Screen name="b/[businessId]" />
      </Stack.Protected>
      <Stack.Protected guard={mustChange}>
        <Stack.Screen name="change-password" />
      </Stack.Protected>
      <Stack.Protected guard={signedOut}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}
