/**
 * ÉTAPE 4 — Qui voit quoi.
 *
 * Des fonctions PURES (pas de React, pas d'API) : on leur donne les modules activés et
 * les droits de la personne, elles disent quels onglets et quelles entrées afficher.
 * Pures = faciles à tester (access.test.ts), et la même règle sert partout.
 *
 * Dans HermesCRM, cette règle est aujourd'hui dans le layout du playground
 * (`TABS` dans `app/playground/[businessId]/_layout.tsx`) : c'est elle qu'on extrait.
 */
import type { Access } from '@/mock-api/server';

export function can(access: Access, permission: string): boolean {
  return access.permissions === '*' || access.permissions.includes(permission);
}

interface Rule {
  /** Le module doit être activé pour l'entreprise. */
  module?: string;
  /** La personne doit avoir ce droit. */
  permission?: string;
  /** Caché en mode simplifié (« masque ce qui ne sert pas au quotidien »). */
  advanced?: boolean;
}

function allowed(rule: Rule, access: Access, simplified: boolean): boolean {
  if (rule.module !== undefined && !access.modules.includes(rule.module)) return false;
  if (rule.permission !== undefined && !can(access, rule.permission)) return false;
  if (simplified && rule.advanced === true) return false;
  return true;
}

// ---------------------------------------------------------------------------
// Onglets du bas (Figma › Onglets mobile) : Accueil, Tâches, Commandes, Messages, Plus
// ---------------------------------------------------------------------------
export type TabId = 'home' | 'tasks' | 'orders' | 'messages' | 'more';

const TAB_RULES: Record<TabId, Rule> = {
  home: {},
  tasks: { module: 'work' },
  orders: { module: 'sales', permission: 'sales.orders.view' },
  messages: { module: 'channels', permission: 'channels.inbox.view' },
  more: {},
};

export function visibleTabs(access: Access, simplified = false): Set<TabId> {
  return new Set(
    (Object.keys(TAB_RULES) as TabId[]).filter((id) => allowed(TAB_RULES[id], access, simplified)),
  );
}

// ---------------------------------------------------------------------------
// Entrées de l'écran « Plus » (Figma › Navigation web : « Au quotidien » / « Gestion »)
// ---------------------------------------------------------------------------
export type MoreItemId =
  'dashboard' | 'stock' | 'customers' | 'automations' | 'integrations' | 'team' | 'settings';

const MORE_RULES: Record<MoreItemId, Rule> = {
  dashboard: { module: 'reporting', permission: 'reporting.dashboard.view' },
  stock: { module: 'catalog', permission: 'catalog.items.view' },
  customers: { module: 'customers', permission: 'customers.records.view' },
  automations: { module: 'automations', permission: 'automations.rules.manage', advanced: true },
  integrations: { permission: 'integrations.connections.manage', advanced: true },
  team: {},
  settings: {},
};

export function visibleMoreItems(access: Access, simplified = false): MoreItemId[] {
  return (Object.keys(MORE_RULES) as MoreItemId[]).filter((id) =>
    allowed(MORE_RULES[id], access, simplified),
  );
}
