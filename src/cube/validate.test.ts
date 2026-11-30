import { describe, expect, it } from 'vitest';
import { MOVE_NAMES, SOLVED, applyMoves, validate, facelet, type ValidationError } from './index';

// 面の記号 → 実際の色の記号（読み取り・手入力ではこちらで渡ってくる）
const COLOR: Record<string, string> = { U: 'W', R: 'R', F: 'G', D: 'Y', L: 'O', B: 'B' };
const toColors = (state: string) => [...state].map(c => COLOR[c]).join('');
const codes = (r: ReturnType<typeof validate>) => (r.ok ? [] : r.errors.map((e: ValidationError) => e.code));

/** 2 つのマスの色を入れ替える */
function swap(s: string, ...pairs: [number, number][]) {
  const a = [...s];
  for (const [i, j] of pairs) [a[i], a[j]] = [a[j], a[i]];
  return a.join('');
}
/** マスの色を巡回させる（i ← j ← k ← i） */
function cycle(s: string, i: number, j: number, k: number) {
  const a = [...s];
  [a[i], a[j], a[k]] = [a[k], a[i], a[j]];
  return a.join('');
}

let seed = 7;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const scrambled = () => applyMoves(SOLVED, Array.from({ length: 25 }, () => MOVE_NAMES[Math.floor(rand() * 18)]));

describe('ありえる状態', () => {
  it('揃った状態は通る', () => {
    expect(validate(toColors(SOLVED))).toEqual({ ok: true, state: SOLVED });
  });

  it('ランダムに崩した 200 通りはすべて通り、面の記号に直した状態が返る', () => {
    for (let t = 0; t < 200; t++) {
      const s = scrambled();
      expect(validate(toColors(s))).toEqual({ ok: true, state: s });
    }
  });

  it('標準でない配色（色の記号が何でも）でも通る（C-11）', () => {
    const s = scrambled();
    const odd: Record<string, string> = { U: 'p', R: 'q', F: 'r', D: 's', L: 't', B: 'u' };
    expect(validate([...s].map(c => odd[c]).join('')).ok).toBe(true);
  });
});

describe('ありえない状態', () => {
  const U = (n: number) => facelet('U', n), R = (n: number) => facelet('R', n), F = (n: number) => facelet('F', n);

  it('54 マスでない', () => {
    expect(codes(validate('W'.repeat(53)))).toEqual(['length']);
  });

  it('色の数が合わない（白 10・黄 8）', () => {
    const c = toColors(SOLVED).replace('Y', 'W');
    const r = validate(c);
    expect(codes(r)).toEqual(['color-count']);
    if (!r.ok && r.errors[0].code === 'color-count') expect(r.errors[0].counts).toMatchObject({ W: 10, Y: 8 });
  });

  it('2 つの面の中心が同じ色', () => {
    // 中心どうしを入れ替えても数は同じなので、中心と別の面のマスを入れ替える
    const c = swap(toColors(SOLVED), [F(5), facelet('U', 1)]);
    expect(codes(validate(c))).toEqual(['duplicate-center']);
  });

  it('角が 1 つだけねじれている', () => {
    const c = cycle(toColors(scrambled()), U(9), R(1), F(3));
    expect(codes(validate(c))).toEqual(['corner-twist']);
  });

  it('辺が 1 つだけ裏返っている', () => {
    const c = swap(toColors(scrambled()), [U(8), F(2)]);
    expect(codes(validate(c))).toEqual(['edge-flip']);
  });

  it('2 つの辺だけが入れ替わっている', () => {
    // UF と UR の辺を、向きを保ったまま入れ替える
    const c = swap(toColors(SOLVED), [U(8), U(6)], [F(2), R(2)]);
    expect(codes(validate(c))).toEqual(['parity']);
  });

  it('ありえない色の組み合わせの角（色の数は合っている）', () => {
    // 角 URF の R 側のマスと、U 面の辺のマス（白）を入れ替える → 白が 2 つある角になる
    const c = swap(toColors(SOLVED), [R(1), U(8)]);
    const r = codes(validate(c));
    expect(r).toContain('unknown-corner');
  });
});
