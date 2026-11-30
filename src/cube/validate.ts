// 状態の検査（FR-03）：読み取り・手入力した 54 マスが、本物のキューブでありえる状態かを調べる
import { FACES, type Face, type State, facelet } from './facelets';

export type ValidationError =
  | { code: 'length'; length: number }
  | { code: 'color-count'; counts: Record<string, number> }          // 各色 9 マスでない
  | { code: 'duplicate-center'; color: string }                     // 2 つの面の中心が同じ色
  | { code: 'unknown-corner'; position: number; facelets: number[] } // ありえない色の組み合わせの角
  | { code: 'unknown-edge'; position: number; facelets: number[] }
  | { code: 'duplicate-corner'; facelets: number[] }                // 同じ角が 2 つある
  | { code: 'duplicate-edge'; facelets: number[] }
  | { code: 'corner-twist' }                                        // 角が 1 つだけねじれている
  | { code: 'edge-flip' }                                           // 辺が 1 つだけ裏返っている
  | { code: 'parity' };                                             // 2 つのパーツだけが入れ替わっている

export type ValidationResult =
  | { ok: true; state: State }
  | { ok: false; errors: ValidationError[]; state?: State };

// 角と辺のマスの位置（Kociemba 法と同じ順）
const F = facelet;
export const CORNER_FACELETS: number[][] = [
  [F('U', 9), F('R', 1), F('F', 3)], [F('U', 7), F('F', 1), F('L', 3)], [F('U', 1), F('L', 1), F('B', 3)], [F('U', 3), F('B', 1), F('R', 3)],
  [F('D', 3), F('F', 9), F('R', 7)], [F('D', 1), F('L', 9), F('F', 7)], [F('D', 7), F('B', 9), F('L', 7)], [F('D', 9), F('R', 9), F('B', 7)],
];
export const CORNER_COLORS: Face[][] = [
  ['U', 'R', 'F'], ['U', 'F', 'L'], ['U', 'L', 'B'], ['U', 'B', 'R'], ['D', 'F', 'R'], ['D', 'L', 'F'], ['D', 'B', 'L'], ['D', 'R', 'B'],
];
export const EDGE_FACELETS: number[][] = [
  [F('U', 6), F('R', 2)], [F('U', 8), F('F', 2)], [F('U', 4), F('L', 2)], [F('U', 2), F('B', 2)],
  [F('D', 6), F('R', 8)], [F('D', 2), F('F', 8)], [F('D', 4), F('L', 8)], [F('D', 8), F('B', 8)],
  [F('F', 6), F('R', 4)], [F('F', 4), F('L', 6)], [F('B', 6), F('L', 4)], [F('B', 4), F('R', 6)],
];
export const EDGE_COLORS: Face[][] = [
  ['U', 'R'], ['U', 'F'], ['U', 'L'], ['U', 'B'], ['D', 'R'], ['D', 'F'], ['D', 'L'], ['D', 'B'],
  ['F', 'R'], ['F', 'L'], ['B', 'L'], ['B', 'R'],
];

/** 置換の偶奇（0：偶、1：奇） */
function parity(perm: number[]): number {
  let p = 0;
  for (let i = 0; i < perm.length; i++) for (let j = i + 1; j < perm.length; j++) if (perm[i] > perm[j]) p ^= 1;
  return p;
}

/**
 * 色の並び（54 文字。色の記号は何でもよい。例：'W' 'Y' …）を検査する。
 * 通れば、中心の色をもとに面の記号（URFDLB）に直した状態を返す。
 */
export function validate(colors: string): ValidationResult {
  if (colors.length !== 54) return { ok: false, errors: [{ code: 'length', length: colors.length }] };

  // 1. 各色 9 マスずつか
  const counts: Record<string, number> = {};
  for (const c of colors) counts[c] = (counts[c] ?? 0) + 1;
  if (Object.keys(counts).length !== 6 || Object.values(counts).some(n => n !== 9)) {
    return { ok: false, errors: [{ code: 'color-count', counts }] };
  }

  // 2. 中心が 6 色ばらばらか。中心の色で、色 → 面の記号の対応を決める
  const toFace: Record<string, Face> = {};
  for (const face of FACES) {
    const c = colors[facelet(face, 5)];
    if (toFace[c]) return { ok: false, errors: [{ code: 'duplicate-center', color: c }] };
    toFace[c] = face;
  }
  const state = [...colors].map(c => toFace[c]).join('');

  // 3. 角と辺を 1 つずつ特定する
  const errors: ValidationError[] = [];
  const cp: number[] = [], co: number[] = [], ep: number[] = [], eo: number[] = [];
  CORNER_FACELETS.forEach((fs, i) => {
    const ori = fs.findIndex(f => state[f] === 'U' || state[f] === 'D');
    const c1 = state[fs[(ori + 1) % 3]], c2 = state[fs[(ori + 2) % 3]];
    const j = ori < 0 ? -1 : CORNER_COLORS.findIndex(cc => cc[1] === c1 && cc[2] === c2);
    if (j < 0) errors.push({ code: 'unknown-corner', position: i, facelets: fs });
    cp.push(j); co.push(ori);
  });
  EDGE_FACELETS.forEach((fs, i) => {
    const a = state[fs[0]], b = state[fs[1]];
    let j = EDGE_COLORS.findIndex(ec => ec[0] === a && ec[1] === b), o = 0;
    if (j < 0) { j = EDGE_COLORS.findIndex(ec => ec[0] === b && ec[1] === a); o = 1; }
    if (j < 0) errors.push({ code: 'unknown-edge', position: i, facelets: fs });
    ep.push(j); eo.push(o);
  });
  if (errors.length) return { ok: false, errors, state };

  // 4. 同じパーツが 2 つないか
  for (let j = 0; j < 8; j++) {
    const at = cp.flatMap((v, i) => (v === j ? [i] : []));
    if (at.length > 1) errors.push({ code: 'duplicate-corner', facelets: at.flatMap(i => CORNER_FACELETS[i]) });
  }
  for (let j = 0; j < 12; j++) {
    const at = ep.flatMap((v, i) => (v === j ? [i] : []));
    if (at.length > 1) errors.push({ code: 'duplicate-edge', facelets: at.flatMap(i => EDGE_FACELETS[i]) });
  }
  if (errors.length) return { ok: false, errors, state };

  // 5. ねじれ・裏返り・入れ替わり（分解して組み直さないと起きない状態）
  if (co.reduce((s, v) => s + v, 0) % 3 !== 0) errors.push({ code: 'corner-twist' });
  if (eo.reduce((s, v) => s + v, 0) % 2 !== 0) errors.push({ code: 'edge-flip' });
  if (parity(cp) !== parity(ep)) errors.push({ code: 'parity' });
  return errors.length ? { ok: false, errors, state } : { ok: true, state };
}
