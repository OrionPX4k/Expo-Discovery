/**
 * Test d'intégration des ÉTAPES 4 et 5 : la vraie navigation (Expo Router), les vrais
 * écrans, le faux serveur. On joue un parcours comme une personne le ferait.
 *
 * `renderRouter` reçoit la liste des routes : on lui donne les fichiers de `app/demo`
 * et une racine de test avec les mêmes Providers que `app/_layout.tsx` (sans polices).
 *
 * Ce test n'est PAS dans `src/app/` : Expo Router prend chaque fichier de ce dossier pour
 * un écran et le charge dans l'app, qui plantait alors au démarrage avec
 * « expect is not defined ». Voir `app-folder.test.ts`.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { Slot } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import i18n from '@/i18n';
import { PreferencesProvider } from '@/features/preferences';
import { SessionProvider } from '@/features/session';
import { mockServer } from '@/mock-api/server';
import { createQueryClient } from '@/services/query-client';
import { ThemeProvider } from '@/ui';

import DemoLayout from '@/app/demo/_layout';
import BusinessTabs from '@/app/demo/b/[businessId]/_layout';
import BusinessHome from '@/app/demo/b/[businessId]/index';
import Messages from '@/app/demo/b/[businessId]/messages';
import More from '@/app/demo/b/[businessId]/more';
import Orders from '@/app/demo/b/[businessId]/orders';
import Tasks from '@/app/demo/b/[businessId]/tasks';
import ChangePassword from '@/app/demo/change-password';
import Businesses from '@/app/demo/index';
import SignIn from '@/app/demo/sign-in';

function TestRoot() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={createQueryClient()}>
        <SessionProvider>
          <PreferencesProvider>
            <Slot />
          </PreferencesProvider>
        </SessionProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

const routes = {
  _layout: TestRoot,
  'demo/_layout': DemoLayout,
  'demo/sign-in': SignIn,
  'demo/change-password': ChangePassword,
  'demo/index': Businesses,
  'demo/b/[businessId]/_layout': BusinessTabs,
  'demo/b/[businessId]/index': BusinessHome,
  'demo/b/[businessId]/tasks': Tasks,
  'demo/b/[businessId]/orders': Orders,
  'demo/b/[businessId]/messages': Messages,
  'demo/b/[businessId]/more': More,
};

async function signIn(email: string) {
  await fireEvent.changeText(screen.getByLabelText('E-mail'), email);
  await fireEvent.press(screen.getByRole('button', { name: 'Continuer' }));
  await fireEvent.changeText(screen.getByLabelText('Mot de passe'), 'fleurs-du-marche');
  await fireEvent.press(screen.getByRole('button', { name: 'Se connecter' }));
}

beforeAll(() => i18n.changeLanguage('fr'));

it('sans session, la garde envoie sur la connexion', async () => {
  const app = renderRouter(routes, { initialUrl: '/demo/b/floristeria-rosa/tasks' });
  await app;
  expect(app.getPathname()).toBe('/demo/sign-in');
  expect(screen.getByRole('header', { name: /La boutique/ })).toBeOnTheScreen();
});

it('un mauvais mot de passe affiche le message traduit, sans changer d’écran', async () => {
  const app = renderRouter(routes, { initialUrl: '/demo' });
  await app;
  await fireEvent.changeText(screen.getByLabelText('E-mail'), 'rosa@floristeria-rosa.es');
  await fireEvent.press(screen.getByRole('button', { name: 'Continuer' }));
  await fireEvent.changeText(screen.getByLabelText('Mot de passe'), 'faux');
  await fireEvent.press(screen.getByRole('button', { name: 'Se connecter' }));
  expect(await screen.findByText('E-mail ou mot de passe incorrect.')).toBeOnTheScreen();
  expect(app.getPathname()).toBe('/demo/sign-in');
});

it('connexion → commerces → onglets selon les droits', async () => {
  const app = renderRouter(routes, { initialUrl: '/demo' });
  await app;
  await signIn('rosa@floristeria-rosa.es');

  // La garde change d'écran toute seule une fois connecté.
  await waitFor(() => expect(app.getPathname()).toBe('/demo'));
  await fireEvent.press(await screen.findByRole('button', { name: /Atelier Lune/ }));

  // Atelier Lune : Rosa y est vendeuse → pas d'onglet « Commandes ».
  await screen.findByText('Bonjour Rosa');
  expect(screen.queryByRole('button', { name: /Commandes/ })).toBeNull();
  expect(screen.getAllByText('Tâches').length).toBeGreaterThan(0);
});

it('une session qui expire renvoie à la connexion, quel que soit l’écran', async () => {
  const app = renderRouter(routes, { initialUrl: '/demo' });
  await app;
  await signIn('rosa@floristeria-rosa.es');
  await waitFor(() => expect(app.getPathname()).toBe('/demo'));

  // Le prochain appel du serveur répondra « session expirée ».
  mockServer.failNext('session_expired');
  await fireEvent.press(await screen.findByRole('button', { name: /Floristería Rosa/ }));

  await waitFor(() => expect(app.getPathname()).toBe('/demo/sign-in'));
});

it('un mot de passe à changer bloque tout le reste', async () => {
  const app = renderRouter(routes, { initialUrl: '/demo' });
  await app;
  await signIn('ines@atelier-lune.fr');
  await waitFor(() => expect(app.getPathname()).toBe('/demo/change-password'));

  // Trop court : l'erreur s'affiche sous le champ.
  await fireEvent.changeText(screen.getByLabelText('Nouveau mot de passe'), 'court');
  await fireEvent.press(screen.getByRole('button', { name: 'Enregistrer le mot de passe' }));
  expect(await screen.findByText('Trop petit.')).toBeOnTheScreen();

  await fireEvent.changeText(
    screen.getByLabelText('Nouveau mot de passe'),
    'un-mot-de-passe-solide',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Enregistrer le mot de passe' }));
  await waitFor(() => expect(app.getPathname()).toBe('/demo'));
  await act(async () => undefined);
});
