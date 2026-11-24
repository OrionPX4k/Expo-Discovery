/** Point d'entrée du kit UI : les écrans importent depuis `@/ui`, jamais un fichier précis. */
export { Button, type ButtonProps, type ButtonVariant } from './components/Button';
export { Banner, EmptyState, StatusBadge } from './components/Feedback';
export { Card, Divider, Row, Screen } from './components/Layout';
export { Avatar, ListCard, Segments } from './components/Lists';
export { Heading, Text, type TextProps } from './components/Text';
export { TextField, type TextFieldProps } from './components/TextField';
export {
  ThemeProvider,
  useTheme,
  useThemeSettings,
  type Theme,
  type ThemePreference,
} from './theme';
export type { Tone } from './tokens';
