// 3D 表示の配置（three.js に依存しない計算だけ。テストできるように分けておく）
import { faceletGeometry } from '../cube';

export type Vec3 = [number, number, number];

export const CUBIE_SIZE = 0.96;   // 小さな立方体の大きさ（1 だとすき間がない）
export const STICKER_SIZE = 0.84; // シールの大きさ
const STICKER_LIFT = 0.002;       // 本体の面とシールが重なってちらつかないよう、少し浮かせる

/** マス i のシールを置く位置と、向き（外向き） */
export function stickerPlacement(index: number): { cubie: Vec3; position: Vec3; normal: Vec3 } {
  const { pos, normal } = faceletGeometry(index);
  const offset = CUBIE_SIZE / 2 + STICKER_LIFT;
  return {
    cubie: pos,
    position: [pos[0] + normal[0] * offset, pos[1] + normal[1] * offset, pos[2] + normal[2] * offset],
    normal,
  };
}

/** 外から見える 26 個の小さな立方体の位置（真ん中の 1 個は見えないので作らない） */
export function cubiePositions(): Vec3[] {
  const out: Vec3[] = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    if (x || y || z) out.push([x, y, z]);
  }
  return out;
}
