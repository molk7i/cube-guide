import { describe, expect, it } from 'vitest';
import { SOLVED, facelet, validate } from '../cube';
import { describeResult } from './messages';
import { EMPTY_INPUT } from './net';

const check = (s: string) => describeResult(validate(s), s);
const swap = (s: string, i: number, j: number) => { const a = [...s]; [a[i], a[j]] = [a[j], a[i]]; return a.join(''); };

describe('検査の結果の文', () => {
  it('揃った状態は OK', () => expect(check(SOLVED).ok).toBe(true));
  it('塗っていないマスがあれば、その数を伝える', () => expect(check(EMPTY_INPUT).text).toContain('48'));
  it('色の数が合わないときは、どの色が何マスかを伝える', () => {
    const s = SOLVED.replace('D', 'U');
    expect(check(s).text).toMatch(/白.*10/);
  });
  it('ありえない角は、その角のマスに印を付ける', () => {
    const r = check(swap(SOLVED, facelet('R', 1), facelet('U', 8)));
    expect(r.ok).toBe(false);
    expect(r.marked.length).toBeGreaterThan(0);
  });
  it('辺が裏返っているときは、その文を出す', () => {
    expect(check(swap(SOLVED, facelet('U', 8), facelet('F', 2))).text).toContain('裏返');
  });
});
