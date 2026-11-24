/**
 * ÉTAPE 1 — Le ThemeProvider.
 *
 * Un contexte React qui choisit le bon jeu de tokens et y ajoute ce que le système dit
 * de la personne : texte agrandi, moins d'animations, contraste renforcé.
 * Les écrans lisent tout ça avec `useTheme()` et n'écrivent jamais une couleur en dur.
 */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Platform,
  useColorScheme,
  useWindowDimensions,
  type ColorSchemeName,
} from 'react-native';

import {
  minTouch,
  radius,
  space,
  themes,
  typography,
  type ThemeName,
  type ThemeTokens,
} from './tokens';

/**
 * Ce que la personne a choisi. `system` suit le téléphone : sombre → maquettes,
 * clair → thème clair proposé, contraste renforcé demandé → thème contraste.
 */
export type ThemePreference = 'system' | ThemeName;

export interface Theme extends ThemeTokens {
  space: typeof space;
  radius: typeof radius;
  typography: typeof typography;
  minTouch: number;
  /** 1 = taille normale ; 2 = texte deux fois plus grand (réglage du téléphone). */
  fontScale: number;
  /** Texte très agrandi : les mises en page « côte à côte » passent en colonne. */
  largeText: boolean;
  /** La personne a demandé moins d'animations : on les coupe. */
  reduceMotion: boolean;
}

interface ThemeContextValue {
  theme: Theme;
  preference: ThemePreference;
  setPreference(next: ThemePreference): void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Les événements utilisés ici (React Native n'exporte pas leur type). */
type SystemFlagEvent =
  'reduceMotionChanged' | 'highTextContrastChanged' | 'darkerSystemColorsChanged';

/** Un réglage d'accessibilité du système, tenu à jour quand il change. */
function useSystemFlag(read: () => Promise<boolean>, event: SystemFlagEvent): boolean {
  const [value, setValue] = useState(false);
  useEffect(() => {
    let alive = true;
    read()
      .then((v) => alive && setValue(v))
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener(event, (v: boolean) => setValue(v));
    return () => {
      alive = false;
      sub.remove();
    };
  }, [read, event]);
  return value;
}

const readHighContrast =
  Platform.OS === 'android'
    ? () => AccessibilityInfo.isHighTextContrastEnabled()
    : Platform.OS === 'ios'
      ? () => AccessibilityInfo.isDarkerSystemColorsEnabled()
      : () => Promise.resolve(false);
const highContrastEvent: SystemFlagEvent =
  Platform.OS === 'android' ? 'highTextContrastChanged' : 'darkerSystemColorsChanged';
const readReduceMotion = () => AccessibilityInfo.isReduceMotionEnabled();

/** Pure : quel thème afficher. Testée dans theme.test.tsx. */
export function resolveThemeName(
  preference: ThemePreference,
  scheme: ColorSchemeName,
  highContrast: boolean,
): ThemeName {
  if (preference !== 'system') return preference;
  if (highContrast) return 'contrast';
  return scheme === 'light' ? 'light' : 'dark';
}

export function ThemeProvider({
  children,
  initialPreference = 'dark',
}: {
  children: ReactNode;
  /** Les maquettes sont sombres : c'est le thème par défaut. */
  initialPreference?: ThemePreference;
}) {
  const [preference, setPreference] = useState<ThemePreference>(initialPreference);
  const scheme = useColorScheme();
  const { fontScale } = useWindowDimensions();
  const highContrast = useSystemFlag(readHighContrast, highContrastEvent);
  const reduceMotion = useSystemFlag(readReduceMotion, 'reduceMotionChanged');

  const value = useMemo<ThemeContextValue>(() => {
    const name = resolveThemeName(preference, scheme, highContrast);
    return {
      preference,
      setPreference,
      theme: {
        ...themes[name],
        space,
        radius,
        typography,
        minTouch,
        fontScale,
        largeText: fontScale >= 1.5,
        reduceMotion,
      },
    };
  }, [preference, scheme, highContrast, fontScale, reduceMotion]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useThemeSettings().theme;
}

export function useThemeSettings(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (value === null) throw new Error('useTheme doit être appelé sous <ThemeProvider>');
  return value;
}
