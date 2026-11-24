/**
 * Transforme n'importe quelle erreur en ce dont un écran a besoin :
 * un message traduit, la réaction à avoir, et les erreurs par champ.
 */
import type { TFunction } from 'i18next';

import { isKnownCode, normalizeFieldCode, reactionFor, type Reaction } from './codes';
import { ApiProblem, type Problem } from './problem';

export interface DescribedError {
  code: string;
  status: number;
  reaction: Reaction;
  /** Le message à afficher, dans la langue de la personne. */
  message: string;
  /** Pour `fix-fields` : nom du champ (dernier morceau du chemin) → message. */
  fields: Record<string, string>;
  /** Pour `wait` : secondes à attendre, si l'API l'a dit. */
  retryAfter?: number;
  /** À afficher en petit pour le support (« Réf. req-8f2c »). */
  requestId?: string;
}

/** Une erreur qui n'est pas un Problem (bug JavaScript…) devient un `bad_response`. */
export function toProblem(error: unknown): Problem {
  if (error instanceof ApiProblem) return error.problem;
  return { type: 'about:blank', title: String(error), status: 0, code: 'bad_response' };
}

export function describeError(error: unknown, t: TFunction): DescribedError {
  const problem = toProblem(error);
  const { code, status } = problem;

  // Un code connu a sa traduction ; un code inconnu (l'API est plus récente que l'app)
  // retombe sur un message générique choisi d'après le statut HTTP.
  const message = isKnownCode(code)
    ? t(`errors:codes.${code}` as never)
    : t(`errors:fallback.${fallbackKey(status)}` as never);

  const fields: Record<string, string> = {};
  for (const issue of problem.errors ?? []) {
    const field = issue.path.split('.').at(-1) ?? issue.path;
    // Le premier problème d'un champ suffit.
    fields[field] ??= t(`errors:fields.${normalizeFieldCode(issue.code)}` as never);
  }

  return {
    code,
    status,
    reaction: reactionFor(code, status),
    message: String(message),
    fields,
    ...(problem.retryAfter !== undefined ? { retryAfter: problem.retryAfter } : {}),
    ...(problem.requestId !== undefined ? { requestId: problem.requestId } : {}),
  };
}

function fallbackKey(status: number): 'forbidden' | 'notFound' | 'conflict' | 'server' | 'other' {
  if (status === 401 || status === 403) return 'forbidden';
  if (status === 404 || status === 410) return 'notFound';
  if (status === 409 || status === 412) return 'conflict';
  if (status === 0 || status >= 500) return 'server';
  return 'other';
}
