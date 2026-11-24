/**
 * Clés typées : TypeScript connaît toutes les clés du fichier anglais.
 * `t('taks.title')` (faute de frappe) fait échouer `npm run typecheck`.
 */
import 'i18next';

import type { resources } from './resources';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: (typeof resources)['en'];
  }
}
