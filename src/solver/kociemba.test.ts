import { beforeAll, describe, expect, it } from 'vitest';
import { MOVE_NAMES, SOLVED, applyMoves } from '../cube';
import { initKociemba, solveKociemba } from './kociemba';

let seed = 11;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const scramble = () => applyMoves(SOLVED, Array.from({ length: 25 }, () => MOVE_NAMES[Math.floor(rand() * 18)]));

describe('最短に近い手順（Kociemba 法）', () => {
  beforeAll(() => {
    const ms = initKociemba();
    console.log(`準備：${ms.toFixed(0)} ms`);
  }, 60_000);

  it('揃った状態は 0 手', () => expect(solveKociemba(SOLVED)).toEqual([]));

  it('1 手だけ崩した状態は 1 手で揃う', () => {
    for (const m of MOVE_NAMES) expect(solveKociemba(applyMoves(SOLVED, [m]))).toHaveLength(1);
  });

  // NFR-08：ランダムな状態で必ず揃う。1,000 通りは時間がかかるので、普段は 200 通り。
  // 1,000 通りは `SOLVER_CASES=1000 npm test` で確かめる
  const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
  const cases = Number(env.SOLVER_CASES ?? 200);
  it(`ランダムな状態 ${cases} 通りで必ず揃い、22 手以内`, () => {
    let max = 0, total = 0;
    for (let i = 0; i < cases; i++) {
      const s = scramble();
      const moves = solveKociemba(s);
      expect(applyMoves(s, moves)).toBe(SOLVED);
      max = Math.max(max, moves.length); total += moves.length;
    }
    console.log(`${cases} 通り：最大 ${max} 手、平均 ${(total / cases).toFixed(1)} 手`);
    expect(max).toBeLessThanOrEqual(22);
  }, 300_000);
});
