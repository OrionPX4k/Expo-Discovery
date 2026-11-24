/**
 * Tous les codes d'erreur que l'app peut recevoir, et ce qu'elle doit FAIRE pour chacun.
 * Explications complètes : docs/ERREURS.md.
 *
 * `PROBLEM_STATUS` est une COPIE de HermesCRM `packages/contracts/src/problems.ts`
 * (au 24/11/2026). Dans le vrai projet, on l'importe depuis `@hermescrm/contracts`
 * au lieu de le recopier.
 */

// ---------------------------------------------------------------------------
// Codes envoyés par l'API, avec leur statut HTTP
// ---------------------------------------------------------------------------
export const PROBLEM_STATUS = {
  // Niveau requête
  bad_request: 400,
  unauthenticated: 401,
  missing_idempotency_key: 400,
  precondition_required: 428,
  rate_limited: 429,
  too_many_attempts: 429,
  csrf_rejected: 403,
  session_expired: 401,
  password_change_required: 403,
  reauth_required: 403,
  file_too_large: 413,
  unsupported_file_type: 415,
  files_unavailable: 503,
  validation: 422,
  internal: 500,

  // Partagés
  forbidden: 403,
  module_disabled: 403,
  not_found: 404,
  'conflict.version': 412,
  'conflict.idempotency_mismatch': 422,

  // Connexion
  'auth.invalid_credentials': 401,
  'auth.wrong_password': 403,
  'auth.email_not_confirmed': 403,
  'auth.link_expired': 410,
  'auth.link_conflict': 409,
  'auth.last_method': 409,
  'auth.method_unavailable': 409,
  'auth.unavailable': 503,
  'password.too_short': 422,
  'password.too_long': 422,
  'password.breached': 422,
  'password.contains_identity': 422,
  'password.too_simple': 422,

  // Accès (entreprises, équipe, rôles, invitations)
  'access.escalation': 403,
  'access.owner_only': 403,
  'access.email_not_verified': 403,
  'access.invitation_email_mismatch': 403,
  'access.invitation_not_found': 404,
  'access.invitation_expired': 410,
  'access.last_owner': 409,
  'access.owner_role_protected': 409,
  'access.role_in_use': 409,
  'access.already_member': 409,
  'access.name_taken': 409,
  'access.group_in_use': 409,
  'access.invitation_closed': 409,
  'access.confirmation_mismatch': 422,
  'access.business_not_closed': 409,
  'access.restore_too_late': 410,
  'access.sole_owner': 409,

  // Clients
  'customers.has_orders': 409,
  'customers.erased': 409,

  // Ventes
  'sales.order_closed': 409,
  'sales.tag_name_taken': 409,
  'sales.too_many_tags': 409,

  // Catalogue
  'catalog.sku_taken': 409,
  'catalog.barcode_taken': 409,
  'catalog.item_archived': 409,
  'catalog.external_read_only': 409,
  'catalog.not_tracked': 409,
  'catalog.stock_negative': 409,
  'catalog.snapshot_expired': 410,
  'catalog.snapshot_closed': 409,
  'catalog.snapshot_empty': 409,

  // Expéditions
  'fulfilment.number_taken': 409,
  'fulfilment.too_many_shipments': 409,
  'fulfilment.shipment_finished': 409,
  'fulfilment.refresh_too_soon': 429,

  // Messagerie
  'channels.window_closed': 409,
  'channels.connection_unavailable': 409,
  'channels.already_linked': 409,
  'channels.customer_required': 409,
  'channels.file_unavailable': 409,

  // Connecteurs, automatisations, fichiers, intégrations
  'connector.wrong_category': 403,
  'automations.too_many_rules': 409,
  'files.too_many': 409,
  'integrations.provider_unavailable': 409,
  'integrations.not_simulable': 409,

  // Tâches
  'work.not_in_audience': 403,
  'work.not_your_assignment': 403,
  'work.not_auction': 409,
  'work.not_direct': 409,
  'work.already_started': 409,
  'work.task_closed': 409,
  'work.auction_full': 409,
  'work.auction_expired': 409,
  'work.assignment_done': 409,
  'work.file_unavailable': 409,
} as const satisfies Record<string, number>;

/**
 * Codes fabriqués PAR L'APP, sans réponse de l'API (statut 0) :
 * le client API de HermesCRM (`packages/api-client`) et l'écran de connexion.
 */
export const LOCAL_CODES = ['network', 'bad_response', 'aborted', 'auth.cancelled'] as const;

export type ApiErrorCode = keyof typeof PROBLEM_STATUS;
export type LocalErrorCode = (typeof LOCAL_CODES)[number];
export type ErrorCode = ApiErrorCode | LocalErrorCode;

export const ALL_CODES = [...(Object.keys(PROBLEM_STATUS) as ApiErrorCode[]), ...LOCAL_CODES];

export function isKnownCode(code: string): code is ErrorCode {
  return Object.hasOwn(PROBLEM_STATUS, code) || (LOCAL_CODES as readonly string[]).includes(code);
}

/** Le statut HTTP d'un code (0 pour un code local, 400 pour un code inconnu). */
export function statusOf(code: string): number {
  if (Object.hasOwn(PROBLEM_STATUS, code)) return PROBLEM_STATUS[code as ApiErrorCode];
  return (LOCAL_CODES as readonly string[]).includes(code) ? 0 : 400;
}

// ---------------------------------------------------------------------------
// Ce que l'app fait pour chaque erreur
// ---------------------------------------------------------------------------
/**
 * La RÉACTION de l'app. Le message traduit dit quoi ; la réaction dit quoi faire.
 *
 *  - `sign-in`         la session est finie : on l'oublie et on renvoie à la connexion
 *  - `change-password` on emmène sur l'écran de changement de mot de passe, rien d'autre
 *  - `reauth`          on redemande le mot de passe, puis on refait l'action
 *  - `fix-fields`      on affiche les erreurs sous les champs concernés
 *  - `reload`          les données ont changé ailleurs : on recharge, la personne réessaie
 *  - `retry`           problème passager (réseau, serveur) : bouton « Réessayer »
 *  - `wait`            trop de demandes : on dit combien de temps attendre (Retry-After)
 *  - `forbidden`       pas le droit : on explique, et l'écran devrait déjà cacher l'action
 *  - `not-found`       ça n'existe pas (ou plus) : écran « introuvable », retour en arrière
 *  - `explain`         règle métier : on affiche le message près de l'action
 *  - `bug`             l'app a mal formé sa demande : message générique + n° de requête
 *  - `ignore`          la personne a annulé elle-même : on n'affiche rien
 */
export type Reaction =
  | 'sign-in'
  | 'change-password'
  | 'reauth'
  | 'fix-fields'
  | 'reload'
  | 'retry'
  | 'wait'
  | 'forbidden'
  | 'not-found'
  | 'explain'
  | 'bug'
  | 'ignore';

/** Les exceptions. Tout le reste suit la règle par statut HTTP (`reactionByStatus`). */
const REACTION: Partial<Record<ErrorCode, Reaction>> = {
  // Codes locaux
  network: 'retry',
  bad_response: 'retry',
  aborted: 'ignore',
  'auth.cancelled': 'ignore',
  // Session
  password_change_required: 'change-password',
  reauth_required: 'reauth',
  csrf_rejected: 'reload',
  // Mauvais identifiants : on reste sur le formulaire, ce n'est pas une session finie
  'auth.invalid_credentials': 'explain',
  'auth.wrong_password': 'fix-fields',
  // Des données ont changé entre-temps
  'conflict.version': 'reload',
  // L'app a mal construit sa demande : c'est un bug à remonter
  bad_request: 'bug',
  missing_idempotency_key: 'bug',
  precondition_required: 'bug',
  'conflict.idempotency_mismatch': 'bug',
  // Passager côté serveur
  'auth.unavailable': 'retry',
  files_unavailable: 'retry',
  // Règles métier qui ressemblent à « pas le droit » mais s'expliquent
  'access.email_not_verified': 'explain',
  'access.invitation_email_mismatch': 'explain',
  'access.confirmation_mismatch': 'fix-fields',
  'connector.wrong_category': 'explain',
  'access.invitation_not_found': 'explain',
  // Fichier refusé : on le dit à côté du fichier
  file_too_large: 'explain',
  unsupported_file_type: 'explain',
};

export function reactionByStatus(status: number): Reaction {
  if (status === 401) return 'sign-in';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not-found';
  if (status === 422) return 'fix-fields';
  if (status === 429) return 'wait';
  if (status === 0 || status >= 500) return 'retry';
  if (status === 409 || status === 410) return 'explain';
  return 'bug';
}

export function reactionFor(code: string, status = statusOf(code)): Reaction {
  return REACTION[code as ErrorCode] ?? reactionByStatus(status);
}

// ---------------------------------------------------------------------------
// Erreurs de champ (dans `problem.errors`, avec le code `validation`)
// ---------------------------------------------------------------------------
/**
 * Codes par champ. Ceux du cœur métier (HermesCRM `packages/core`) et ceux de la
 * validation des requêtes (mots-clés Zod), qu'on ramène à quelques messages.
 */
export const FIELD_CODES = [
  'required',
  'invalid',
  'too_long',
  'too_small',
  'too_large',
  'too_many',
  'not_integer',
  'not_found',
  'in_the_future',
  'archived',
  'unknown',
] as const;
export type FieldCode = (typeof FIELD_CODES)[number];

/** Les mots-clés de validation de requête ramenés à nos codes de champ. */
const FIELD_ALIASES: Record<string, FieldCode> = {
  too_big: 'too_long',
  invalid_type: 'invalid',
  invalid_format: 'invalid',
  invalid_value: 'invalid',
  invalid_string: 'invalid',
  invalid_union: 'invalid',
  unrecognized_keys: 'unknown',
};

export function normalizeFieldCode(code: string): FieldCode {
  if ((FIELD_CODES as readonly string[]).includes(code)) return code as FieldCode;
  return FIELD_ALIASES[code] ?? 'invalid';
}
