import { describe, it, expect } from 'vitest';
import mini from './fixtures/mini.json';
import { buildGraph } from './borders.js';
import { variantInfo, normalizeVariant } from './variant.js';
import {
  distancesFrom, farthestCountry, dailyTarget, todayISO, warmCold, shareText,
} from './extras.js';

const graph = buildGraph(mini);

describe('extras', () => {
  it('farthestCountry: максимум границ, при равенстве — алфавит кода', () => {
    const g = new Map([
      ['A', ['B']], ['B', ['A', 'C', 'D']], ['C', ['B']], ['D', ['B']],
    ]);
    expect(farthestCountry(g, 'A')).toEqual({ code: 'C', crossings: 2 });
    expect(farthestCountry(graph, 'KAZ')).toEqual({ code: 'FRA', crossings: 4 });
  });
  it('farthestCountry: у острова нет далёкой страны', () => {
    expect(farthestCountry(graph, 'AUS')).toBeNull();
  });
  it('distancesFrom', () => {
    expect(distancesFrom(graph, 'KAZ').get('DEU')).toBe(3);
  });
  it('dailyTarget: достижимая страна, не сама стартовая', () => {
    const t = dailyTarget(graph, 'KAZ', '2025-03-14');
    expect(t).not.toBeNull();
    expect(t).not.toBe('KAZ');
    expect(t).not.toBe('GBR'); // недостижима по суше
  });
  it('dailyTarget: остров → null', () => {
    expect(dailyTarget(graph, 'AUS', '2025-03-14')).toBeNull();
  });
  it('todayISO: местная дата с нулями', () => {
    expect(todayISO(new Date(2025, 0, 5))).toBe('2025-01-05');
  });
  it('warmCold', () => {
    expect(warmCold(4, 3)).toBe('warm');
    expect(warmCold(3, 4)).toBe('cold');
    expect(warmCold(3, 3)).toBe('same');
  });
  it('shareText', () => {
    expect(shareText({ from: 'KAZ', to: 'FRA', steps: 4, optimal: 4, score: 1000 }))
      .toBe('KAZ → FRA: 4 из 4, 1000 очков');
  });
  it('variantInfo: номер > 20 вычитает 20, задача по таблице', () => {
    expect(variantInfo(1)).toEqual({ number: 1, start: 'KAZ', task: 'nearby' });
    expect(variantInfo(22)).toEqual({ number: 2, start: 'UZB', task: 'farthest' });
    expect(variantInfo(7).task).toBe('warmcold');
    expect(variantInfo(20)).toEqual({ number: 20, start: 'USA', task: 'region' });
    expect(normalizeVariant(40)).toBe(20);
  });
});
