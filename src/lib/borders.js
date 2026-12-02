// Контракт МП7 «Через границы». Все функции чистые: без fetch, state и JSX.

// ---------- граф ----------

export function buildGraph(countries) {
  const codes = new Set();
  for (const c of countries || []) {
    if (c && c.cca3) codes.add(c.cca3);
  }
  const sets = new Map();
  for (const code of codes) sets.set(code, new Set());

  for (const c of countries || []) {
    if (!c || !c.cca3) continue;
    for (const b of c.borders || []) {
      if (b === c.cca3 || !codes.has(b)) continue; // неизвестные коды и петли отбрасываем
      sets.get(c.cca3).add(b);
      sets.get(b).add(c.cca3); // симметрия
    }
  }

  const graph = new Map();
  for (const code of [...sets.keys()].sort()) {
    graph.set(code, [...sets.get(code)].sort());
  }
  return graph;
}

function sortedNeighbors(graph, code) {
  return [...(graph.get(code) || [])].sort();
}

// ---------- поиск в ширину ----------

export function shortestPath(graph, from, to) {
  if (!graph || !graph.has(from) || !graph.has(to)) return null;
  if (from === to) return [from];

  const cameFrom = new Map([[from, null]]);
  const queue = [from];
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    for (const next of sortedNeighbors(graph, current)) {
      if (cameFrom.has(next)) continue;
      cameFrom.set(next, current);
      if (next === to) {
        const path = [];
        for (let node = to; node !== null; node = cameFrom.get(node)) path.push(node);
        return path.reverse();
      }
      queue.push(next);
    }
  }
  return null;
}

export function crossings(graph, from, to) {
  const path = shortestPath(graph, from, to);
  return path ? path.length - 1 : null;
}

export function withinCrossings(graph, from, k) {
  if (!graph || !graph.has(from) || !(k >= 1)) return [];

  const dist = new Map([[from, 0]]);
  const queue = [from];
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    const d = dist.get(current);
    if (d >= k) continue;
    for (const next of sortedNeighbors(graph, current)) {
      if (dist.has(next)) continue;
      dist.set(next, d + 1);
      queue.push(next);
    }
  }
  dist.delete(from);
  return [...dist.keys()].sort();
}

// ---------- данные о странах ----------

export function doublyLandlocked(countries) {
  const graph = buildGraph(countries);
  const landlocked = new Map();
  for (const c of countries || []) {
    if (c && c.cca3) landlocked.set(c.cca3, c.landlocked === true);
  }
  const result = [];
  for (const [code, neighbors] of graph) {
    if (!landlocked.get(code)) continue;
    if (neighbors.length === 0) continue;
    if (neighbors.every((n) => landlocked.get(n))) result.push(code);
  }
  return result.sort();
}

export function countryName(country) {
  if (!country) return '';
  return (
    (country.translations && country.translations.rus && country.translations.rus.common) ||
    (country.name && country.name.common) ||
    country.cca3
  );
}

// ---------- «задание дня» и очки ----------

export function dailyIndex(dateISO, n) {
  if (!(n >= 1)) return -1;
  const s = String(dateISO);
  let sum = 0;
  for (let i = 0; i < s.length; i++) sum += s.charCodeAt(i);
  return sum % n;
}

export function scoreGame({ finished, steps, optimal, hints }) {
  if (!finished) return 0;
  const raw = 1000 - 150 * (steps - optimal) - 100 * (hints || 0);
  return Math.max(100, raw);
}

// ---------- состояние игры ----------

export const initialGame = {
  from: null,
  to: null,
  path: [],
  hints: 0,
  status: 'idle',
};

export function gameReducer(state, action, graph) {
  if (!action) return state;
  if (state.status === 'won' || state.status === 'gaveup') return state;

  switch (action.type) {
    case 'START': {
      const { from, to } = action;
      if (from === to || !graph.has(from) || !graph.has(to)) return state;
      return { from, to, path: [from], hints: 0, status: 'playing' };
    }
    case 'MOVE': {
      if (state.status !== 'playing') return state;
      const current = state.path[state.path.length - 1];
      if (!(graph.get(current) || []).includes(action.to)) return state;
      return {
        ...state,
        path: [...state.path, action.to],
        status: action.to === state.to ? 'won' : 'playing',
      };
    }
    case 'UNDO': {
      if (state.status !== 'playing' || state.path.length <= 1) return state;
      return { ...state, path: state.path.slice(0, -1) };
    }
    case 'HINT': {
      if (state.status !== 'playing') return state;
      const current = state.path[state.path.length - 1];
      if (!shortestPath(graph, current, state.to)) return state;
      return { ...state, hints: state.hints + 1 };
    }
    case 'GIVE_UP': {
      if (state.status !== 'playing') return state;
      return { ...state, status: 'gaveup' };
    }
    default:
      return state;
  }
}
