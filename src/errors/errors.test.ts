/**
 * Tests des ERREURS : chaque code de l'API a un message dans chaque langue, une
 * réaction, et les cas particuliers (champs, code inconnu, attente) sont bien gérés.
 * Quand l'API ajoute un code, ce test rappelle d'ajouter sa traduction.
 */
import i18n from '@/i18n';
import { LANGUAGES } from '@/i18n/resources';

import { ALL_CODES, reactionFor, statusOf } from './codes';
import { describeError } from './describe';
import { ApiProblem, type Problem } from './problem';

const problem = (code: string, extra: Partial<Problem> = {}) =>
  new ApiProblem({ type: '', title: code, status: statusOf(code), code, ...extra });

describe.each(LANGUAGES)('messages en %s', (lng) => {
  it.each(ALL_CODES)('« %s » a sa traduction', (code) => {
    expect(i18n.exists(`errors:codes.${code}`, { lng, fallbackLng: false })).toBe(true);
  });
});

describe('reactionFor', () => {
  it.each([
    ['unauthenticated', 'sign-in'],
    ['session_expired', 'sign-in'],
    ['password_change_required', 'change-password'],
    ['auth.invalid_credentials', 'explain'],
    ['validation', 'fix-fields'],
    ['password.too_short', 'fix-fields'],
    ['conflict.version', 'reload'],
    ['rate_limited', 'wait'],
    ['fulfilment.refresh_too_soon', 'wait'],
    ['forbidden', 'forbidden'],
    ['not_found', 'not-found'],
    ['work.auction_full', 'explain'],
    ['internal', 'retry'],
    ['network', 'retry'],
    ['missing_idempotency_key', 'bug'],
    ['auth.cancelled', 'ignore'],
  ])('%s → %s', (code, reaction) => {
    expect(reactionFor(code)).toBe(reaction);
  });

  it('un code inconnu suit la règle par statut HTTP', () => {
    expect(reactionFor('work.something_new', 409)).toBe('explain');
    expect(reactionFor('something_new', 503)).toBe('retry');
  });
});

describe('describeError', () => {
  const t = i18n.getFixedT('fr');

  it('traduit le code, jamais le titre anglais de l’API', () => {
    const d = describeError(problem('work.auction_full'), t);
    expect(d.message).toBe('Trop tard : assez de personnes ont déjà pris cette tâche.');
    expect(d.message).not.toContain('work.auction_full');
  });

  it('range les erreurs de champ sous le nom du champ', () => {
    const d = describeError(
      problem('validation', {
        errors: [
          { path: 'body.email', code: 'required' },
          { path: 'body.name', code: 'too_big' },
        ],
      }),
      t,
    );
    expect(d.reaction).toBe('fix-fields');
    expect(d.fields).toEqual({ email: 'Obligatoire.', name: 'Trop long.' });
  });

  it('garde le délai d’attente et le numéro de requête', () => {
    const d = describeError(problem('rate_limited', { retryAfter: 30, requestId: 'req-1' }), t);
    expect(d).toMatchObject({ reaction: 'wait', retryAfter: 30, requestId: 'req-1' });
  });

  it('un code inconnu reçoit un message générique d’après son statut', () => {
    const d = describeError(
      new ApiProblem({ type: '', title: 'New', status: 409, code: 'sales.brand_new' }),
      t,
    );
    expect(d.message).toBe('Impossible pour le moment.');
  });

  it('une erreur JavaScript devient un « bad_response » qu’on peut réessayer', () => {
    const d = describeError(new TypeError('boom'), t);
    expect(d).toMatchObject({ code: 'bad_response', reaction: 'retry' });
  });
});
