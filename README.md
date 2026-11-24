# Expo Discovery

Une version d'essai du front mobile de **HermesCRM**, pour comprendre chaque étape avant de la faire dans le vrai projet. Chaque étape du plan a son PoC, son code commenté, ses tests et sa page de doc.

Même pile que HermesCRM : Expo SDK 57, React Native 0.86, React 19, Expo Router, TypeScript strict, React Query, i18next. Les valeurs de design viennent du Figma **HermesCRM-Maquettes**.

Pas besoin du backend : un **faux serveur** en mémoire (`src/mock-api/`) répond avec les mêmes formes et les mêmes codes d'erreur que l'API HermesCRM.

## Lancer

```sh
npm install
npm start          # puis « w » pour le web, ou scanner le QR code avec Expo Go
npm run web        # directement dans le navigateur
```

Comptes de démonstration (mot de passe `fleurs-du-marche`) : `rosa@floristeria-rosa.es`, `ines@atelier-lune.fr` (doit changer son mot de passe), `nuevo@floristeria-rosa.es` (e-mail pas confirmé).

## Vérifier

```sh
npm run check        # lint + typecheck + tests
npm test             # tests seulement
npm run docs:errors  # régénère le tableau de docs/ERREURS.md
```

## Les étapes

| Étape | Dans l'app | Code | Tests | Doc |
| --- | --- | --- | --- | --- |
| 0 · Figma | — | `src/ui/tokens.ts` | — | [00-figma](docs/00-figma.md) |
| 1 · Thème et tokens | 1 · Thème | `src/ui/tokens.ts`, `theme.tsx` | `tokens.test.ts`, `theme.test.ts` | [01-theme](docs/01-theme.md) |
| 2 · Kit UI | 2 · Kit UI | `src/ui/components/` | `components.test.tsx` | [02-kit-ui](docs/02-kit-ui.md) |
| 3 · Traductions | 3 · Traductions | `src/i18n/` | `i18n.test.ts` | [03-traductions](docs/03-traductions.md) |
| 4 · Navigation | Navigation et connexion | `src/app/demo/`, `features/access.ts` | `access.test.ts`, `demo-navigation.test.tsx` | [04-navigation](docs/04-navigation.md) |
| 5 · Connexion | Navigation et connexion | `app/demo/sign-in.tsx`, `features/session.tsx` | `server.test.ts`, `demo-navigation.test.tsx` | [05-connexion](docs/05-connexion.md) |
| 6 · Données | 6 · Données, onglet Tâches | `features/business.ts`, `services/query-client.ts` | `server.test.ts` | [06-donnees](docs/06-donnees.md) |
| Erreurs | Erreurs | `src/errors/` | `errors.test.ts` | [ERREURS](docs/ERREURS.md) |

## Arborescence

```
src/
  app/              les routes (un fichier = un écran)
    index.tsx       le sommaire des PoC
    poc/            pages de démonstration des étapes 1, 2, 3, 6 et des erreurs
    demo/           une mini-app traduite : connexion, commerces, onglets (étapes 4 et 5)
  ui/               le design system : tokens, thème, composants
  i18n/             les traductions et le formatage
  errors/           codes d'erreur, réactions, <ErrorNotice>
  features/         session, droits d'accès, hooks de données, préférences
  services/         le client React Query
  mock-api/         le faux serveur et ses données
  tests/            les tests qui touchent aux écrans (jamais dans app/)
docs/               une page par étape + la liste des erreurs
```

Les pages `poc/` sont des pages pour développeurs : leurs textes sont en français, en dur, exprès. Les écrans de `demo/` sont entièrement traduits, comme dans la vraie app.

## Différences avec HermesCRM

- `src/mock-api/` remplace `@hermescrm/api-client` ; `src/errors/codes.ts` recopie `PROBLEM_STATUS` au lieu de l'importer de `@hermescrm/contracts`.
- La session, le thème et les préférences restent en mémoire (rien n'est enregistré sur l'appareil).
- Les icônes sont des Ionicons ; le Figma a ses propres SVG.
- Le thème clair et le thème contraste sont des **propositions**, absentes du Figma.
