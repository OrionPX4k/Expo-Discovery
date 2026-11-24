/**
 * ÉTAPE 6 — Le cache des données (React Query).
 *
 * Toutes les données viennent de l'API à travers des hooks `useQuery`. React Query les
 * garde en cache, sait si elles chargent, ont échoué, sont périmées…
 *
 * Une règle compte plus que les autres : les clés de cache d'une entreprise commencent
 * TOUJOURS par ['b', businessId]. Changer d'entreprise efface tout ce qui commence par
 * l'ancienne : impossible d'afficher par erreur les données d'une autre boutique.
 */
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { reactionFor } from '@/errors/codes';
import { ApiProblem } from '@/errors/problem';
import type { TaskFilter } from '@/mock-api/server';

type AuthReaction = 'sign-in' | 'change-password';
let onAuthProblem: (reaction: AuthReaction) => void = () => undefined;

/** La session s'inscrit ici pour être prévenue quand l'API la refuse. */
export function setAuthProblemHandler(handler: (reaction: AuthReaction) => void) {
  onAuthProblem = handler;
}

/**
 * Filet de sécurité global : si N'IMPORTE QUELLE requête répond « session finie » ou
 * « mot de passe à changer », on réagit ici une seule fois, au lieu de le gérer
 * dans chaque écran.
 */
function handleGlobally(error: unknown) {
  if (!(error instanceof ApiProblem)) return;
  const reaction = reactionFor(error.problem.code, error.problem.status);
  if (reaction === 'sign-in' || reaction === 'change-password') onAuthProblem(reaction);
}

export function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: handleGlobally }),
    mutationCache: new MutationCache({ onError: handleGlobally }),
    defaultOptions: {
      // Réessayer une erreur HTTP ne change rien ; le bouton « Réessayer » est là pour ça.
      queries: { retry: false, staleTime: 30_000 },
      mutations: { retry: false },
    },
  });
}

export const queryClient = createQueryClient();

export const keys = {
  me: ['me'] as const,
  business: (businessId: string) => ['b', businessId] as const,
  access: (businessId: string) => ['b', businessId, 'access'] as const,
  tasks: (businessId: string, filter: TaskFilter) => ['b', businessId, 'tasks', filter] as const,
  orders: (businessId: string) => ['b', businessId, 'orders'] as const,
};

/** À appeler quand on change d'entreprise : oublie tout ce qui concerne les autres. */
export function forgetOtherBusinesses(client: QueryClient, keep: string) {
  client.removeQueries({
    predicate: (query) => query.queryKey[0] === 'b' && query.queryKey[1] !== keep,
  });
}
