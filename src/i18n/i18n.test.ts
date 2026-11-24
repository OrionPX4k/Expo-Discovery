/**
 * Tests de l'ÉTAPE 3 : aucune traduction ne manque, les pluriels sont complets pour
 * chaque langue, et l'argent / les dates s'affichent comme attendu.
 */
import i18n, { pickLanguage } from '.';
import { formatDateTime, formatMoney, formatRelative } from './format';
import { LANGUAGES, resources } from './resources';

type Tree = { [key: string]: string | Tree };

/** Toutes les clés « à plat » d'un fichier : { a: { b: 'x' } } → ['a.b']. */
function flatKeys(tree: Tree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [`${prefix}${key}`] : flatKeys(value, `${prefix}${key}.`),
  );
}

const PLURAL = /_(zero|one|two|few|many|other)$/;
const base = (key: string) => key.replace(PLURAL, '');

describe.each(['common', 'errors'] as const)('namespace %s', (ns) => {
  const reference = new Set(flatKeys(resources.en[ns] as Tree).map(base));

  it.each(LANGUAGES)('%s a les mêmes clés que l’anglais', (lang) => {
    const keys = new Set(flatKeys(resources[lang][ns] as Tree).map(base));
    expect([...keys].sort()).toEqual([...reference].sort());
  });

  it.each(LANGUAGES)('%s a toutes les formes de pluriel de sa langue', (lang) => {
    const keys = new Set(flatKeys(resources[lang][ns] as Tree));
    // Les catégories viennent des règles CLDR : en = one/other ; fr, es = one/many/other.
    const categories = new Intl.PluralRules(lang).resolvedOptions().pluralCategories;
    // Une clé n'est un pluriel que si sa forme `_other` existe : le code d'erreur
    // `files.too_many` finit par « _many » sans être un pluriel !
    const plurals = [...keys]
      .filter((k) => PLURAL.test(k) && keys.has(`${base(k)}_other`))
      .map(base);
    for (const key of new Set(plurals)) {
      for (const category of categories) {
        expect(keys).toContain(`${key}_${category}`);
      }
    }
  });
});

describe('pickLanguage', () => {
  it('prend la première langue de l’appareil qu’on connaît', () => {
    expect(pickLanguage([{ languageCode: 'ca' }, { languageCode: 'es' }])).toBe('es');
  });
  it('retombe sur l’anglais', () => {
    expect(pickLanguage([{ languageCode: 'de' }])).toBe('en');
    expect(pickLanguage([])).toBe('en');
  });
});

describe('t()', () => {
  beforeAll(() => i18n.changeLanguage('fr'));

  it('interpole et choisit le bon pluriel', () => {
    expect(i18n.t('i18nDemo.welcome', { name: 'Rosa' })).toBe('Bienvenue, Rosa !');
    expect(i18n.t('i18nDemo.tasks', { count: 0 })).toBe('Aucune tâche');
    expect(i18n.t('i18nDemo.tasks', { count: 1 })).toBe('1 tâche');
    expect(i18n.t('i18nDemo.tasks', { count: 3 })).toBe('3 tâches');
  });

  it('retombe sur l’anglais pour une langue inconnue', () => {
    expect(i18n.t('i18nDemo.welcome', { name: 'Rosa', lng: 'de' })).toBe('Welcome, Rosa!');
  });
});

describe('format', () => {
  // Intl insère des espaces insécables : on les remplace pour comparer simplement.
  const plain = (s: string) => s.replace(/[  ]/g, ' ');

  it('convertit des centimes en montant', () => {
    expect(plain(formatMoney(4800, 'EUR', 'fr'))).toBe('48,00 €');
    expect(formatMoney(4800, 'EUR', 'en')).toBe('€48.00');
    expect(plain(formatMoney(4800, 'JPY', 'fr'))).toBe('4 800 JPY');
  });

  it('affiche une date dans le fuseau du commerce', () => {
    const iso = '2026-12-24T17:30:00.000Z';
    expect(formatDateTime(iso, 'fr', 'Europe/Madrid', 'time')).toBe('18:30');
    expect(formatDateTime(iso, 'fr', 'America/Mexico_City', 'time')).toBe('11:30');
  });

  it('dit « il y a » et « reste » avec les pluriels', () => {
    const now = Date.parse('2026-11-24T12:00:00Z');
    const t = i18n.getFixedT('fr');
    expect(formatRelative('2026-11-24T11:55:00Z', t, now)).toBe('il y a 5 minutes');
    expect(formatRelative('2026-11-24T13:00:00Z', t, now)).toBe('reste 1 h');
    expect(formatRelative('2026-11-24T12:00:20Z', t, now)).toBe("à l'instant");
  });
});
