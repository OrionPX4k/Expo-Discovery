/**
 * ÉTAPE 3 — Configuration des traductions.
 *
 * On importe ce fichier UNE fois (dans app/_layout.tsx) : il prépare i18next.
 * Ensuite, dans un écran : `const { t } = useTranslation();` puis `t('tasks.title')`.
 */
// Le moteur JavaScript des téléphones (Hermes) n'a pas toujours Intl.PluralRules, dont
// i18next a besoin pour choisir entre « 1 tâche » et « 2 tâches ». Ce polyfill ne
// s'installe que s'il manque.
import 'intl-pluralrules';

import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { LANGUAGES, resources, type Language } from './resources';

export { LANGUAGES, type Language };

/**
 * La première langue de l'appareil qu'on sait parler ; sinon l'anglais.
 * Ex. : téléphone en [catalan, espagnol] → espagnol. En [allemand] → anglais.
 */
export function pickLanguage(locales: readonly { languageCode: string | null }[]): Language {
  for (const locale of locales) {
    const code = locale.languageCode?.toLowerCase();
    if (code !== undefined && (LANGUAGES as string[]).includes(code)) return code as Language;
  }
  return 'en';
}

export const deviceLanguage = pickLanguage(getLocales());

// eslint-disable-next-line import/no-named-as-default-member -- c'est bien l'instance par défaut qu'on configure
void i18n.use(initReactI18next).init({
  resources,
  lng: deviceLanguage,
  fallbackLng: 'en',
  supportedLngs: LANGUAGES,
  ns: ['common', 'errors'],
  defaultNS: 'common',
  // React échappe déjà le texte : pas besoin qu'i18next le fasse aussi.
  interpolation: { escapeValue: false },
  // Ressources déjà en mémoire : initialisation synchrone, pas d'écran vide au démarrage.
  initAsync: false,
});

export default i18n;
