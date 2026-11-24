/**
 * Tests de l'ÉTAPE 1 : les thèmes sont complets et LISIBLES (contraste WCAG AA).
 * Si quelqu'un change une couleur et rend un texte illisible, ce test casse.
 */
import { contrastRatio, flatten } from './contrast';
import { themes, type ThemeName } from './tokens';

const AA = 4.5;
const names = Object.keys(themes) as ThemeName[];

describe('contrastRatio', () => {
  it('donne 21 pour du noir sur blanc et 1 pour une couleur sur elle-même', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
    expect(contrastRatio('#FFB020', '#FFB020')).toBeCloseTo(1, 5);
  });

  it('pose une couleur transparente sur le fond qui est dessous', () => {
    expect(flatten('rgba(255,255,255,0.5)', '#000000')).toEqual({ r: 128, g: 128, b: 128, a: 1 });
  });
});

describe.each(names)('thème %s', (name) => {
  const { color, tone } = themes[name];

  it('a exactement les mêmes rôles que le thème des maquettes', () => {
    expect(Object.keys(color).sort()).toEqual(Object.keys(themes.dark.color).sort());
    expect(Object.keys(tone).sort()).toEqual(Object.keys(themes.dark.tone).sort());
  });

  // [texte, fond, fond posé sous le fond]
  const pairs: [string, string, string, string][] = [
    ['texte / fond', color.text, color.background, color.background],
    ['texte doux / carte', color.textSoft, color.card, color.background],
    ['texte secondaire / carte', color.textMuted, color.card, color.background],
    ['texte secondaire / fond', color.textMuted, color.background, color.background],
    ['bouton principal', color.onPrimary, color.primary, color.background],
    ['bouton teinté', color.primaryText, color.primarySoft, color.background],
    ['bouton secondaire', color.text, color.cardRaised, color.background],
    ['danger / fond', color.danger, color.background, color.background],
    ...Object.entries(tone).map(
      ([t, { fg, bg }]) =>
        [`badge ${t} / carte`, fg, bg, color.card] as [string, string, string, string],
    ),
  ];

  it.each(pairs)('%s atteint 4,5:1', (_label, fg, bg, base) => {
    expect(contrastRatio(fg, bg, base)).toBeGreaterThanOrEqual(AA);
  });
});
