// 最短に近い手順（Kociemba 法、20 手前後）を cubejs で計算する（FR-06）
// Worker の中でも、テスト（Node）でも使えるよう、DOM に依存させない
import Cube from 'cubejs';
import 'cubejs/lib/solve.js';
import { type Move, type State, SOLVED, parseMoves } from '../cube';
import { buildShortTable, solveShort } from './short';

let ready = false;

/** 計算の準備（表の作成）。数秒かかるので Worker で行う（C-05） */
export function initKociemba(): number {
  const t = performance.now();
  if (!ready) { Cube.initSolver(); buildShortTable(); ready = true; }
  return performance.now() - t;
}

/** 状態（URFDLB の 54 文字）を揃える手順 */
export function solveKociemba(state: State): Move[] {
  if (!ready) initKociemba();
  if (state === SOLVED) return [];
  // 揃った状態に近ければ（7 手以内）、最短の手順を使う（short.ts）
  return solveShort(state) ?? parseMoves(Cube.fromString(state).solve());
}
