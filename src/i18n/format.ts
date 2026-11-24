/**
 * ÉTAPE 3 — Formater l'argent et les dates selon la langue, avec `Intl`.
 *
 * L'API envoie :
 *  - l'argent en CENTIMES (entier) + la devise : 4800 + 'EUR' ;
 *  - les dates en UTC (ISO 8601) : '2026-11-24T17:00:00.000Z'.
 * C'est l'affichage qui convertit, jamais les calculs.
 */
import type { TFunction } from 'i18next';

/** 4800, 'EUR' → « 48,00 € » (fr), « €48.00 » (en), « 48,00 € » (es). */
export function formatMoney(minor: number, currency: string, locale: string): string {
  const format = new Intl.NumberFormat(locale, { style: 'currency', currency });
  // Toutes les devises n'ont pas 2 décimales (le yen n'en a aucune) : Intl le sait.
  const digits = format.resolvedOptions().maximumFractionDigits ?? 2;
  return format.format(minor / 10 ** digits);
}

/**
 * Une date dans le fuseau de l'ENTREPRISE, pas celui du téléphone : une boutique à Madrid
 * ferme à 20 h heure de Madrid, même si le patron regarde depuis Lisbonne.
 */
export function formatDateTime(
  iso: string,
  locale: string,
  timeZone: string,
  style: 'date' | 'time' | 'datetime' = 'datetime',
): string {
  const options: Intl.DateTimeFormatOptions =
    style === 'date'
      ? { dateStyle: 'medium' }
      : style === 'time'
        ? { timeStyle: 'short' }
        : { dateStyle: 'medium', timeStyle: 'short' };
  return new Intl.DateTimeFormat(locale, { ...options, timeZone }).format(new Date(iso));
}

/**
 * « il y a 5 min », « dans 2 h »… avec les pluriels d'i18next plutôt
 * qu'Intl.RelativeTimeFormat, qui manque sur certains téléphones.
 */
export function formatRelative(iso: string, t: TFunction, now = Date.now()): string {
  const minutes = Math.round((new Date(iso).getTime() - now) / 60_000);
  const abs = Math.abs(minutes);
  if (abs < 1) return t('time.now');
  const [unit, count] =
    abs < 60
      ? (['minutes', abs] as const)
      : abs < 60 * 24
        ? (['hours', Math.round(abs / 60)] as const)
        : (['days', Math.round(abs / 1440)] as const);
  return minutes < 0 ? t(`time.${unit}Ago`, { count }) : t(`time.${unit}Left`, { count });
}
