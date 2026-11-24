# Étape 4 — Le squelette de navigation

**Le but** : poser les « pièces de la maison » avant de les meubler. Qui voit quoi, comment on passe d'un écran à l'autre, ce qui se passe quand on n'est pas connecté.

## Les fichiers (Expo Router : un fichier = un écran)

```
src/app/demo/
  _layout.tsx                 les GARDES (Stack.Protected)
  sign-in.tsx                 /demo/sign-in
  change-password.tsx         /demo/change-password
  index.tsx                   /demo : choisir son commerce
  b/[businessId]/
    _layout.tsx               les ONGLETS, filtrés par les droits
    index.tsx                 /demo/b/floristeria-rosa : Accueil
    tasks.tsx, orders.tsx, messages.tsx, more.tsx
src/features/access.ts        qui voit quoi : fonctions pures
```

`[businessId]` est un segment **dynamique** : `/demo/b/atelier-lune/tasks` donne `businessId = 'atelier-lune'`, qu'on lit avec `useLocalSearchParams()`. Un lien vers une tâche d'un commerce précis marche donc tel quel, sur le web comme depuis une notification.

## Les gardes : `Stack.Protected`

```tsx
<Stack>
  <Stack.Protected guard={session?.state === 'active'}>
    <Stack.Screen name="index" />
    <Stack.Screen name="b/[businessId]" />
  </Stack.Protected>
  <Stack.Protected guard={session?.state === 'password_change_required'}>
    <Stack.Screen name="change-password" />
  </Stack.Protected>
  <Stack.Protected guard={session === null}>
    <Stack.Screen name="sign-in" />
  </Stack.Protected>
</Stack>
```

Un écran n'est accessible que si sa garde est vraie. Quand la situation change (connexion, session expirée…), Expo Router emmène sur le premier écran autorisé. **On n'écrit aucun `router.replace` à la main** : après la connexion, l'écran de connexion devient interdit, et la personne arrive d'elle-même sur ses commerces.

## Les onglets selon les droits

`features/access.ts` contient des fonctions **pures** :

```ts
visibleTabs(access, simplified);      // Set { 'home', 'tasks', 'messages', 'more' }
visibleMoreItems(access, simplified); // ['stock', 'team', 'settings']
```

- Un onglet n'apparaît que si son **module** est activé pour le commerce **et** que la personne a le **droit** (`sales.orders.view` pour « Commandes »).
- `href: null` cache un onglet dans `<Tabs>`.
- Le **mode simplifié** cache les entrées marquées `advanced` (Automatisations, Intégrations).
- Sur grand écran (≥ 900 px), la barre passe **à gauche**, comme la navigation web du Figma.
- Le badge des messages a un libellé accessible (« Messages, 5 non lus »), pas seulement un chiffre.

Cette règle existe aujourd'hui dans le layout du playground de HermesCRM (`TABS` dans `app/playground/[businessId]/_layout.tsx`) : c'est elle qu'on extrait.

## Changer de commerce

`forgetOtherBusinesses()` (dans `services/query-client.ts`) efface le cache des autres commerces à chaque changement. Voir l'étape 6.

## À essayer dans l'app

**Navigation et connexion** :

- se connecter avec `rosa@floristeria-rosa.es` ; ouvrir **Floristería Rosa** (propriétaire : 5 onglets), puis **Atelier Lune** (vendeuse : pas de « Commandes ») ;
- dans **Plus**, activer le mode simplifié : Automatisations et Intégrations disparaissent ;
- sur le web, élargir la fenêtre : les onglets passent à gauche.

## Les tests

- `src/features/access.test.ts` : propriétaire, vendeuse, module désactivé, mode simplifié.
- `src/tests/demo-navigation.test.tsx` : la **vraie** navigation, avec `renderRouter` d'Expo Router :
  - sans session, on est renvoyé sur la connexion ;
  - connexion → commerces → onglets selon les droits ;
  - une session qui expire renvoie à la connexion, quel que soit l'écran ;
  - un mot de passe à changer bloque tout le reste.

## Pour HermesCRM

- Créer `app/(app)/b/[businessId]/` à côté de `app/playground/` (qui reste en place).
- Extraire `TABS` du playground vers `features/access.ts`, avec ses tests.
- `GET /v1/businesses/:id/me` donne déjà les modules et les droits (`useMyAccess` dans le playground).

## Piège : `src/app/` ne contient que des écrans

Expo Router transforme **chaque fichier** de `src/app/` en route, et le charge au démarrage. Un fichier de test posé à côté d'un écran (`src/app/demo/demo.test.tsx`) est donc exécuté dans l'app : il importe la bibliothèque de test, qui appelle `expect`, qui n'existe pas hors de Jest. L'app plante avec `ReferenceError: expect is not defined`, alors que `npm test` passe.

Les tests des écrans vont donc dans `src/tests/`, et `src/tests/app-folder.test.ts` échoue si un fichier de test réapparaît dans `src/app/`. Même règle dans HermesCRM (CONTRIBUTING : « Only screens and layouts go in `apps/mobile/src/app/` »).
