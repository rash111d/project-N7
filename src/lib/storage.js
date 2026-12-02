// Безопасная работа с localStorage (приватный режим / повреждённый JSON не ломают приложение).

const HISTORY_KEY = 'borders:history';
const BEST_KEY = 'borders:best';
const SAVED_KEY = 'borders:saved';

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* хранилище недоступно — игра работает без сохранения */
  }
}

function remove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function getHistory() {
  const h = read(HISTORY_KEY, []);
  return Array.isArray(h) ? h : [];
}

export function addHistory(entry) {
  const next = [entry, ...getHistory()].slice(0, 20); // последние 20 игр
  write(HISTORY_KEY, next);
  if (entry.status === 'won') {
    const best = getBest();
    if (!best || entry.score > best.score) write(BEST_KEY, entry);
  }
  return next;
}

export function getBest() {
  const b = read(BEST_KEY, null);
  return b && typeof b === 'object' ? b : null;
}

// Незавершённая игра (для «продолжить после перезагрузки»)
export function getSavedGame() {
  const s = read(SAVED_KEY, null);
  if (!s || s.status !== 'playing' || !Array.isArray(s.path) || s.path.length === 0) return null;
  return s;
}
export function saveGame(state) {
  write(SAVED_KEY, state);
}
export function clearSavedGame() {
  remove(SAVED_KEY);
}
