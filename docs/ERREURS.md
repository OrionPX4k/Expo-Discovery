# Les erreurs à gérer dans le front HermesCRM

Ce document liste **toutes les erreurs** que l'app mobile peut rencontrer : leur nom (le `code`), leur statut HTTP, ce que l'app doit **faire** et le message qu'elle **affiche**.

Sources dans HermesCRM :

- `packages/contracts/src/problems.ts` : la liste des codes et leur statut HTTP (`PROBLEM_STATUS`) ;
- `packages/contracts/src/common.ts` : la forme d'une erreur (schéma `Problem`) ;
- `packages/api-client/src/client.ts` : les codes fabriqués par l'app elle-même ;
- `docs/adr/0007-errors.md` : la décision « des codes stables, traduits par l'app ».

Dans ce PoC : `src/errors/` (code), `src/i18n/locales/*/errors.json` (messages), et l'écran **Erreurs** de l'app pour essayer chaque code en direct.

---

## 1. À quoi ressemble une erreur

L'API répond avec un statut HTTP d'erreur et un corps JSON au format [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) (« problem details »), plus notre champ `code` :

```json
{
  "type": "https://hermescrm.app/problems/work.auction_full",
  "title": "Auction is full",
  "status": 409,
  "code": "work.auction_full",
  "requestId": "req-8f2c"
}
```

| Champ | À quoi il sert | On l'affiche ? |
| --- | --- | --- |
| `code` | Le nom **stable** de l'erreur. C'est lui qu'on traduit et sur lequel on décide quoi faire. | Non (sauf en petit pour le support) |
| `status` | Le statut HTTP (401, 403, 409…). Sert de règle par défaut pour un code inconnu. | Non |
| `title` | Une phrase **en anglais pour les développeurs** et les logs. | **Jamais** |
| `detail` | Précision facultative, en anglais, pour les logs. | Non |
| `requestId` | Identifiant de la requête dans les logs du serveur. | Oui, pour les erreurs `bug` (« Réf. req-8f2c ») |
| `errors` | Uniquement avec `validation` : une liste `{ path, code }`, un problème par champ. | Oui, sous chaque champ |

Et dans les **en-têtes HTTP** :

- `Retry-After: 30` avec un 429 : le nombre de secondes à attendre avant de réessayer.

### Le client API ne lève jamais d'exception

`@hermescrm/api-client` renvoie toujours un résultat :

```ts
const result = await api.call('claimTask', { params: { businessId, taskId } });
if (!result.ok) {
  result.problem.code; // 'work.auction_full'
}
```

Pour React Query, qui attend une exception, on l'enveloppe : `unwrap(result)` lève une `ApiProblem` qui contient le `problem`. C'est ce qu'on retrouve dans `query.error` ou `mutation.error`.

---

## 2. Ce que l'app fait : les réactions

Le **message** dit *ce qui se passe*. La **réaction** dit *ce que l'app fait*. Chaque code a une réaction (`reactionFor(code)` dans `src/errors/codes.ts`).

| Réaction | Ce que fait l'app | Où c'est géré |
| --- | --- | --- |
| `sign-in` | La session est finie : on l'oublie, la garde de navigation renvoie à l'écran de connexion. | **Globalement** (`services/query-client.ts`) |
| `change-password` | On emmène sur l'écran de changement de mot de passe, et rien d'autre n'est accessible. | **Globalement** |
| `reauth` | On redemande le mot de passe, puis on rejoue l'action. | Écran concerné |
| `fix-fields` | On affiche l'erreur sous le ou les champs concernés. | Formulaire |
| `reload` | Les données ont changé ailleurs : on recharge, et la personne réessaie. Bouton « Recharger ». | `<ErrorNotice>` |
| `retry` | Problème passager (réseau, serveur). Bouton « Réessayer ». | `<ErrorNotice>` |
| `wait` | Trop de demandes : « Réessayez dans 30 secondes » (en-tête `Retry-After`). | `<ErrorNotice>` |
| `forbidden` | Pas le droit. On l'explique, mais l'écran aurait dû **cacher** l'action (voir étape 4). | `<ErrorNotice>` |
| `not-found` | N'existe pas ou plus : écran « introuvable », retour en arrière. | Écran de détail |
| `explain` | Règle métier (« trop tard, la tâche est complète ») : message près de l'action. | `<ErrorNotice>` |
| `bug` | L'app a mal construit sa demande : message générique + numéro de requête pour le support. | `<ErrorNotice>` |
| `ignore` | La personne a annulé elle-même (fenêtre Google fermée…) : rien à afficher. | `<ErrorNotice>` |

### La règle par défaut, d'après le statut HTTP

Un code qui n'a pas de réaction particulière suit son statut. Ça couvre aussi les **codes que l'app ne connaît pas encore**, quand l'API a été mise à jour avant l'app :

| Statut | Réaction par défaut |
| --- | --- |
| 0 (pas de réponse) ou 5xx | `retry` |
| 401 | `sign-in` |
| 403 | `forbidden` |
| 404 | `not-found` |
| 409, 410 | `explain` |
| 422 | `fix-fields` |
| 429 | `wait` |
| autre (400, 412, 428…) | `bug` |

Les exceptions à cette règle sont listées dans `REACTION` (`src/errors/codes.ts`). Par exemple, `auth.invalid_credentials` est un 401, mais ce n'est pas une session finie : on reste sur le formulaire (`explain`).

### Un code inconnu

Si l'API renvoie un code absent de la liste, l'app affiche un message générique choisi d'après le statut (`errors.fallback.*` : « Impossible pour le moment. », « Cet élément n'existe plus. »…). Le titre anglais de l'API n'est **jamais** affiché.

---

## 3. La liste complète des codes

Ce tableau est **généré** à partir du code : `npm run docs:errors`. Ne le modifiez pas à la main.

<!-- codes:start -->

### Codes locaux (fabriqués par l’app, statut 0)

| Code | HTTP | Réaction | Message affiché (FR) |
| --- | --- | --- | --- |
| `network` | — | `retry` | Impossible de joindre le serveur. Vérifiez votre connexion et réessayez. |
| `bad_response` | — | `retry` | Le serveur a répondu quelque chose d'inattendu. Réessayez. |
| `aborted` | — | `ignore` | Annulé. |
| `auth.cancelled` | — | `ignore` | La connexion a été annulée. |

### Requête et session

| Code | HTTP | Réaction | Message affiché (FR) |
| --- | --- | --- | --- |
| `bad_request` | 400 | `bug` | Un problème est survenu de notre côté. Réessayez ; si ça continue, prévenez-nous. |
| `unauthenticated` | 401 | `sign-in` | Votre session est terminée. Reconnectez-vous. |
| `missing_idempotency_key` | 400 | `bug` | Un problème est survenu de notre côté. Réessayez ; si ça continue, prévenez-nous. |
| `precondition_required` | 428 | `bug` | Un problème est survenu de notre côté. Réessayez ; si ça continue, prévenez-nous. |
| `rate_limited` | 429 | `wait` | Trop de demandes. Patientez quelques secondes. |
| `too_many_attempts` | 429 | `wait` | Trop d'essais ratés. Réessayez dans quelques minutes. |
| `csrf_rejected` | 403 | `reload` | La demande ne semblait pas venir de l'application. Rechargez et réessayez. |
| `session_expired` | 401 | `sign-in` | Votre session a expiré. Reconnectez-vous. |
| `password_change_required` | 403 | `change-password` | Vous devez changer votre mot de passe avant de continuer. |
| `reauth_required` | 403 | `reauth` | Saisissez à nouveau votre mot de passe pour faire ça. |
| `file_too_large` | 413 | `explain` | Ce fichier est trop lourd (10 Mo maximum). |
| `unsupported_file_type` | 415 | `explain` | Seules les photos (JPEG, PNG, WebP, GIF) et les PDF peuvent être joints. |
| `files_unavailable` | 503 | `retry` | Impossible d'enregistrer les fichiers pour le moment. Réessayez dans un instant. |
| `validation` | 422 | `fix-fields` | Certains champs sont à corriger. |
| `internal` | 500 | `retry` | Un problème est survenu de notre côté. Réessayez dans un instant. |

### Partagés

| Code | HTTP | Réaction | Message affiché (FR) |
| --- | --- | --- | --- |
| `forbidden` | 403 | `forbidden` | Vous n'avez pas le droit de faire ça. |
| `module_disabled` | 403 | `forbidden` | Cette partie est désactivée pour ce commerce. |
| `not_found` | 404 | `not-found` | Cet élément n'existe pas, ou vous ne pouvez pas le voir. |
| `conflict.version` | 412 | `reload` | Quelqu'un l'a modifié entre-temps. C'est rechargé : réessayez. |
| `conflict.idempotency_mismatch` | 422 | `bug` | Cette demande a déjà été envoyée avec d'autres informations. |

### Connexion et mot de passe

| Code | HTTP | Réaction | Message affiché (FR) |
| --- | --- | --- | --- |
| `auth.invalid_credentials` | 401 | `explain` | E-mail ou mot de passe incorrect. |
| `auth.wrong_password` | 403 | `fix-fields` | Ce n'est pas votre mot de passe actuel. |
| `auth.email_not_confirmed` | 403 | `forbidden` | Confirmez d'abord votre e-mail : le lien est dans votre boîte de réception. |
| `auth.link_expired` | 410 | `explain` | Ce lien a expiré ou a déjà servi. Demandez-en un nouveau. |
| `auth.link_conflict` | 409 | `explain` | Ce compte Google ou Microsoft appartient déjà à quelqu'un d'autre. |
| `auth.last_method` | 409 | `explain` | Vous ne pouvez pas retirer votre seul moyen de connexion. |
| `auth.method_unavailable` | 409 | `explain` | Ce moyen de connexion n'est pas disponible ici. |
| `auth.unavailable` | 503 | `retry` | La connexion n'est pas disponible pour le moment. Réessayez dans un instant. |
| `password.too_short` | 422 | `fix-fields` | Ce mot de passe est trop court. |
| `password.too_long` | 422 | `fix-fields` | Ce mot de passe est trop long. |
| `password.breached` | 422 | `fix-fields` | Ce mot de passe figure dans des fuites de données connues. Choisissez-en un autre. |
| `password.contains_identity` | 422 | `fix-fields` | Le mot de passe contient votre nom ou votre e-mail. Choisissez-en un autre. |
| `password.too_simple` | 422 | `fix-fields` | Ce mot de passe est trop simple. Mélangez davantage de caractères différents. |

### Accès : commerces, équipe, rôles, invitations

| Code | HTTP | Réaction | Message affiché (FR) |
| --- | --- | --- | --- |
| `access.escalation` | 403 | `forbidden` | Vous ne pouvez pas donner des droits que vous n'avez pas vous-même. |
| `access.owner_only` | 403 | `forbidden` | Seul un propriétaire peut faire ça. |
| `access.email_not_verified` | 403 | `explain` | Votre adresse e-mail n'est pas encore vérifiée. |
| `access.invitation_email_mismatch` | 403 | `explain` | Cette invitation a été envoyée à une autre adresse e-mail. |
| `access.invitation_not_found` | 404 | `explain` | Ce code d'invitation n'existe pas ou a déjà servi. |
| `access.invitation_expired` | 410 | `explain` | Cette invitation a expiré. Demandez-en une nouvelle. |
| `access.last_owner` | 409 | `explain` | Le commerce doit garder au moins un propriétaire. Nommez-en un autre d'abord. |
| `access.owner_role_protected` | 409 | `explain` | Le rôle Propriétaire ne peut être ni modifié ni supprimé. |
| `access.role_in_use` | 409 | `explain` | Des personnes ont encore ce rôle. Donnez-leur-en un autre d'abord. |
| `access.already_member` | 409 | `explain` | Vous faites déjà partie de ce commerce. |
| `access.name_taken` | 409 | `explain` | Ce nom est déjà utilisé. |
| `access.group_in_use` | 409 | `explain` | Une tâche ouverte est encore proposée à ce groupe. Annulez-la ou attendez qu'elle soit complète. |
| `access.invitation_closed` | 409 | `explain` | Cette invitation a déjà été acceptée ou annulée. |
| `access.confirmation_mismatch` | 422 | `fix-fields` | Ce n'est pas le nom du commerce. Tapez-le exactement pour confirmer. |
| `access.business_not_closed` | 409 | `explain` | Ce commerce n'est pas supprimé. |
| `access.restore_too_late` | 410 | `explain` | Trop tard : ce commerce est en cours d'effacement. |
| `access.sole_owner` | 409 | `explain` | Vous êtes le seul propriétaire d'un commerce où travaillent d'autres personnes. Nommez un autre propriétaire ou supprimez ce commerce d'abord. |

### Tâches

| Code | HTTP | Réaction | Message affiché (FR) |
| --- | --- | --- | --- |
| `work.not_in_audience` | 403 | `forbidden` | Cette tâche a été proposée à d'autres groupes. |
| `work.not_your_assignment` | 403 | `forbidden` | Vous ne participez pas à cette tâche. |
| `work.not_auction` | 409 | `explain` | Seules les tâches proposées à l'équipe peuvent être prises. |
| `work.not_direct` | 409 | `explain` | Seules les tâches confiées à des personnes précises peuvent être refusées. |
| `work.already_started` | 409 | `explain` | Vous l'avez commencée : vous ne pouvez plus la rendre. |
| `work.task_closed` | 409 | `explain` | Cette tâche est terminée ou annulée : plus personne ne peut écrire dans sa discussion. |
| `work.auction_full` | 409 | `explain` | Trop tard : assez de personnes ont déjà pris cette tâche. |
| `work.auction_expired` | 409 | `explain` | Cette tâche ne peut plus être prise. |
| `work.assignment_done` | 409 | `explain` | Vous avez déjà terminé cette tâche. |
| `work.file_unavailable` | 409 | `explain` | Ce fichier ne peut pas être envoyé : il l'a déjà été, ou il n'existe plus. |

### Ventes et clients

| Code | HTTP | Réaction | Message affiché (FR) |
| --- | --- | --- | --- |
| `customers.has_orders` | 409 | `explain` | Ce client a des commandes, il est donc conservé : ses commandes en ont besoin. |
| `customers.erased` | 409 | `explain` | Les données personnelles de ce client ont été effacées : il ne peut plus être modifié. |
| `sales.order_closed` | 409 | `explain` | Cette commande est clôturée. Rouvrez-la pour la modifier. |
| `sales.tag_name_taken` | 409 | `explain` | Une étiquette porte déjà ce nom. |
| `sales.too_many_tags` | 409 | `explain` | Le commerce a atteint le nombre maximum d'étiquettes. |

### Catalogue et stock

| Code | HTTP | Réaction | Message affiché (FR) |
| --- | --- | --- | --- |
| `catalog.sku_taken` | 409 | `explain` | Un autre article a déjà cette référence. |
| `catalog.barcode_taken` | 409 | `explain` | Un autre article a déjà ce code-barres. |
| `catalog.item_archived` | 409 | `explain` | Cet article est archivé. Restaurez-le d'abord. |
| `catalog.external_read_only` | 409 | `explain` | Cet article vient d'un autre logiciel : seuls ses réglages de stock se modifient ici. |
| `catalog.not_tracked` | 409 | `explain` | Le stock de cet article n'est pas suivi. Activez le suivi d'abord. |
| `catalog.stock_negative` | 409 | `explain` | Le stock passerait sous zéro. |
| `catalog.snapshot_expired` | 410 | `explain` | Cet import a expiré. Recommencez-en un. |
| `catalog.snapshot_closed` | 409 | `explain` | Cet import est déjà terminé. |
| `catalog.snapshot_empty` | 409 | `explain` | L'import ne contenait aucun article : rien n'a été archivé. |
| `connector.wrong_category` | 403 | `explain` | La connexion de cette clé n'est pas une connexion de catalogue. |

### Expéditions

| Code | HTTP | Réaction | Message affiché (FR) |
| --- | --- | --- | --- |
| `fulfilment.number_taken` | 409 | `explain` | Ce numéro de suivi est déjà suivi sur cette commande. |
| `fulfilment.too_many_shipments` | 409 | `explain` | La commande a atteint le nombre maximum de colis. |
| `fulfilment.shipment_finished` | 409 | `explain` | Ce colis est arrivé au bout : il n'y a plus rien à vérifier. |
| `fulfilment.refresh_too_soon` | 429 | `wait` | Le transporteur vient d'être interrogé. Patientez un peu avant de revérifier. |

### Messagerie

| Code | HTTP | Réaction | Message affiché (FR) |
| --- | --- | --- | --- |
| `channels.window_closed` | 409 | `explain` | Le client doit écrire en premier : la fenêtre de réponse est fermée. |
| `channels.connection_unavailable` | 409 | `explain` | Ce compte de messagerie ne fonctionne pas en ce moment : rien ne peut partir. Vérifiez-le dans Intégrations. |
| `channels.already_linked` | 409 | `explain` | Cette conversation est déjà liée à un client. |
| `channels.customer_required` | 409 | `explain` | Liez d'abord la conversation à un client : une commande se prend pour un client. |
| `channels.file_unavailable` | 409 | `explain` | Ce fichier ne peut pas être envoyé : il l'a déjà été, ou il n'existe plus. |

### Automatisations, fichiers, intégrations

| Code | HTTP | Réaction | Message affiché (FR) |
| --- | --- | --- | --- |
| `automations.too_many_rules` | 409 | `explain` | Le commerce a atteint le nombre maximum d'automatisations. |
| `files.too_many` | 409 | `explain` | Le nombre maximum de fichiers est atteint. |
| `integrations.provider_unavailable` | 409 | `explain` | Ce service n'est pas proposé ici. |
| `integrations.not_simulable` | 409 | `explain` | Ce service ne peut pas être simulé. |

<!-- codes:end -->

---

## 4. Les erreurs de champ (`validation`)

Avec le code `validation` (422), `errors` liste un problème par champ :

```json
{
  "code": "validation",
  "status": 422,
  "errors": [
    { "path": "body.email", "code": "required" },
    { "path": "body.name", "code": "too_big" }
  ]
}
```

- `path` : où est le problème. On garde le **dernier morceau** (`email`, `name`) pour retrouver le champ du formulaire.
- `code` : le problème. Deux sources :
  - le cœur métier de HermesCRM (`packages/core`) : `required`, `invalid`, `too_long`, `too_small`, `too_large`, `too_many`, `not_integer`, `not_found`, `in_the_future`, `archived`, `unknown` ;
  - la validation des requêtes (mots-clés de Zod), qu'on ramène aux précédents : `too_big` → `too_long`, `invalid_type` / `invalid_format` / `invalid_value` → `invalid`, `unrecognized_keys` → `unknown`.

Un code de champ inconnu devient `invalid` (« Valeur non valide. »).

| Code de champ | Message (FR) |
| --- | --- |
| `required` | Obligatoire. |
| `invalid` | Valeur non valide. |
| `too_long` | Trop long. |
| `too_small` | Trop petit. |
| `too_large` | Trop grand. |
| `too_many` | Trop nombreux. |
| `not_integer` | Saisissez un nombre entier. |
| `not_found` | Introuvable. |
| `in_the_future` | Ne peut pas être dans le futur. |
| `archived` | Cet élément est archivé. |
| `unknown` | Non attendu ici. |

Exemple dans l'app : `app/demo/change-password.tsx`. Un mot de passe trop court donne `validation` avec `{ path: 'body.newPassword', code: 'too_small' }`, et le message s'affiche sous le champ « Nouveau mot de passe ».

---

## 5. Dans le code d'un écran

```tsx
const tasks = useTasks(businessId, filter); // une requête
const take = useTakeTask(businessId);       // une action

// Erreur d'une liste : message + bouton « Réessayer » si ça a du sens.
<ErrorNotice error={tasks.error} onRetry={() => tasks.refetch()} />

// Erreur d'une action : message près du bouton.
<ErrorNotice error={take.error} />

// Erreurs de champ d'un formulaire :
const d = describeError(error, t);
<TextField label={t('signUp.email')} error={d.fields.email} />
```

Les écrans n'ont **pas** à gérer `unauthenticated`, `session_expired` et `password_change_required` : c'est fait une seule fois, dans `services/query-client.ts`.

---

## 6. Ajouter un code d'erreur

Quand l'API ajoute un code dans `PROBLEM_STATUS` :

1. Ajouter sa traduction dans les **trois** fichiers `errors.json` (en, fr, es). Le test `errors.test.ts` échoue tant qu'une langue manque.
2. Si la règle par statut ne convient pas, ajouter une exception dans `REACTION` (`src/errors/codes.ts`), avec son test dans `errors.test.ts`.
3. `npm run docs:errors` pour mettre à jour le tableau ci-dessus.

Dans HermesCRM, l'étape 1 s'ajoute à ce que dit déjà l'ADR 0007 : « adding a code means updating the API mapping and the app translations ».

---

## 7. Pièges rencontrés

- **`files.too_many` et `fields.too_many` finissent par `_many`**, qui est aussi un suffixe de pluriel pour i18next (« many » existe en français et en espagnol pour les très grands nombres). La traduction marche, parce qu'on l'appelle sans `count`. En revanche, un outil qui vérifie les pluriels doit regarder si la forme `_other` existe avant de conclure que c'est un pluriel.
- **`auth.invalid_credentials` est un 401**, comme `unauthenticated`. Si on réagissait au statut seul, un mauvais mot de passe déconnecterait la personne. C'est pour ça qu'on décide sur le **code**, et non sur le statut.
- **`title` est en anglais.** Il est tentant de l'afficher « en attendant la traduction ». Ne le faites pas : il n'est pas écrit pour les utilisateurs.
- **Le numéro de requête** (`requestId`) est la seule chose qui permet au support de retrouver l'erreur dans les logs. On le montre (sélectionnable) pour les erreurs `bug`.
