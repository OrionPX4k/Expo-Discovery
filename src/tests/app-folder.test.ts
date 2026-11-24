/// <reference types="node" />
/**
 * Garde-fou : `src/app/` ne contient QUE des écrans et des layouts.
 *
 * Expo Router transforme chaque fichier de `src/app/` en route et le charge au démarrage.
 * Un fichier de test placé là est donc exécuté dans l'app : il importe la bibliothèque
 * de test, qui appelle `expect`… qui n'existe pas hors de Jest. Résultat : l'app plante
 * avec « ReferenceError: expect is not defined ». Ce test empêche que ça se reproduise.
 */
import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const APP = join(__dirname, '..', 'app');

function filesIn(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? filesIn(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

it("src/app/ ne contient aucun fichier de test (sinon l'app les charge comme des écrans)", () => {
  const tests = filesIn(APP)
    .filter((file) => /\.(test|spec)\.[jt]sx?$/.test(file))
    .map((file) => relative(APP, file));
  expect(tests).toEqual([]);
});
