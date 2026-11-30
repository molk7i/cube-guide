import { describe, expect, it } from 'vitest';
import { MOVE_NAMES, SOLVED, applyMoves } from '../cube';
import { buildShortTable, simplify, solveShort } from './short';

let seed = 5;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const randomMoves = (n: number) => Array.from({ length: n }, () => MOVE_NAMES[Math.floor(rand() * 18)]);

describe('揃った状態に近いときの最短の手順', () => {
  it('表は 4 手以内の状態（約 4.7 万通り）', () => {
    const n = buildShortTable().size;
    expect(n).toBeGreaterThan(40_000);
    expect(n).toBeLessThan(50_000);
  });

  it('1 手だけ崩した状態は 1 手（逆の手）で揃う', () => {
    for (const m of MOVE_NAMES) {
      const moves = solveShort(applyMoves(SOLVED, [m]))!;
      expect(moves).toHaveLength(1);
      expect(applyMoves(applyMoves(SOLVED, [m]), moves)).toBe(SOLVED);
    }
  });

  it('1〜7 手で崩した状態は、崩した手数以下で揃う（300 通り）', () => {
    for (let i = 0; i < 300; i++) {
      const scramble = randomMoves(1 + (i % 7));
      const s = applyMoves(SOLVED, scramble);
      const moves = solveShort(s);
      expect(moves).not.toBeNull();
      expect(applyMoves(s, moves!)).toBe(SOLVED);
      expect(moves!.length).toBeLessThanOrEqual(scramble.length);
    }
  });

  it('遠い状態は null（Kociemba 法に任せる）', () => {
    // スーパーフリップ（20 手かかる状態）
    const superflip = applyMoves(SOLVED, "U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2");
    expect(solveShort(superflip)).toBeNull();
  });

  it('同じ面が続いたらまとめる', () => {
    expect(simplify(['R', 'R'])).toEqual(['R2']);
    expect(simplify(['R', "R'"])).toEqual([]);
    expect(simplify(['U', 'R2', 'R', 'F'])).toEqual(['U', "R'", 'F']);
  });
});
