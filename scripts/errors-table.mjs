#!/usr/bin/env node
/**
 * Régénère le tableau des codes de docs/ERREURS.md à partir du code :
 * src/errors/codes.ts (codes, statuts, réactions) + src/i18n/locales/fr/errors.json.
 *
 *   npm run docs:errors
 *
 * Node 22.18+ lit les fichiers .ts directement (suppression des types).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { PROBLEM_STATUS, LOCAL_CODES, reactionFor, statusOf } = await import(
  join(root, 'src/errors/codes.ts')
);
const fr = JSON.parse(readFileSync(join(root, 'src/i18n/locales/fr/errors.json'), 'utf8'));

const message = (code) => code.split('.').reduce((node, part) => node?.[part], fr.codes) ?? '—';

const GROUPS = [
  ['Codes locaux (fabriqués par l’app, statut 0)', (c) => LOCAL_CODES.includes(c)],
  [
    'Requête et session',
    (c) => !c.includes('.') && !['forbidden', 'module_disabled', 'not_found'].includes(c),
  ],
  [
    'Partagés',
    (c) => ['forbidden', 'module_disabled', 'not_found'].includes(c) || c.startsWith('conflict.'),
  ],
  ['Connexion et mot de passe', (c) => c.startsWith('auth.') || c.startsWith('password.')],
  ['Accès : commerces, équipe, rôles, invitations', (c) => c.startsWith('access.')],
  ['Tâches', (c) => c.startsWith('work.')],
  ['Ventes et clients', (c) => c.startsWith('sales.') || c.startsWith('customers.')],
  ['Catalogue et stock', (c) => c.startsWith('catalog.') || c.startsWith('connector.')],
  ['Expéditions', (c) => c.startsWith('fulfilment.')],
  ['Messagerie', (c) => c.startsWith('channels.')],
  ['Automatisations, fichiers, intégrations', (c) => /^(automations|files|integrations)\./.test(c)],
];

const all = [...LOCAL_CODES, ...Object.keys(PROBLEM_STATUS)];
const seen = new Set();
let out = '';
for (const [title, match] of GROUPS) {
  const codes = all.filter((c) => !seen.has(c) && match(c));
  codes.forEach((c) => seen.add(c));
  out += `\n### ${title}\n\n| Code | HTTP | Réaction | Message affiché (FR) |\n| --- | --- | --- | --- |\n`;
  for (const code of codes) {
    const status = statusOf(code);
    out += `| \`${code}\` | ${status === 0 ? '—' : status} | \`${reactionFor(code)}\` | ${message(code)} |\n`;
  }
}
const missing = all.filter((c) => !seen.has(c));
if (missing.length > 0) throw new Error(`Codes sans groupe : ${missing.join(', ')}`);

const file = join(root, 'docs/ERREURS.md');
const doc = readFileSync(file, 'utf8');
const start = '<!-- codes:start -->';
const end = '<!-- codes:end -->';
const next = doc.replace(new RegExp(`${start}[\\s\\S]*${end}`), `${start}\n${out}\n${end}`);
writeFileSync(file, next);
console.log(`docs/ERREURS.md : ${all.length} codes écrits.`);
