# Étape 1 — Tokens et thème

**Le but** : un seul endroit décide de l'apparence. Aucun écran n'écrit `'#FFB020'` ou `fontSize: 17` : il lit `theme.color.primary` ou `theme.typography.input`.

## Les fichiers

| Fichier | Ce qu'il contient |
| --- | --- |
| `src/ui/tokens.ts` | La palette du Figma, les **rôles** des couleurs pour 3 thèmes, les espacements, rayons et styles de texte. |
| `src/ui/theme.tsx` | Le `ThemeProvider` et le hook `useTheme()`. |
| `src/ui/contrast.ts` | Le calcul du contraste WCAG, utilisé par les tests. |
| `src/ui/fonts.ts` | Les polices Inter et Space Grotesk, chargées dans `app/_layout.tsx`. |

## Ce qu'il faut regarder dans le code

1. **Deux niveaux** dans `tokens.ts` : `palette` (les couleurs brutes) puis `themes.dark.color` (à quoi elles servent). Ajouter un thème, c'est fournir un nouveau jeu de rôles.
2. `useTheme()` renvoie aussi ce que dit le téléphone :
   - `fontScale` et `largeText` : le texte est très agrandi, les mises en page côte à côte passent en colonne (`Row`, `ListCard`) ;
   - `reduceMotion` : on coupe les animations de navigation (`demo/_layout.tsx`) ;
   - le contraste renforcé (Android : « texte à contraste élevé », iOS : « couleurs plus foncées ») choisit le thème `contrast` quand la préférence est « Système ».
3. `resolveThemeName()` est une fonction **pure**, isolée pour être testée.
4. Aucune `height` fixe sur ce qui contient du texte : des `minHeight`, pour que le texte agrandi ne soit jamais coupé.

## À essayer dans l'app

Écran **1 · Thème** :

- changer de thème avec les quatre boutons ;
- mettre le téléphone en très grand texte, puis revenir sur l'écran ;
- regarder le chiffre de contraste sous chaque couleur.

## Les tests

`src/ui/tokens.test.ts` :

- chaque thème a exactement les mêmes rôles que le thème du Figma ;
- **chaque paire texte/fond atteint 4,5:1** (WCAG AA), y compris les badges sur fond teinté. Si quelqu'un rend un texte illisible, le test casse.

`src/ui/theme.test.ts` : quel thème est choisi selon la préférence, le téléphone et le contraste.

## Pour HermesCRM

- Créer `apps/mobile/src/ui/` avec `tokens.ts`, `theme.tsx` et `fonts.ts`. Ajouter les polices avec `npx expo install @expo-google-fonts/inter @expo-google-fonts/space-grotesk expo-font expo-asset`.
- Le thème clair et le thème contraste sont des **propositions** : à valider avec le design avant de les porter.
- La préférence de thème est en mémoire dans le PoC. Dans HermesCRM, elle sera enregistrée sur l'appareil.
