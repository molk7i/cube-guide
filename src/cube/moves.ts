// 18 種類の手（U U' U2 … B B' B2）を、マスの並べ替え（置換）として持つ
import { FACES, type Face, type State, faceletAt, faceletGeometry } from './facelets';

type Vec = [number, number, number];
const NORMAL: Record<Face, Vec> = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };

const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** 軸 n のまわりに、外から見て時計回りに 90° 回す（右手系では -90°）：v' = n(n·v) - n×v */
function turn(v: Vec, n: Vec): Vec {
  const c = cross(n, v), d = dot(n, v);
  return [n[0] * d - c[0], n[1] * d - c[1], n[2] * d - c[2]];
}

/**
 * 置換 perm：手を適用したあとの位置 i には、適用前の位置 perm[i] のマスが来る
 */
type Perm = number[];

function quarterTurn(face: Face): Perm {
  const n = NORMAL[face];
  const perm: Perm = Array.from({ length: 54 }, (_, i) => i);
  for (let i = 0; i < 54; i++) {
    const { pos, normal } = faceletGeometry(i);
    if (dot(pos, n) !== 1) continue;           // 回す段に入っていないマス
    perm[faceletAt(turn(pos, n), turn(normal, n))] = i;
  }
  return perm;
}

const compose = (first: Perm, second: Perm): Perm => second.map(i => first[i]);

export const MOVE_NAMES = FACES.flatMap(f => [f, `${f}'`, `${f}2`]);
export type Move = string;

export const MOVES: Record<Move, Perm> = {};
for (const f of FACES) {
  const q = quarterTurn(f);
  const h = compose(q, q);
  MOVES[f] = q;
  MOVES[`${f}2`] = h;
  MOVES[`${f}'`] = compose(h, q);
}

/** "R U R' U2" のような手順を手の配列にする。知らない記号はエラー */
export function parseMoves(algorithm: string): Move[] {
  const moves = algorithm.trim().split(/\s+/).filter(Boolean);
  for (const m of moves) if (!(m in MOVES)) throw new Error(`知らない手: ${m}`);
  return moves;
}

export function applyMove(state: State, move: Move): State {
  const perm = MOVES[move];
  if (!perm) throw new Error(`知らない手: ${move}`);
  let out = '';
  for (let i = 0; i < 54; i++) out += state[perm[i]];
  return out;
}

export function applyMoves(state: State, moves: Move[] | string): State {
  const list = typeof moves === 'string' ? parseMoves(moves) : moves;
  return list.reduce(applyMove, state);
}

/** 手順を逆にする（R U → U' R'） */
export function invertMoves(moves: Move[]): Move[] {
  return [...moves].reverse().map(m => (m.endsWith("'") ? m[0] : m.endsWith('2') ? m : `${m}'`));
}
