# Étape 5 — La connexion

**Le but** : les premiers écrans vraiment utilisables. Dans HermesCRM, toute la logique existe déjà (`features/auth` : `useSession`, `authClient`). Cette étape ne touche **que l'interface**.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `src/features/session.tsx` | La session : même interface que dans HermesCRM, branchée sur le faux serveur. |
| `src/app/demo/sign-in.tsx` | L'écran du Figma : Google, Microsoft, puis e-mail → mot de passe. |
| `src/app/demo/change-password.tsx` | Le changement de mot de passe obligatoire. |
| `src/mock-api/server.ts` | Le faux serveur, qui répond avec les mêmes codes que l'API. |

## Le parcours

1. **E-mail**, puis « Continuer » (comme dans le Figma).
2. **Mot de passe**, puis « Se connecter ».
3. Succès : la session change, **la garde** de l'étape 4 emmène sur les commerces. L'écran de connexion n'a pas de `router.push`.
4. Échec : `<ErrorNotice>` affiche le message traduit d'après le code.

| Situation | Code | Ce que fait l'écran |
| --- | --- | --- |
| Mauvais e-mail ou mot de passe | `auth.invalid_credentials` | Message sous le formulaire ; on reste sur l'écran. |
| E-mail pas confirmé | `auth.email_not_confirmed` | Message + bouton « Renvoyer l'e-mail de confirmation ». |
| 5 échecs de suite | `too_many_attempts` (+ `Retry-After: 60`) | « Réessayez dans 60 secondes. » |
| Google / Microsoft pas configurés | `auth.method_unavailable` | Message. |
| Fenêtre Google fermée | `auth.cancelled` | Rien (réaction `ignore`). |
| Mot de passe à changer | `password_change_required` | La garde n'autorise que l'écran de changement. |
| Nouveau mot de passe trop court | `validation` + `{ path: 'body.newPassword', code: 'too_small' }` | Erreur **sous le champ**. |
| Mot de passe qui contient le prénom | `password.contains_identity` | Message sous le formulaire. |

## Comptes de démonstration

Mot de passe pour tous : `fleurs-du-marche`.

| E-mail | Ce qu'il montre |
| --- | --- |
| `rosa@floristeria-rosa.es` | Propriétaire d'un commerce, vendeuse dans l'autre. |
| `ines@atelier-lune.fr` | Doit changer son mot de passe. |
| `nuevo@floristeria-rosa.es` | E-mail pas encore confirmé. |

## Web et téléphone (dans HermesCRM)

Ce que le PoC ne montre pas, mais que `authClient` gère déjà dans HermesCRM :

- **sur le web**, Google redirige toute la page ; l'API pose un cookie que JavaScript ne peut pas lire, puis renvoie vers `/sign-in?error=…` en cas d'échec ;
- **sur téléphone**, un navigateur intégré s'ouvre (`WebBrowser.openAuthSessionAsync`), revient dans l'app par son *scheme*, et le jeton va dans le trousseau sécurisé (`expo-secure-store`).

## Les tests

- `src/mock-api/server.test.ts` : chaque situation du tableau donne le bon code.
- `src/tests/demo-navigation.test.tsx` : un mauvais mot de passe affiche « E-mail ou mot de passe incorrect. » sans changer d'écran ; le changement de mot de passe obligatoire, de bout en bout.

## Pour HermesCRM

- Remplacer `app/sign-in.tsx` (qui redirige aujourd'hui vers le playground) par le vrai écran. L'API y renvoie déjà `?error=access_denied | link_conflict | failed`.
- Garder `useSession()` et `authClient` tels quels.
- Ce qui manque dans le Figma : « Créer un compte », « Mot de passe oublié », « Vérifiez vos e-mails » (le playground les a, sans design).
