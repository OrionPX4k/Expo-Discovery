/**
 * La racine de l'app. Chaque « Provider » donne quelque chose à tous les écrans :
 *  - ThemeProvider       → useTheme()           (étape 1)
 *  - i18n (import)       → useTranslation()     (étape 3)
 *  - QueryClientProvider → useQuery()           (étape 6)
 *  - SessionProvider     → useSession()         (étape 5)
 *  - PreferencesProvider → mode simplifié
 */
import '@/i18n';

import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PreferencesProvider } from '@/features/preferences';
import { SessionProvider } from '@/features/session';
import { queryClient } from '@/services/query-client';
import { ThemeProvider, useTheme } from '@/ui';
import { appFonts } from '@/ui/fonts';

function ThemedStack() {
  const theme = useTheme();
  return (
    <>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.color.background },
          headerTintColor: theme.color.text,
          headerTitleStyle: { fontFamily: theme.typography.subtitle.fontFamily },
          contentStyle: { backgroundColor: theme.color.background },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="poc/theme" options={{ title: '1 · Thème' }} />
        <Stack.Screen name="poc/ui-kit" options={{ title: '2 · Kit UI' }} />
        <Stack.Screen name="poc/i18n" options={{ title: '3 · Traductions' }} />
        <Stack.Screen name="poc/data" options={{ title: '6 · Données' }} />
        <Stack.Screen name="poc/errors" options={{ title: 'Erreurs' }} />
        <Stack.Screen name="demo" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  // Les polices se chargent avant le premier affichage, sinon le texte « saute ».
  const [loaded, error] = useFonts(appFonts);
  if (!loaded && error === null) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <SessionProvider>
            <PreferencesProvider>
              <ThemedStack />
            </PreferencesProvider>
          </SessionProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
