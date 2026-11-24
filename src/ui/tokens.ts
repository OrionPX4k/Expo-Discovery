/**
 * ÉTAPE 1 — Les tokens de design.
 *
 * Deux niveaux :
 *  1. `palette` : les couleurs brutes, recopiées de la page « Système » du Figma
 *     (HermesCRM-Maquettes). On ne les utilise JAMAIS directement dans un écran.
 *  2. `themes` : à quoi sert chaque couleur (fond, texte, bouton principal…), par thème.
 *     Les écrans n'utilisent que ce niveau, via `useTheme()`.
 *
 * Changer une couleur = changer une ligne ici, et toute l'app suit.
 */

// ---------------------------------------------------------------------------
// 1. Palette brute (Figma › Système › Couleurs)
// ---------------------------------------------------------------------------
export const palette = {
  ink950: '#0B0B0C', // Fond application
  ink900: '#131315', // Fond contenu
  ink850: '#1C1C1F', // Carte
  ink800: '#27272B', // Carte haute
  ink700: '#2E2E33', // Bordure
  paper50: '#F5F3EE', // Texte
  paper200: '#D6D4CE', // Texte doux
  paper400: '#A8A6A0', // Texte secondaire
  yellow500: '#FFB020', // Jaune principal
  yellow400: '#FFC247', // Jaune clair
  orange500: '#FF7A1A', // Orange
  yellowInk: '#141008', // Encre sur jaune
  // Couleurs des états (Figma › Système › États)
  blue300: '#9CC8FF',
  green300: '#7BE0A3',
  red300: '#FF9A8F',
} as const;

// ---------------------------------------------------------------------------
// 2. Rôles des couleurs
// ---------------------------------------------------------------------------
export interface ColorTokens {
  /** Fond de l'app, derrière tout. */
  background: string;
  /** Fond d'une zone de contenu (panneau, barre). */
  surface: string;
  /** Fond d'une carte. */
  card: string;
  /** Carte au-dessus d'une carte, bouton secondaire, avatar. */
  cardRaised: string;
  border: string;
  text: string;
  textSoft: string;
  textMuted: string;
  /** Bouton principal, badge de compteur. */
  primary: string;
  /** Texte posé sur `primary`. */
  onPrimary: string;
  /** Fond teinté (bouton « teinté », onglet actif, filtre actif). */
  primarySoft: string;
  /** Texte posé sur `primarySoft`. */
  primaryText: string;
  danger: string;
  /** Contour visible du focus clavier (web). */
  focus: string;
}

/** Les états (badges) : la couleur accompagne TOUJOURS un libellé. */
export type Tone = 'warning' | 'info' | 'success' | 'danger' | 'neutral';
export type ToneTokens = Record<Tone, { fg: string; bg: string }>;

export type ThemeName = 'dark' | 'light' | 'contrast';

export interface ThemeTokens {
  name: ThemeName;
  /** Pour la barre d'état du téléphone (heure, batterie) : texte clair ou foncé. */
  dark: boolean;
  color: ColorTokens;
  tone: ToneTokens;
}

/** Le thème des maquettes. C'est le seul qui existe dans Figma. */
const dark: ThemeTokens = {
  name: 'dark',
  dark: true,
  color: {
    background: palette.ink950,
    surface: palette.ink900,
    card: palette.ink850,
    cardRaised: palette.ink800,
    border: palette.ink700,
    text: palette.paper50,
    textSoft: palette.paper200,
    textMuted: palette.paper400,
    primary: palette.yellow500,
    onPrimary: palette.yellowInk,
    primarySoft: 'rgba(255,176,32,0.16)',
    primaryText: palette.yellow400,
    danger: palette.red300,
    focus: palette.yellow400,
  },
  tone: {
    warning: { fg: palette.yellow400, bg: 'rgba(255,176,32,0.16)' },
    info: { fg: palette.blue300, bg: 'rgba(125,183,255,0.14)' },
    success: { fg: palette.green300, bg: 'rgba(123,224,163,0.14)' },
    danger: { fg: palette.red300, bg: 'rgba(255,154,143,0.14)' },
    neutral: { fg: palette.paper200, bg: palette.ink800 },
  },
};

/**
 * PROPOSITION, absente du Figma : un thème clair dérivé. Il montre le mécanisme ;
 * les valeurs sont à faire valider par la personne qui fait le design.
 * Le jaune ne passe pas en texte sur fond clair : `primaryText` devient un brun.
 */
const light: ThemeTokens = {
  name: 'light',
  dark: false,
  color: {
    background: '#F7F6F2',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    cardRaised: '#EFEDE7',
    border: '#DEDBD3',
    text: '#16140F',
    textSoft: '#3D3A33',
    textMuted: '#646058',
    primary: palette.yellow500,
    onPrimary: palette.yellowInk,
    primarySoft: 'rgba(255,176,32,0.18)',
    primaryText: '#7A4F00',
    danger: '#B42318',
    focus: '#7A4F00',
  },
  tone: {
    warning: { fg: '#7A4F00', bg: 'rgba(255,176,32,0.18)' },
    info: { fg: '#1D4ED8', bg: 'rgba(29,78,216,0.10)' },
    success: { fg: '#126B33', bg: 'rgba(21,128,61,0.10)' },
    danger: { fg: '#B42318', bg: 'rgba(180,35,24,0.10)' },
    neutral: { fg: '#3D3A33', bg: '#EFEDE7' },
  },
};

/**
 * PROPOSITION : contraste renforcé, pour qui l'a demandé au système
 * (Android « texte à contraste élevé », iOS « couleurs plus foncées »).
 * Fonds plus noirs, textes plus blancs, bordures bien visibles.
 */
const contrast: ThemeTokens = {
  name: 'contrast',
  dark: true,
  color: {
    background: '#000000',
    surface: '#000000',
    card: '#101012',
    cardRaised: '#1C1C1F',
    border: '#A8A6A0',
    text: '#FFFFFF',
    textSoft: '#FFFFFF',
    textMuted: '#E4E2DC',
    primary: palette.yellow400,
    onPrimary: '#000000',
    primarySoft: 'rgba(255,194,71,0.24)',
    primaryText: '#FFD278',
    danger: '#FFB3AA',
    focus: '#FFFFFF',
  },
  tone: {
    warning: { fg: '#FFD278', bg: 'rgba(255,194,71,0.24)' },
    info: { fg: '#C4DEFF', bg: 'rgba(125,183,255,0.24)' },
    success: { fg: '#A6F0C3', bg: 'rgba(123,224,163,0.24)' },
    danger: { fg: '#FFB3AA', bg: 'rgba(255,154,143,0.24)' },
    neutral: { fg: '#FFFFFF', bg: '#2E2E33' },
  },
};

export const themes: Record<ThemeName, ThemeTokens> = { dark, light, contrast };

// ---------------------------------------------------------------------------
// 3. Dimensions (Figma › Système › Dimensions)
// ---------------------------------------------------------------------------
/** Espacements : 4 · 8 · 12 · 16 · 20 · 32 px. */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 32 } as const;

/** Rayons : 8 · 12 · 16 · 24 px. */
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

/**
 * Zone tactile minimale. Le Figma dit 44 px (règle iOS) ; Android recommande 48 dp.
 * On garde 44 comme plancher, et les boutons font 48 ou 56 de toute façon.
 */
export const minTouch = 44;

// ---------------------------------------------------------------------------
// 4. Typographie (Figma › Système › Typographie)
//    Titres et chiffres : Space Grotesk. Le reste : Inter.
//    Les noms viennent des paquets @expo-google-fonts (voir fonts.ts).
// ---------------------------------------------------------------------------
export const fontFamily = {
  display: 'SpaceGrotesk_700Bold',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

/**
 * Pas de `height` fixe nulle part : le texte s'agrandit avec le réglage du téléphone,
 * et `lineHeight` suit (React Native le multiplie aussi par le facteur d'agrandissement).
 */
export const typography = {
  /** Gros titre de l'écran de connexion. */
  hero: { fontFamily: fontFamily.display, fontSize: 36, lineHeight: 40 },
  /** Titre d'écran (« Tâches »). */
  title: { fontFamily: fontFamily.display, fontSize: 28, lineHeight: 34 },
  /** Montants et chiffres (« 48,00 € »). */
  number: { fontFamily: fontFamily.display, fontSize: 22, lineHeight: 28 },
  /** Sous-titre (Inter 700). */
  subtitle: { fontFamily: fontFamily.bold, fontSize: 18, lineHeight: 24 },
  /** Titre d'un élément de liste. */
  itemTitle: { fontFamily: fontFamily.bold, fontSize: 17, lineHeight: 22 },
  /** Texte courant : 16 px minimum sur mobile. */
  body: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  /** Texte saisi dans un champ, texte des gros boutons. */
  input: { fontFamily: fontFamily.regular, fontSize: 17, lineHeight: 22 },
  /** Libellé de champ. */
  label: { fontFamily: fontFamily.semibold, fontSize: 14, lineHeight: 18 },
  /** Texte secondaire : 14 px. */
  secondary: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 18 },
  /** Texte d'un badge d'état. */
  badge: { fontFamily: fontFamily.semibold, fontSize: 13, lineHeight: 16 },
  /** Libellé sous une icône d'onglet. */
  tab: { fontFamily: fontFamily.medium, fontSize: 12, lineHeight: 16 },
} as const;

export type TypographyVariant = keyof typeof typography;
