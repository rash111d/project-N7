// Вспомогательные чистые функции приложения (не входят в контракт borders.js).
import { dailyIndex, withinCrossings } from './borders.js';

// Расстояния (в границах) от одной страны до всех достижимых.
export function distancesFrom(graph, from) {
  const dist = new Map();
  if (!graph || !graph.has(from)) return dist;
  dist.set(from, 0);
  const queue = [from];
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    for (const next of [...graph.get(current)].sort()) {
      if (dist.has(next)) continue;
      dist.set(next, dist.get(current) + 1);
      queue.push(next);
    }
  }
  return dist;
}

// «Самая далёкая страна»: максимум границ; при равенстве — первая по алфавиту кода.
export function farthestCountry(graph, from) {
  const dist = distancesFrom(graph, from);
  let best = null;
  for (const code of [...dist.keys()].sort()) {
    if (code === from) continue;
    if (best === null || dist.get(code) > dist.get(best)) best = code;
  }
  return best === null ? null : { code: best, crossings: dist.get(best) };
}

// Цель «задания дня»: страна с индексом dailyIndex(date, n) среди достижимых из start (без неё самой).
export function dailyTarget(graph, start, dateISO) {
  const reachable = withinCrossings(graph, start, Infinity); // уже по алфавиту, без start
  const i = dailyIndex(dateISO, reachable.length);
  return i < 0 ? null : reachable[i];
}

// Сегодняшняя дата по местному времени в формате ГГГГ-ММ-ДД.
export function todayISO(now = new Date()) {
  const y = String(now.getFullYear()).padStart(4, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// «Тепло / холодно»: стало ли до цели меньше границ после последнего хода.
export function warmCold(before, after) {
  if (before == null || after == null) return null;
  if (after < before) return 'warm';
  if (after > before) return 'cold';
  return 'same';
}

export function shareText({ from, to, steps, optimal, score }) {
  return `${from} → ${to}: ${steps} из ${optimal}, ${score} очков`;
}
