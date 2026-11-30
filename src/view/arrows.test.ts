import { describe, expect, it } from 'vitest';
import { MOVES, MOVE_NAMES, faceletGeometry } from '../cube';
import { arrowPlacements } from './arrows';

const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

describe('回す向きの矢印', () => {
  it.each(MOVE_NAMES)('%s：まわりの 4 面に描き、向きは面に沿っている', m => {
    const arrows = arrowPlacements(m);
    expect(arrows).toHaveLength(4);
    for (const a of arrows) {
      expect(dot(a.dir, a.normal)).toBe(0);           // 面に沿っている
      expect(Math.hypot(...a.dir)).toBe(1);
      expect(a.double).toBe(m.endsWith('2'));
    }
  });

  // 矢印の向きが、実際にシールが動く向きと合っているか：
  // 矢印の真ん中にあるシールが、手を回したあと「矢印の向き」の側へ動くこと
  it.each(MOVE_NAMES.filter(m => !m.endsWith('2')))('%s：矢印の向きに、シールが実際に動く', m => {
    for (const a of arrowPlacements(m)) {
      // 矢印の真ん中のシール（面 a.face の、回す段の列の真ん中）
      const from = Array.from({ length: 54 }, (_, i) => i).find(i => {
        const g = faceletGeometry(i);
        return g.normal.every((v, k) => v === a.normal[k]) &&
          g.pos.every((v, k) => Math.abs(v + a.normal[k] * 0.5 - a.center[k]) < 1e-9);
      })!;
      expect(from).toBeDefined();
      const to = MOVES[m].indexOf(from);             // 回したあと、そのシールがある場所
      const d = faceletGeometry(to).pos.map((v, k) => v - faceletGeometry(from).pos[k]);
      expect(dot(d, a.dir)).toBeGreaterThan(0);
    }
  });

  it('U：手前の面では左向き（U は上から見て時計回り＝手前の列は左へ動く）', () => {
    const f = arrowPlacements('U').find(a => a.face === 'F')!;
    expect(f.dir).toEqual([-1, 0, 0]);
  });
});
