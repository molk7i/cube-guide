import { describe, expect, it } from 'vitest';
import { EMPTY_INPUT, netCell } from './net';
import { facelet } from '../cube';

describe('展開図の配置', () => {
  it('54 マスがすべて違う場所にあり、9 行 × 12 列に収まる', () => {
    const keys = new Set<string>();
    for (let i = 0; i < 54; i++) {
      const { row, col } = netCell(i);
      expect(row).toBeGreaterThanOrEqual(0); expect(row).toBeLessThan(9);
      expect(col).toBeGreaterThanOrEqual(0); expect(col).toBeLessThan(12);
      keys.add(`${row},${col}`);
    }
    expect(keys.size).toBe(54);
  });

  it('となり合う面のマスが、展開図でも接している', () => {
    // U の 7 番（左手前）の真下は F の 1 番
    const u7 = netCell(facelet('U', 7)), f1 = netCell(facelet('F', 1));
    expect(f1).toEqual({ row: u7.row + 1, col: u7.col });
    // F の 3 番（右上）の右は R の 1 番
    const f3 = netCell(facelet('F', 3)), r1 = netCell(facelet('R', 1));
    expect(r1).toEqual({ row: f3.row, col: f3.col + 1 });
    // F の 7 番（左下）の真下は D の 1 番
    const f7 = netCell(facelet('F', 7)), d1 = netCell(facelet('D', 1));
    expect(d1).toEqual({ row: f7.row + 1, col: f7.col });
  });

  it('何も入力していない状態は、中心だけ塗ってある', () => {
    expect(EMPTY_INPUT).toHaveLength(54);
    expect([...EMPTY_INPUT].filter(c => c !== '?').join('')).toBe('URFDLB');
  });
});
