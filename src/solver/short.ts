// 揃った状態に近いときの最短の手順（FR-06 の補い）
//
// cubejs（Kociemba 法）は「必ず 22 手以内」で揃う手順をすばやく見つけるが、最短とは限らない。
// 1 手だけ崩した状態に 15 手の手順を返すこともある（2026-11-30 のテストで確認）。
// 「1 手回してしまった」ような状態で遠回りさせないよう、7 手以内で揃う状態は最短の手順を探す。
//
// 方法（両側からの探索）：
//   1. 揃った状態から 4 手以内で行ける状態をすべて表にしておく（約 4.7 万通り）
//   2. 今の状態から 0 手、1 手、… 3 手と順に探し、表にある状態に出会ったらつなぐ
//   浅い順に探すので、7 手以内で揃う状態なら、見つかった手順は最短になる
//   （今の状態の側を 4 手にすると 8 手まで届くが、遠い状態で毎回 6 万通り調べることになり遅い）
import { type Move, type State, MOVE_NAMES, SOLVED, applyMove, invertMoves } from '../cube';

const DEPTH = 4;        // 表の深さ（揃った状態の側）
const SEARCH_DEPTH = 3; // 今の状態の側から探す深さ
const face = (m: Move) => m[0];
const AXIS: Record<string, number> = { U: 0, D: 0, R: 1, L: 1, F: 2, B: 2 };

/** 無駄な並びを省く：同じ面を続けて回さない。向かい合う面（U と D など）は決まった順だけにする */
function allowed(prev: Move | undefined, next: Move): boolean {
  if (!prev) return true;
  if (face(prev) === face(next)) return false;
  if (AXIS[face(prev)] === AXIS[face(next)] && face(prev) > face(next)) return false;
  return true;
}

let table: Map<State, Move[]> | null = null;

/** 1. の表を作る（揃った状態からの手順。浅い順に入れるので、最短の手順が残る） */
export function buildShortTable(): Map<State, Move[]> {
  if (table) return table;
  table = new Map([[SOLVED, []]]);
  let frontier: [State, Move[]][] = [[SOLVED, []]];
  for (let d = 1; d <= DEPTH; d++) {
    const next: [State, Move[]][] = [];
    for (const [s, path] of frontier) {
      for (const m of MOVE_NAMES) {
        if (!allowed(path[path.length - 1], m)) continue;
        const t = applyMove(s, m);
        if (table.has(t)) continue;
        const p = [...path, m];
        table.set(t, p);
        next.push([t, p]);
      }
    }
    frontier = next;
  }
  return table;
}

/** 7 手以内で揃うなら最短の手順を、そうでなければ null を返す */
export function solveShort(state: State): Move[] | null {
  const t = buildShortTable();
  const path: Move[] = [];
  const dfs = (s: State, left: number): Move[] | null => {
    if (left === 0) {
      const back = t.get(s);
      return back ? [...path, ...invertMoves(back)] : null;
    }
    for (const m of MOVE_NAMES) {
      if (!allowed(path[path.length - 1], m)) continue;
      path.push(m);
      const found = dfs(applyMove(s, m), left - 1);
      path.pop();
      if (found) return found;
    }
    return null;
  };
  for (let d = 0; d <= SEARCH_DEPTH; d++) {
    const found = dfs(state, d);
    if (found) return simplify(found);
  }
  return null;
}

/** つなぎ目で同じ面が続いたらまとめる（R + R → R2、R + R' → なし） */
export function simplify(moves: Move[]): Move[] {
  const amount = (m: Move) => (m.endsWith("'") ? 3 : m.endsWith('2') ? 2 : 1);
  const out: Move[] = [];
  for (const m of moves) {
    const last = out[out.length - 1];
    if (last && face(last) === face(m)) {
      out.pop();
      const a = (amount(last) + amount(m)) % 4;
      if (a) out.push(face(m) + ['', '', '2', "'"][a]);
    } else out.push(m);
  }
  return out;
}
