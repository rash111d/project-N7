import { describe, it, expect } from 'vitest';
import mini from './fixtures/mini.json';
import {
  buildGraph, shortestPath, crossings, withinCrossings, doublyLandlocked,
  countryName, dailyIndex, scoreGame, initialGame, gameReducer,
} from './borders.js';

const graph = buildGraph(mini);
const start = (from, to) => gameReducer(initialGame, { type: 'START', from, to }, graph);

describe('buildGraph', () => {
  it('соседи по алфавиту, неизвестные коды отброшены', () => {
    expect(graph.get('KAZ')).toEqual(['CHN', 'KGZ', 'RUS', 'TKM', 'UZB']);
    expect(graph.get('FRA')).toEqual(['DEU']); // AND, BEL... нет в наборе
  });
  it('связи симметричны, даже если в данных они односторонние', () => {
    const g = buildGraph([
      { cca3: 'AAA', borders: ['BBB'] },
      { cca3: 'BBB' },
    ]);
    expect(g.get('AAA')).toEqual(['BBB']);
    expect(g.get('BBB')).toEqual(['AAA']);
  });
  it('страна без границ или без поля borders — пустой массив', () => {
    expect(graph.get('AUS')).toEqual([]);
    expect(graph.get('JPN')).toEqual([]);
  });
});

describe('shortestPath / crossings', () => {
  it('KAZ → FRA', () => {
    expect(shortestPath(graph, 'KAZ', 'FRA')).toEqual(['KAZ', 'RUS', 'POL', 'DEU', 'FRA']);
    expect(crossings(graph, 'KAZ', 'FRA')).toBe(4);
  });
  it('from === to → [from], 0 границ', () => {
    expect(shortestPath(graph, 'KAZ', 'KAZ')).toEqual(['KAZ']);
    expect(crossings(graph, 'KAZ', 'KAZ')).toBe(0);
  });
  it('нет пути (остров, другой материк) → null', () => {
    expect(shortestPath(graph, 'KAZ', 'GBR')).toBeNull();
    expect(crossings(graph, 'KAZ', 'AUS')).toBeNull();
  });
  it('неизвестный код → null', () => {
    expect(shortestPath(graph, 'XXX', 'KAZ')).toBeNull();
    expect(shortestPath(graph, 'KAZ', 'XXX')).toBeNull();
  });
  it('при нескольких кратчайших путях выбирается алфавитный', () => {
    const g = new Map([
      ['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C']],
    ]);
    expect(shortestPath(g, 'A', 'D')).toEqual(['A', 'B', 'D']);
  });
});

describe('withinCrossings', () => {
  it('k = 1', () => {
    expect(withinCrossings(graph, 'KAZ', 1)).toEqual(['CHN', 'KGZ', 'RUS', 'TKM', 'UZB']);
  });
  it('k = 2 включает соседей соседей, без стартовой', () => {
    const r = withinCrossings(graph, 'KAZ', 2);
    expect(r).toContain('POL');
    expect(r).not.toContain('KAZ');
    expect(r).not.toContain('DEU');
  });
  it('k < 1 или неизвестный код → []', () => {
    expect(withinCrossings(graph, 'KAZ', 0)).toEqual([]);
    expect(withinCrossings(graph, 'XXX', 3)).toEqual([]);
  });
  it('остров → []', () => {
    expect(withinCrossings(graph, 'AUS', 5)).toEqual([]);
  });
});

describe('doublyLandlocked', () => {
  it('все соседи тоже без моря, сосед есть', () => {
    const data = [
      { cca3: 'LIE', landlocked: true, borders: ['CHE', 'AUT'] },
      { cca3: 'CHE', landlocked: true, borders: ['LIE', 'AUT', 'FRA'] },
      { cca3: 'AUT', landlocked: true, borders: ['LIE', 'CHE'] },
      { cca3: 'FRA', landlocked: false, borders: ['CHE'] },
      { cca3: 'XXL', landlocked: true, borders: [] },
    ];
    // CHE граничит с FRA (есть море) — не подходит; XXL без соседей — не подходит
    expect(doublyLandlocked(data)).toEqual(['AUT', 'LIE']);
  });
});

describe('countryName', () => {
  it('русское название → английское → код', () => {
    expect(countryName({ cca3: 'KAZ', name: { common: 'Kazakhstan' }, translations: { rus: { common: 'Казахстан' } } })).toBe('Казахстан');
    expect(countryName({ cca3: 'KAZ', name: { common: 'Kazakhstan' } })).toBe('Kazakhstan');
    expect(countryName({ cca3: 'KAZ' })).toBe('KAZ');
  });
});

describe('dailyIndex', () => {
  it('сумма кодов символов по модулю n', () => {
    // '2025-01-01': кодов цифр и дефисов, сумма проверена вручную
    const s = '2025-01-01';
    const sum = [...s].reduce((a, ch) => a + ch.charCodeAt(0), 0);
    expect(dailyIndex(s, 7)).toBe(sum % 7);
  });
  it('n < 1 → -1', () => {
    expect(dailyIndex('2025-01-01', 0)).toBe(-1);
    expect(dailyIndex('2025-01-01', -3)).toBe(-1);
  });
});

describe('scoreGame', () => {
  it('пример из задания', () => {
    expect(scoreGame({ finished: true, steps: 6, optimal: 4, hints: 1 })).toBe(600);
  });
  it('идеальная игра = 1000, не дошёл = 0, минимум 100', () => {
    expect(scoreGame({ finished: true, steps: 4, optimal: 4, hints: 0 })).toBe(1000);
    expect(scoreGame({ finished: false, steps: 4, optimal: 4, hints: 0 })).toBe(0);
    expect(scoreGame({ finished: true, steps: 30, optimal: 4, hints: 5 })).toBe(100);
  });
});

describe('gameReducer', () => {
  it('START создаёт игру; одинаковые и неизвестные коды — тот же объект', () => {
    const s = start('KAZ', 'FRA');
    expect(s).toEqual({ from: 'KAZ', to: 'FRA', path: ['KAZ'], hints: 0, status: 'playing' });
    expect(gameReducer(initialGame, { type: 'START', from: 'KAZ', to: 'KAZ' }, graph)).toBe(initialGame);
    expect(gameReducer(initialGame, { type: 'START', from: 'KAZ', to: 'XXX' }, graph)).toBe(initialGame);
  });
  it('MOVE только в соседа; дошёл → won', () => {
    let s = start('KAZ', 'RUS');
    expect(gameReducer(s, { type: 'MOVE', to: 'FRA' }, graph)).toBe(s);
    s = gameReducer(s, { type: 'MOVE', to: 'RUS' }, graph);
    expect(s.status).toBe('won');
    expect(s.path).toEqual(['KAZ', 'RUS']);
  });
  it('UNDO не убирает стартовую страну', () => {
    let s = start('KAZ', 'FRA');
    expect(gameReducer(s, { type: 'UNDO' }, graph)).toBe(s);
    s = gameReducer(s, { type: 'MOVE', to: 'RUS' }, graph);
    s = gameReducer(s, { type: 'UNDO' }, graph);
    expect(s.path).toEqual(['KAZ']);
  });
  it('HINT считает подсказки, GIVE_UP завершает игру', () => {
    let s = start('KAZ', 'FRA');
    s = gameReducer(s, { type: 'HINT' }, graph);
    expect(s.hints).toBe(1);
    s = gameReducer(s, { type: 'GIVE_UP' }, graph);
    expect(s.status).toBe('gaveup');
  });
  it('после won/gaveup действия игнорируются (тот же объект)', () => {
    let s = start('KAZ', 'RUS');
    s = gameReducer(s, { type: 'MOVE', to: 'RUS' }, graph);
    expect(gameReducer(s, { type: 'UNDO' }, graph)).toBe(s);
    expect(gameReducer(s, { type: 'HINT' }, graph)).toBe(s);
    expect(gameReducer(s, { type: 'START', from: 'KAZ', to: 'FRA' }, graph)).toBe(s);
  });
  it('исходный state не изменяется', () => {
    const s = start('KAZ', 'FRA');
    const copy = JSON.parse(JSON.stringify(s));
    gameReducer(s, { type: 'MOVE', to: 'RUS' }, graph);
    gameReducer(s, { type: 'HINT' }, graph);
    expect(s).toEqual(copy);
  });
});
