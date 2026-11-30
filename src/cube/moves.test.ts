import { describe, expect, it } from 'vitest';
import Cube from 'cubejs';
import { MOVE_NAMES, SOLVED, applyMove, applyMoves, invertMoves, parseMoves } from './index';

// 再現できる乱数（テストの結果が毎回同じになるように）
function rng(seed: number) {
  return () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}
const randomMoves = (rand: () => number, n: number) =>
  Array.from({ length: n }, () => MOVE_NAMES[Math.floor(rand() * MOVE_NAMES.length)]);

describe('18 種類の手', () => {
  it('18 種類ある', () => expect(MOVE_NAMES).toHaveLength(18));

  it.each(MOVE_NAMES)('%s を 1 回：cubejs と同じ状態になる', m => {
    expect(applyMove(SOLVED, m)).toBe(new Cube().move(m).asString());
  });

  it.each(['U', 'R', 'F', 'D', 'L', 'B'])('%s を 4 回、%s2 を 2 回で元に戻る', f => {
    expect(applyMoves(SOLVED, [f, f, f, f])).toBe(SOLVED);
    expect(applyMoves(SOLVED, [`${f}2`, `${f}2`])).toBe(SOLVED);
    expect(applyMoves(SOLVED, [f, `${f}'`])).toBe(SOLVED);
  });

  it('ランダムな手順 500 通り：cubejs と同じ状態になる', () => {
    const rand = rng(1);
    for (let t = 0; t < 500; t++) {
      const moves = randomMoves(rand, 1 + Math.floor(rand() * 30));
      expect(applyMoves(SOLVED, moves)).toBe(new Cube().move(moves.join(' ')).asString());
    }
  });

  it('逆の手順で元に戻る', () => {
    const rand = rng(2);
    for (let t = 0; t < 100; t++) {
      const moves = randomMoves(rand, 25);
      expect(applyMoves(applyMoves(SOLVED, moves), invertMoves(moves))).toBe(SOLVED);
    }
  });

  it('セクシームーブ（R U R\' U\'）を 6 回で元に戻る', () => {
    const sexy = parseMoves("R U R' U'");
    expect(applyMoves(SOLVED, Array(6).fill(sexy).flat())).toBe(SOLVED);
  });

  it('知らない記号はエラー', () => {
    expect(() => parseMoves('R X')).toThrow('知らない手: X');
  });
});
