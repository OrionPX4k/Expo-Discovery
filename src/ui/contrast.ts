/**
 * Calcul du contraste WCAG entre deux couleurs. Sert aux tests (`tokens.test.ts`) pour
 * prouver que chaque paire texte/fond des thèmes atteint le niveau AA (4,5:1).
 *
 * Les fonds teintés du Figma sont semi-transparents (`rgba(255,176,32,0.16)`) : pour
 * connaître la couleur vraiment affichée, on les « pose » sur le fond qui est dessous.
 */

interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export function parseColor(input: string): Rgba {
  const value = input.trim();
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex?.[1] !== undefined) {
    const n = parseInt(hex[1], 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }
  const rgba = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(value);
  if (rgba !== null) {
    return {
      r: Number(rgba[1]),
      g: Number(rgba[2]),
      b: Number(rgba[3]),
      a: rgba[4] === undefined ? 1 : Number(rgba[4]),
    };
  }
  throw new Error(`Couleur non reconnue : ${input}`);
}

/** La couleur obtenue en posant `top` (éventuellement transparente) sur `bottom` (opaque). */
export function flatten(top: string, bottom: string): Rgba {
  const t = parseColor(top);
  const b = parseColor(bottom);
  const mix = (x: number, y: number) => Math.round(x * t.a + y * (1 - t.a));
  return { r: mix(t.r, b.r), g: mix(t.g, b.g), b: mix(t.b, b.b), a: 1 };
}

function luminance({ r, g, b }: Rgba): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Rapport de contraste, de 1 (aucun) à 21 (noir sur blanc).
 * `background` peut être transparent : il est alors posé sur `base`.
 */
export function contrastRatio(foreground: string, background: string, base = '#000000'): number {
  const bg = flatten(background, base);
  const fg = flatten(foreground, `rgb(${bg.r},${bg.g},${bg.b})`);
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
