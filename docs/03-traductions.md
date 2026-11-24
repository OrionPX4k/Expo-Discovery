# Étape 3 — Traductions (FR / ES / EN)

**Le but** : aucun texte visible écrit en dur dans un écran. Chaque texte a une clé, et la langue choisit la valeur.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `src/i18n/index.ts` | Configure i18next ; choisit la langue de l'appareil, sinon l'anglais. |
| `src/i18n/resources.ts` | Rassemble les fichiers de langue. |
| `src/i18n/locales/{en,fr,es}/common.json` | Les textes des écrans. |
| `src/i18n/locales/{en,fr,es}/errors.json` | Un message par code d'erreur (voir [ERREURS.md](ERREURS.md)). |
| `src/i18n/i18next.d.ts` | Le typage des clés. |
| `src/i18n/format.ts` | Argent, dates, « il y a 5 minutes ». |

## Comment ça marche

```tsx
const { t } = useTranslation();
t('tasks.title');                          // « Tâches »
t('i18nDemo.welcome', { name: 'Rosa' });   // « Bienvenue, Rosa ! »
t('i18nDemo.tasks', { count: 3 });         // « 3 tâches »
```

- **Clés typées** : TypeScript connaît toutes les clés du fichier anglais. `t('taks.title')` fait échouer `npm run typecheck`.
- **Pluriels** : avec `count`, i18next choisit la clé `_zero`, `_one`, `_many` ou `_other` selon les règles de la langue. Le français et l'espagnol ont une forme `many` pour les très grands nombres (1 000 000), donc leurs fichiers ont des clés `_many`.
- **Deux namespaces** : `common` (par défaut) et `errors`. Un composant qui lit les deux le déclare : `useTranslation(['common', 'errors'])`, puis `t('errors:actions.retry')`.
- **Langue de secours** : une clé absente, ou une langue non gérée, retombe sur l'anglais.
- **Hermes** (le moteur JavaScript des téléphones) n'a pas toujours `Intl.PluralRules` : le polyfill `intl-pluralrules` ne s'installe que s'il manque.

## L'argent et les dates

L'API envoie l'argent en **centimes** avec sa devise, et les dates en **UTC**. On ne convertit qu'à l'affichage :

```ts
formatMoney(4800, 'EUR', 'fr');                     // « 48,00 € »
formatDateTime(iso, 'fr', 'Europe/Madrid', 'time'); // l'heure de la boutique, pas celle du téléphone
formatRelative(iso, t);                             // « il y a 3 heures », « reste 14 h »
```

## À essayer dans l'app

Écran **3 · Traductions** : changer de langue ; passer le compteur à 0, 1, 2 et 1 000 000 ; comparer Madrid et Mexico ; voir une erreur traduite ; voir la langue de secours.

Dans la démo, l'écran **Plus** permet aussi de changer de langue : toute l'app suit.

## Les tests

`src/i18n/i18n.test.ts` :

- fr et es ont **exactement les mêmes clés** que en ;
- chaque pluriel a **toutes les formes** demandées par sa langue (règles CLDR via `Intl.PluralRules`) ;
- `pickLanguage`, l'interpolation, les pluriels, la langue de secours ;
- l'argent, les fuseaux horaires et les dates relatives.

## Pour HermesCRM

- Depuis `apps/mobile` : `npx expo install expo-localization i18next react-i18next intl-pluralrules`.
- Les messages d'erreur du playground (`playground/labels.ts`, en anglais) deviennent `errors.json` en trois langues : ceux du PoC sont prêts à reprendre.
- La langue choisie dans l'app pourra être enregistrée sur le compte (côté API), pour suivre la personne d'un appareil à l'autre.
