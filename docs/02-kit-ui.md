# Étape 2 — Le kit UI

**Le but** : des composants **accessibles par défaut**. Celui qui code un écran n'a pas à penser à `accessibilityRole` : le composant le fait.

## Les fichiers

| Fichier | Composants |
| --- | --- |
| `src/ui/components/Text.tsx` | `Text` (police et couleur du thème), `Heading` (titre pour le lecteur d'écran) |
| `src/ui/components/Button.tsx` | `Button` : 4 variantes, 2 tailles, chargement, désactivé, icône |
| `src/ui/components/TextField.tsx` | `TextField` : libellé toujours visible, aide, erreur annoncée |
| `src/ui/components/Layout.tsx` | `Screen` (safe area, scroll, clavier, largeur max), `Card`, `Row`, `Divider` |
| `src/ui/components/Lists.tsx` | `ListCard`, `Avatar`, `Segments` |
| `src/ui/components/Feedback.tsx` | `StatusBadge`, `Banner`, `EmptyState` |
| `src/ui/index.ts` | Le point d'entrée : les écrans importent depuis `@/ui` |

## Ce que chaque composant gère seul

- **`Button`** : rôle « bouton » ; pendant le chargement, état « occupé » et clics bloqués ; 48 px minimum (`minHeight`, donc il grandit avec le texte) ; `hint` pour dire ce qui va se passer.
- **`TextField`** : le libellé est au-dessus (un placeholder seul disparaît dès qu'on tape) ; l'erreur s'affiche en rouge **et** en texte, avec le rôle « alerte », et elle est lue avec le champ.
- **`Heading`** : rôle « titre », pour que VoiceOver et TalkBack puissent sauter de titre en titre ; c'est un vrai `<h1>` sur le web.
- **`StatusBadge`** : toujours un libellé. La couleur seule n'informe jamais (règle du Figma).
- **`Banner`** : icône + texte. `danger` et `warning` sont annoncés tout de suite. Le titre et le message forment **un** élément lu d'un trait, mais le bouton d'action reste séparé, donc atteignable.
- **`ListCard`** : toute la carte est cliquable, et le lecteur d'écran lit **une** phrase qui résume la ligne.
- **`Segments`** : une liste d'onglets dont un est « sélectionné ».

## À essayer dans l'app

Écran **2 · Kit UI** : le catalogue de tous les composants dans tous leurs états, comme un mini Storybook. Avec VoiceOver (iOS) ou TalkBack (Android) activé, chaque élément doit être lu avec son rôle.

## Les tests

`src/ui/components/components.test.tsx` teste ce que perçoit une personne qui utilise un lecteur d'écran, pas le style :

```ts
await render(<ThemeProvider><Button label="Envoyer" loading /></ThemeProvider>);
const button = screen.getByRole('button', { name: 'Envoyer' }); // « un bouton nommé Envoyer »
expect(button).toBeBusy();
expect(button).toBeDisabled();
```

Avec Testing Library **v14**, `render` et `fireEvent` sont asynchrones : toujours `await`.

## Pour HermesCRM

- Créer `apps/mobile/src/ui/components/` et y porter ces composants (issue #71).
- Ajouter en dépendances de dev : `@testing-library/react-native@14` et `test-renderer@~1.2` (la version qui va avec React 19.2).
- Ajouter une règle ESLint qui interdit au vrai front d'importer `@/playground/*`.
