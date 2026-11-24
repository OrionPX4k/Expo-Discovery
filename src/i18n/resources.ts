import enCommon from './locales/en/common.json';
import enErrors from './locales/en/errors.json';
import esCommon from './locales/es/common.json';
import esErrors from './locales/es/errors.json';
import frCommon from './locales/fr/common.json';
import frErrors from './locales/fr/errors.json';

/**
 * Deux « namespaces » par langue :
 *  - `common` : les textes des écrans ;
 *  - `errors` : un message par code d'erreur de l'API (voir docs/ERREURS.md).
 * L'anglais est la référence : les tests vérifient que fr et es ont les mêmes clés.
 */
export const resources = {
  en: { common: enCommon, errors: enErrors },
  fr: { common: frCommon, errors: frErrors },
  es: { common: esCommon, errors: esErrors },
} as const;

export type Language = keyof typeof resources;
export const LANGUAGES = Object.keys(resources) as Language[];
