// 面の記号 → 画面に出す色。M1 は標準の配色で表示する。
// 読み取った実際の色を使うのは M3（#27）で、そのときは setColors() で差し替える
import type { Face } from '../cube';

export type FaceColors = Record<Face, string>;

export const STANDARD_COLORS: FaceColors = {
  U: '#f5f5f0', // 白
  R: '#c8102e', // 赤
  F: '#009b48', // 緑
  D: '#ffd500', // 黄
  L: '#ff5800', // オレンジ
  B: '#0046ad', // 青
};

export const BODY_COLOR = '#111111';

/** まだ色を塗っていないマス */
export const BLANK_COLOR = '#9a9a9a';
