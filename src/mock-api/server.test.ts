/**
 * Le faux serveur se comporte comme l'API : mêmes codes dans les mêmes situations.
 * (jest.setup.ts le remet à zéro avant chaque test.)
 */
import { mockServer } from './server';

const ROSA = 'rosa@floristeria-rosa.es';
const PASSWORD = 'fleurs-du-marche';

const codeOf = (r: { ok: boolean; problem?: { code: string } }) => (r.ok ? 'ok' : r.problem?.code);

describe('connexion', () => {
  it('refuse un mauvais mot de passe', async () => {
    expect(codeOf(await mockServer.signIn(ROSA, 'faux'))).toBe('auth.invalid_credentials');
  });

  it('bloque après 5 échecs, avec un délai', async () => {
    for (let i = 0; i < 5; i++) await mockServer.signIn(ROSA, 'faux');
    const r = await mockServer.signIn(ROSA, PASSWORD);
    expect(r).toMatchObject({ ok: false, problem: { code: 'too_many_attempts', retryAfter: 60 } });
  });

  it('refuse un e-mail pas encore confirmé', async () => {
    expect(codeOf(await mockServer.signIn('nuevo@floristeria-rosa.es', PASSWORD))).toBe(
      'auth.email_not_confirmed',
    );
  });

  it('sans session, les données répondent `unauthenticated`', async () => {
    expect(codeOf(await mockServer.getMe())).toBe('unauthenticated');
  });

  it('mot de passe à changer : tout le reste est refusé jusqu’au changement', async () => {
    await mockServer.signIn('ines@atelier-lune.fr', PASSWORD);
    expect(codeOf(await mockServer.getMe())).toBe('password_change_required');
    expect(codeOf(await mockServer.changePassword('court'))).toBe('validation');
    expect(codeOf(await mockServer.changePassword('un-mot-de-passe-solide'))).toBe('ok');
    expect(codeOf(await mockServer.getMe())).toBe('ok');
  });
});

describe('tâches', () => {
  beforeEach(() => mockServer.signIn(ROSA, PASSWORD));

  it('prendre une tâche déjà complète → work.auction_full', async () => {
    expect(codeOf(await mockServer.takeTask('floristeria-rosa', 't6'))).toBe('work.auction_full');
  });

  it('prendre une tâche ouverte la met dans « mes tâches »', async () => {
    expect(codeOf(await mockServer.takeTask('floristeria-rosa', 't3'))).toBe('ok');
    const r = await mockServer.listTasks('floristeria-rosa', 'mine');
    expect(r.ok && r.data.tasks.map((t) => t.id)).toContain('t3');
  });

  it('on ne voit pas les commandes sans le droit', async () => {
    expect(codeOf(await mockServer.listOrders('atelier-lune'))).toBe('forbidden');
  });
});

describe('failNext', () => {
  it('fait échouer le prochain appel, et seulement lui', async () => {
    await mockServer.signIn(ROSA, PASSWORD);
    mockServer.failNext('internal');
    expect(codeOf(await mockServer.getMe())).toBe('internal');
    expect(codeOf(await mockServer.getMe())).toBe('ok');
  });

  it('`session_expired` ferme aussi la session côté serveur', async () => {
    await mockServer.signIn(ROSA, PASSWORD);
    mockServer.failNext('session_expired');
    await mockServer.getMe();
    expect(codeOf(await mockServer.getMe())).toBe('unauthenticated');
  });
});
