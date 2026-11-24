# Étape 6 — Les données et les écrans métier

**Le but** : une recette unique pour tous les écrans qui affichent des données de l'API.

## La recette

```
hook (useTasks)  →  4 états : chargement / erreur / vide / liste  →  action (mutation)  →  invalidation
```

### 1. Un hook par donnée (`src/features/business.ts`)

```ts
export function useTasks(businessId: string, filter: TaskFilter) {
  return useQuery({
    queryKey: ['b', businessId, 'tasks', filter],
    queryFn: async () => unwrap(await api.listTasks(businessId, filter)),
  });
}
```

- La **clé de cache** commence **toujours** par `['b', businessId]`. En changeant de commerce, `forgetOtherBusinesses()` efface tout ce qui commence par un autre commerce : impossible d'afficher par erreur les données d'une autre boutique.
- `unwrap()` transforme l'échec en exception `ApiProblem`, pour que React Query le range dans `query.error`.
- `enabled: false` : ne rien demander tant que ce n'est pas utile (ou pas permis). Voir `useOrders` sur l'Accueil.

### 2. Les quatre états (`app/demo/b/[businessId]/tasks.tsx`)

```tsx
if (tasks.isPending) return <ActivityIndicator accessibilityLabel={t('tasks.loading')} />;
if (tasks.isError)   return <ErrorNotice error={tasks.error} onRetry={() => tasks.refetch()} />;
if (tasks.data.tasks.length === 0) return <EmptyState title={t('tasks.empty.title')} />;
return tasks.data.tasks.map(/* … */);
```

### 3. Une action = une mutation, puis invalidation

```ts
useMutation({
  mutationFn: async (taskId) => unwrap(await api.takeTask(businessId, taskId)),
  onSettled: () => client.invalidateQueries({ queryKey: ['b', businessId, 'tasks'] }),
});
```

Après l'action, réussie ou non, les listes de tâches sont rechargées : les compteurs « Mes tâches · 4 » se mettent à jour tout seuls.

### 4. Le filet de sécurité global (`services/query-client.ts`)

Si **n'importe quelle** requête répond « session finie » ou « mot de passe à changer », on réagit une seule fois, ici. Les écrans n'ont pas à le gérer.

## À essayer dans l'app

- Écran **6 · Données** : changer le scénario du faux serveur (normal, lent, vide, erreur, interdit) et voir le **même** écran passer par les quatre états ; changer de commerce et voir le cache se vider.
- Dans la démo, onglet **Tâches** de Floristería Rosa, filtre « Proposées » :
  - « Je la prends » sur *Compter les pivoines* : la tâche passe dans « Mes tâches » ;
  - « Je la prends » sur *Arroser les orchidées* : elle est déjà complète, l'API répond `work.auction_full`.
- Écran **Erreurs** → « Provoquer dans la démo » : le prochain appel échouera avec le code choisi.

## Le mode simplifié

`features/preferences.tsx` garde le réglage ; `visibleTabs` et `visibleMoreItems` le prennent en paramètre (étape 4).

## Pour HermesCRM

Pour chaque écran du Figma (dans l'ordre : équipe, rôles et groupes, puis tâches, commandes, messages…) :

1. les hooks dans `features/<domaine>/`, avec des clés qui commencent par `keys.business(businessId)` ;
2. l'écran dans `app/(app)/b/[businessId]/…`, sans logique métier ;
3. les textes en trois langues ;
4. les quatre états, plus « pas le droit » ;
5. les tests des hooks et des cas importants, et un passage au lecteur d'écran.

Les mises à jour en direct (`features/live` dans HermesCRM) invalident ces mêmes clés quand quelqu'un d'autre modifie quelque chose.
