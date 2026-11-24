/**
 * La forme d'une erreur renvoyée par l'API : RFC 9457 « problem details » + notre `code`.
 * Copie de HermesCRM `packages/contracts/src/common.ts` (schéma `Problem`).
 *
 * Exemple de réponse HTTP 409 :
 *   {
 *     "type": "https://hermescrm.app/problems/work.auction_full",
 *     "title": "Auction is full",          ← anglais, pour les logs : jamais affiché
 *     "status": 409,
 *     "code": "work.auction_full",         ← stable : c'est LUI qu'on traduit
 *     "requestId": "req-8f2c"              ← à donner au support
 *   }
 */
export interface Problem {
  type: string;
  title: string;
  status: number;
  code: string;
  detail?: string;
  requestId?: string;
  /** Seulement avec `validation` : un problème par champ. */
  errors?: { path: string; code: string }[];
  /** Pas dans le corps : vient de l'en-tête HTTP `Retry-After` (secondes), pour 429. */
  retryAfter?: number;
}

/** Ce que renvoie chaque appel du client API : jamais d'exception, un résultat. */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; problem: Problem };

/**
 * React Query attend une exception quand ça échoue : on enveloppe le Problem dedans,
 * pour que l'écran retrouve son `code` dans `query.error`.
 */
export class ApiProblem extends Error {
  constructor(readonly problem: Problem) {
    super(problem.title);
    this.name = 'ApiProblem';
  }
}

export function unwrap<T>(result: ApiResult<T>): T {
  if (!result.ok) throw new ApiProblem(result.problem);
  return result.data;
}
