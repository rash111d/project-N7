// Личный вариант (раздел 4 задания). Номер варианта = номер в журнале; если > 20 — вычесть 20.

const TASKS = ['nearby', 'farthest', 'warmcold', 'region'];

const STARTS = [
  'KAZ', 'UZB', 'KGZ', 'TJK', 'TKM', 'MNG', 'AZE', 'GEO', 'ARM', 'TUR',
  'CHN', 'IND', 'IRN', 'POL', 'DEU', 'FRA', 'ESP', 'EGY', 'BRA', 'USA',
];

// Вариант 1 -> nearby, 2 -> farthest, 3 -> warmcold, 4 -> region, 5 -> nearby ...
export function normalizeVariant(n) {
  const num = Math.floor(Number(n));
  if (!Number.isFinite(num) || num < 1) return 1;
  return ((num - 1) % 20) + 1;
}

export function variantInfo(n) {
  const v = normalizeVariant(n);
  return { number: v, start: STARTS[v - 1], task: TASKS[(v - 1) % 4] };
}
