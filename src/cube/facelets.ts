// キューブの状態の表し方（design.md §4）
//
// 54 文字の文字列。面の順は U R F D L B（cubejs・Kociemba 法と同じ）、各面 9 マスを左上から右へ・上から下へ。
// 各面をどの向きから見るか：
//   U：上から見る。奥（B）が上        R：右から見る。U が上、F が左
//   F：前から見る。U が上             D：下から見る。手前（F）が上
//   L：左から見る。U が上、B が左     B：後ろから見る。U が上、R が左
// 文字は「その色が中心にある面」の記号。揃った状態は UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB

export const FACES = ['U', 'R', 'F', 'D', 'L', 'B'] as const;
export type Face = (typeof FACES)[number];
export type State = string;

export const SOLVED: State = FACES.map(f => f.repeat(9)).join('');

/** 面 face の n 番目（1〜9）のマスの位置（0〜53）。例：facelet('U', 9) = 8 */
export const facelet = (face: Face, n: number): number => FACES.indexOf(face) * 9 + (n - 1);

type Vec = [number, number, number];

/** マスの 3 次元の位置（x：右、y：上、z：手前。各 -1〜1）と、その面の外向きの向き */
export function faceletGeometry(index: number): { pos: Vec; normal: Vec } {
  const face = FACES[Math.floor(index / 9)];
  const r = Math.floor((index % 9) / 3), c = index % 3;
  switch (face) {
    case 'U': return { pos: [c - 1, 1, r - 1], normal: [0, 1, 0] };
    case 'R': return { pos: [1, 1 - r, 1 - c], normal: [1, 0, 0] };
    case 'F': return { pos: [c - 1, 1 - r, 1], normal: [0, 0, 1] };
    case 'D': return { pos: [c - 1, -1, 1 - r], normal: [0, -1, 0] };
    case 'L': return { pos: [-1, 1 - r, c - 1], normal: [-1, 0, 0] };
    case 'B': return { pos: [1 - c, 1 - r, -1], normal: [0, 0, -1] };
  }
}

/** 位置と向きから、マスの番号を引く */
export function faceletAt(pos: Vec, normal: Vec): number {
  for (let i = 0; i < 54; i++) {
    const g = faceletGeometry(i);
    if (g.pos.every((v, k) => v === pos[k]) && g.normal.every((v, k) => v === normal[k])) return i;
  }
  throw new Error(`マスが見つからない: pos=${pos} normal=${normal}`);
}
