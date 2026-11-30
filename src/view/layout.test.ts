import { describe, expect, it } from 'vitest';
import { cubiePositions, stickerPlacement } from './layout';

describe('3D 表示の配置', () => {
  it('小さな立方体は 26 個', () => expect(cubiePositions()).toHaveLength(26));

  it('54 枚のシールはすべて違う場所にあり、外側を向いている', () => {
    const keys = new Set<string>();
    for (let i = 0; i < 54; i++) {
      const { position, normal, cubie } = stickerPlacement(i);
      keys.add(position.map(v => v.toFixed(3)).join(','));
      // 外向き：シールの位置は、立方体の中心より normal の方向にある
      const d = position.map((v, k) => (v - cubie[k]) * normal[k]).reduce((a, b) => a + b, 0);
      expect(d).toBeGreaterThan(0.4);
      // 外側の面にある：normal の方向の座標が 1 の立方体に付いている
      expect(cubie.map((v, k) => v * normal[k]).reduce((a, b) => a + b, 0)).toBe(1);
    }
    expect(keys.size).toBe(54);
  });

  it('U 面の 1 番は、左奥の上（x=-1, z=-1）にある', () => {
    expect(stickerPlacement(0).cubie).toEqual([-1, 1, -1]);
  });
});
