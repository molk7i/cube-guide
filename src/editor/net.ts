// 展開図の配置（DOM に依存しない計算だけ）
//
//         [U]
//    [L]  [F]  [R]  [B]
//         [D]
// 各面の中の並びは facelets.ts のとおり（U の下の段が F に、L の右の列が F に接する）
import { FACES, type Face } from '../cube';

const BLOCK: Record<Face, [number, number]> = { U: [0, 1], L: [1, 0], F: [1, 1], R: [1, 2], B: [1, 3], D: [2, 1] };

/** マス i を展開図の何行目・何列目（0 始まり、全体で 9 行 × 12 列）に置くか */
export function netCell(index: number): { row: number; col: number } {
  const face = FACES[Math.floor(index / 9)];
  const [br, bc] = BLOCK[face];
  const r = Math.floor((index % 9) / 3), c = index % 3;
  return { row: br * 3 + r, col: bc * 3 + c };
}

/** まだ色を塗っていないマス */
export const BLANK = '?';

/** 中心だけ塗った、何も入力していない状態（中心の色は動かせない） */
export const EMPTY_INPUT = FACES.map(f => BLANK.repeat(4) + f + BLANK.repeat(4)).join('');

export const isCenter = (index: number) => index % 9 === 4;
