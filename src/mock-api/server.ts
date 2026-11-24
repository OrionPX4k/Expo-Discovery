/**
 * Un FAUX serveur, en mémoire, qui imite l'API HermesCRM : mêmes formes de réponse
 * (`ApiResult`), mêmes codes d'erreur. Pas besoin de lancer le backend pour la démo.
 *
 * Il sait aussi tricher, pour voir comment l'app réagit :
 *  - `failNext(code)`  : le prochain appel échoue avec ce code ;
 *  - `scenario`        : la liste des tâches revient vide, en erreur, lente, interdite…
 *  - `latency`         : délai de chaque réponse (0 dans les tests).
 *
 * Dans le vrai projet, ce fichier est remplacé par `@hermescrm/api-client`.
 */
import { PROBLEM_STATUS, statusOf, type ErrorCode } from '@/errors/codes';
import type { ApiResult, Problem } from '@/errors/problem';

import { seed, type Account, type Business, type Order, type Task, type TaskFilter } from './seed';

export type { Business, Order, Task, TaskFilter };

export type Scenario = 'normal' | 'slow' | 'empty' | 'error' | 'forbidden';

export interface SessionInfo {
  name: string;
  email: string;
  state: 'active' | 'password_change_required';
}

export interface Me {
  name: string;
  email: string;
  businesses: Pick<Business, 'id' | 'name' | 'place' | 'role'>[];
}

export interface Access {
  modules: string[];
  /** `'*'` = propriétaire : tous les droits. */
  permissions: string[] | '*';
  unreadMessages: number;
}

const MIN_PASSWORD = 12;
const MAX_FAILED_SIGN_INS = 5;

function problem(code: ErrorCode | string, extra: Partial<Problem> = {}): Problem {
  return {
    type: `https://hermescrm.app/problems/${code}`,
    title: code,
    status: statusOf(code),
    code,
    requestId: `req-${Math.random().toString(16).slice(2, 6)}`,
    ...extra,
  };
}

class MockServer {
  latency = 450;
  scenario: Scenario = 'normal';
  private db = seed();
  private session: Account | null = null;
  private forced: Problem | null = null;
  private failedSignIns = 0;

  /** Remet tout à zéro (utilisé par les tests). */
  reset() {
    this.db = seed();
    this.session = null;
    this.forced = null;
    this.failedSignIns = 0;
    this.scenario = 'normal';
  }

  /** Le prochain appel, quel qu'il soit, échouera avec ce code. */
  failNext(code: string) {
    const extra: Partial<Problem> = statusOf(code) === 429 ? { retryAfter: 30 } : {};
    if (code === 'validation') extra.errors = [{ path: 'body.email', code: 'required' }];
    this.forced = problem(code, extra);
  }

  get pendingFailure(): string | null {
    return this.forced?.code ?? null;
  }

  // -------------------------------------------------------------------------
  // Connexion
  // -------------------------------------------------------------------------
  signIn(email: string, password: string) {
    return this.respond<SessionInfo>(() => {
      if (this.failedSignIns >= MAX_FAILED_SIGN_INS) {
        return { ok: false, problem: problem('too_many_attempts', { retryAfter: 60 }) };
      }
      const account = this.db.accounts.find((a) => a.email === email.trim().toLowerCase());
      if (account === undefined || account.password !== password) {
        this.failedSignIns += 1;
        return { ok: false, problem: problem('auth.invalid_credentials') };
      }
      if (!account.confirmed) return { ok: false, problem: problem('auth.email_not_confirmed') };
      this.failedSignIns = 0;
      this.session = account;
      return { ok: true, data: this.sessionInfo(account) };
    }, false);
  }

  resendConfirmation(email: string) {
    return this.respond<null>(() => {
      void email;
      return { ok: true, data: null };
    }, false);
  }

  /** Google / Microsoft : la personne peut fermer la fenêtre, c'est `auth.cancelled`. */
  signInWith(method: 'google' | 'microsoft') {
    return this.respond<SessionInfo>(() => {
      void method;
      return { ok: false, problem: problem('auth.method_unavailable') };
    }, false);
  }

  signOut() {
    this.session = null;
  }

  changePassword(next: string) {
    return this.respond<SessionInfo>(
      (account) => {
        if (next.length < MIN_PASSWORD) {
          return {
            ok: false,
            problem: problem('validation', {
              errors: [{ path: 'body.newPassword', code: 'too_small' }],
            }),
          };
        }
        if (next.toLowerCase().includes(account.name.split(' ')[0]!.toLowerCase())) {
          return { ok: false, problem: problem('password.contains_identity') };
        }
        account.password = next;
        account.mustChangePassword = false;
        return { ok: true, data: this.sessionInfo(account) };
      },
      true,
      true,
    );
  }

  // -------------------------------------------------------------------------
  // Données
  // -------------------------------------------------------------------------
  getMe() {
    return this.respond<Me>((account) => ({
      ok: true,
      data: {
        name: account.name,
        email: account.email,
        businesses: this.db.businesses
          .filter((b) => b.members.includes(account.email))
          .map(({ id, name, place, role }) => ({ id, name, place, role })),
      },
    }));
  }

  getAccess(businessId: string) {
    return this.respond<Access>((account) => {
      const business = this.business(account, businessId);
      if (business === null) return { ok: false, problem: problem('not_found') };
      return {
        ok: true,
        data: {
          modules: business.modules,
          permissions: business.permissions,
          unreadMessages: business.unreadMessages,
        },
      };
    });
  }

  listTasks(businessId: string, filter: TaskFilter) {
    return this.respond<{ tasks: Task[]; counts: Record<TaskFilter, number> }>(
      (account) => {
        if (this.scenario === 'error') return { ok: false, problem: problem('internal') };
        if (this.scenario === 'forbidden')
          return { ok: false, problem: problem('module_disabled') };
        const business = this.business(account, businessId);
        if (business === null) return { ok: false, problem: problem('not_found') };
        const all =
          this.scenario === 'empty' ? [] : this.db.tasks.filter((t) => t.businessId === businessId);
        const pick = (f: TaskFilter) =>
          all.filter((t) => (f === 'all' ? true : f === 'mine' ? t.mine : t.status === 'open'));
        return {
          ok: true,
          data: {
            tasks: pick(filter),
            counts: { mine: pick('mine').length, offered: pick('offered').length, all: all.length },
          },
        };
      },
      true,
      false,
      this.scenario === 'slow' ? 2500 : undefined,
    );
  }

  /** Prendre une tâche proposée à l'équipe (« enchère » dans HermesCRM). */
  takeTask(businessId: string, taskId: string) {
    return this.respond<Task>((account) => {
      const task = this.db.tasks.find((t) => t.id === taskId && t.businessId === businessId);
      if (task === undefined || this.business(account, businessId) === null) {
        return { ok: false, problem: problem('not_found') };
      }
      if (task.status !== 'open') return { ok: false, problem: problem('work.not_auction') };
      if (task.taken >= task.needed) return { ok: false, problem: problem('work.auction_full') };
      task.taken += 1;
      task.mine = true;
      if (task.taken >= task.needed) task.status = 'assigned';
      return { ok: true, data: { ...task } };
    });
  }

  listOrders(businessId: string) {
    return this.respond<Order[]>((account) => {
      const business = this.business(account, businessId);
      if (business === null) return { ok: false, problem: problem('not_found') };
      if (business.permissions !== '*' && !business.permissions.includes('sales.orders.view')) {
        return { ok: false, problem: problem('forbidden') };
      }
      return { ok: true, data: this.db.orders.filter((o) => o.businessId === businessId) };
    });
  }

  // -------------------------------------------------------------------------
  // Mécanique commune
  // -------------------------------------------------------------------------
  private sessionInfo(account: Account): SessionInfo {
    return {
      name: account.name,
      email: account.email,
      state: account.mustChangePassword ? 'password_change_required' : 'active',
    };
  }

  private business(account: Account, id: string): Business | null {
    return this.db.businesses.find((b) => b.id === id && b.members.includes(account.email)) ?? null;
  }

  /**
   * Toutes les réponses passent par ici, comme le middleware de la vraie API :
   *  1. une erreur forcée (`failNext`) passe avant tout ;
   *  2. sans session → `unauthenticated` ;
   *  3. session qui doit changer son mot de passe → `password_change_required`
   *     (sauf pour l'appel qui change justement le mot de passe).
   */
  private respond<T>(
    handler: (account: Account) => ApiResult<T>,
    needsSession = true,
    allowPasswordChange = false,
    delay = this.latency,
  ): Promise<ApiResult<T>> {
    return new Promise((resolve) => {
      const run = (): ApiResult<T> => {
        if (this.forced !== null) {
          const forced = this.forced;
          this.forced = null;
          if (forced.code === 'session_expired' || forced.code === 'unauthenticated') {
            this.session = null;
          }
          if (forced.code === 'password_change_required' && this.session !== null) {
            this.session.mustChangePassword = true;
          }
          return { ok: false, problem: forced };
        }
        if (!needsSession) return handler(undefined as never);
        if (this.session === null) return { ok: false, problem: problem('unauthenticated') };
        if (this.session.mustChangePassword && !allowPasswordChange) {
          return { ok: false, problem: problem('password_change_required') };
        }
        return handler(this.session);
      };
      if (delay <= 0) resolve(run());
      else setTimeout(() => resolve(run()), delay);
    });
  }
}

export const mockServer = new MockServer();

/** Pour l'écran des erreurs : tous les codes que `failNext` sait produire. */
export const INJECTABLE = Object.keys(PROBLEM_STATUS);
