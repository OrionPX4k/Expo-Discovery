/**
 * Tests de l'ÉTAPE 4 : qui voit quels onglets. Des fonctions pures : pas d'écran à
 * afficher, on donne des droits et on regarde le résultat.
 */
import type { Access } from '@/mock-api/server';

import { can, visibleMoreItems, visibleTabs } from './access';

const owner: Access = {
  modules: ['work', 'sales', 'channels', 'catalog', 'customers', 'reporting', 'automations'],
  permissions: '*',
  unreadMessages: 0,
};

const seller: Access = {
  modules: ['work', 'channels', 'catalog', 'customers'],
  permissions: ['work.tasks.claim', 'channels.inbox.view', 'catalog.items.view'],
  unreadMessages: 0,
};

describe('can', () => {
  it('un propriétaire a tous les droits', () => {
    expect(can(owner, 'n.importe.quoi')).toBe(true);
  });
  it('les autres n’ont que les leurs', () => {
    expect(can(seller, 'work.tasks.claim')).toBe(true);
    expect(can(seller, 'sales.orders.view')).toBe(false);
  });
});

describe('visibleTabs', () => {
  it('un propriétaire voit les cinq onglets', () => {
    expect([...visibleTabs(owner)]).toEqual(['home', 'tasks', 'orders', 'messages', 'more']);
  });

  it('une vendeuse sans droit sur les commandes ne voit pas « Commandes »', () => {
    expect(visibleTabs(seller).has('orders')).toBe(false);
    expect(visibleTabs(seller).has('messages')).toBe(true);
  });

  it('un module désactivé cache son onglet, même pour un propriétaire', () => {
    const noSales = { ...owner, modules: owner.modules.filter((m) => m !== 'sales') };
    expect(visibleTabs(noSales).has('orders')).toBe(false);
  });
});

describe('visibleMoreItems', () => {
  it('le mode simplifié cache automatisations et intégrations', () => {
    expect(visibleMoreItems(owner)).toContain('automations');
    expect(visibleMoreItems(owner, true)).not.toContain('automations');
    expect(visibleMoreItems(owner, true)).not.toContain('integrations');
    expect(visibleMoreItems(owner, true)).toContain('team');
  });

  it('une vendeuse ne voit ni le tableau de bord ni les automatisations', () => {
    expect(visibleMoreItems(seller)).toEqual(['stock', 'team', 'settings']);
  });
});
