// 回す向きの矢印の配置（three.js に依存しない計算だけ。#16, FR-14）
//
// 矢印は、回す段のまわりの 4 つの面に、その段の列（行）に沿って描く。
// 例：R なら U・F・D・B の右の列に、シールが動く向きの矢印。
// 回す面そのもの（R）は最初の向きだと見えないこともあるので、まわりの面に描くほうが必ずどれかが見える。
import type { Face, Move } from '../cube';

export type Vec3 = [number, number, number];

export const FACE_NORMAL: Record<Face, Vec3> = {
  U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1],
};

const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export type ArrowPlacement = {
  face: Face;      // 矢印を描く面
  center: Vec3;    // 矢印の真ん中（その面の、回す段の列の真ん中のシールの位置）
  dir: Vec3;       // 矢印の向き（シールが動く向き）
  normal: Vec3;    // 矢印を描く面の外向き
  double: boolean; // 180° のときは矢じりを 2 つにする
};

export function arrowPlacements(move: Move): ArrowPlacement[] {
  const f = move[0] as Face;
  const n = FACE_NORMAL[f];
  // 外から見て時計回り：回転の軸は -n。動く向きは ω × p で、面 a の上では -(n × a) の向き
  const sign = move.endsWith("'") ? -1 : 1;
  const out: ArrowPlacement[] = [];
  for (const [face, a] of Object.entries(FACE_NORMAL) as [Face, Vec3][]) {
    if (dot(a, n) !== 0) continue;                      // 回す面と、その反対の面には描かない
    const c = cross(n, a);
    out.push({
      face,
      center: [a[0] * 1.5 + n[0], a[1] * 1.5 + n[1], a[2] * 1.5 + n[2]],
      dir: [-c[0] * sign + 0, -c[1] * sign + 0, -c[2] * sign + 0],   // + 0 で -0 をなくす
      normal: a,
      double: move.endsWith('2'),
    });
  }
  return out;
}
