/**
 * ÉTAPE 6 — Les hooks de données. Un écran n'appelle jamais l'API directement :
 * il utilise ces hooks, qui gèrent le cache, le chargement et les erreurs.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { unwrap } from '@/errors/problem';
import { mockServer, type TaskFilter } from '@/mock-api/server';
import { keys } from '@/services/query-client';

export function useMe() {
  return useQuery({ queryKey: keys.me, queryFn: async () => unwrap(await mockServer.getMe()) });
}

export function useAccess(businessId: string) {
  return useQuery({
    queryKey: keys.access(businessId),
    queryFn: async () => unwrap(await mockServer.getAccess(businessId)),
  });
}

export function useTasks(businessId: string, filter: TaskFilter) {
  return useQuery({
    queryKey: keys.tasks(businessId, filter),
    queryFn: async () => unwrap(await mockServer.listTasks(businessId, filter)),
  });
}

/** `enabled: false` : on ne demande rien tant que ce n'est pas utile (ou pas permis). */
export function useOrders(businessId: string, enabled = true) {
  return useQuery({
    queryKey: keys.orders(businessId),
    queryFn: async () => unwrap(await mockServer.listOrders(businessId)),
    enabled,
  });
}

/**
 * Une action qui modifie : une MUTATION. Quand elle réussit, on « invalide » les listes
 * de tâches de cette entreprise : React Query les recharge toutes seules.
 */
export function useTakeTask(businessId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (taskId: string) => unwrap(await mockServer.takeTask(businessId, taskId)),
    onSettled: () =>
      client.invalidateQueries({ queryKey: [...keys.business(businessId), 'tasks'] }),
  });
}
