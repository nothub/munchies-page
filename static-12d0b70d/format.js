// Twins of the functions in internal/site/format.go. Change both together.
import { t } from './words.js';

const fractions = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];

export function formatCount(n) {
  if (n >= 10) return String(Math.round(n));
  let whole = Math.trunc(n);
  const rest = n - whole;
  let best = fractions[0];
  for (const f of fractions) {
    if (Math.abs(rest - f[0]) < Math.abs(rest - best[0])) best = f;
  }
  if (best[0] === 1) whole++;
  if (whole === 0) return best[1] || '¼';
  return whole + best[1];
}

export function formatWeight(n) {
  return String(n >= 10 ? Math.round(n) : Math.round(n * 10) / 10).replace('.', t('decimal'));
}

export function formatAmount(amount, to, unit, grams) {
  const format = unit === 'g' || unit === 'ml' ? formatWeight : formatCount;
  const text = format(amount) + (to > 0 ? '–' + format(to) : '');
  if (unit === 'piece' || unit === '') return text;
  if (unit === 'g' || unit === 'ml') return `${text} ${unit}`;
  const name = formatUnit(unit, to > 0 ? to : amount);
  if (unit === 'tbsp' || unit === 'tsp') return `${formatWeight(grams)} g (${text} ${name})`;
  return `${text} ${name}`;
}

export function formatUnit(unit, n) {
  return t(n <= 1 ? `unit.${unit}` : `units.${unit}`);
}
