// 画面の文言はすべてここにまとめる（NFR-07：あとで翻訳できるように）
import type { Face } from './cube';

const colorName: Record<Face, string> = { U: '白', R: '赤', F: '緑', D: '黄', L: 'オレンジ', B: '青' };

export const strings = {
  appName: 'cube-guide',
  tagline: 'キューブをカメラで読み取って、揃える手順を 1 手ずつ案内します',
  wip: 'ただいま作成中です。いまは色の手入力と 3D 表示を試せます',
  dragHint: '3D のキューブは指でなぞると回せます',
  scramble: '崩す',
  solved: '揃える',
  clear: '全部消す',
  resetView: '向きを戻す',
  scrambledWith: (moves: string) => `崩した手順：${moves}`,
  cameraTest: 'カメラの試験ページを開く',
  privacy: 'カメラの映像はこの端末の外には送りません',
  noWebGL: 'この端末・ブラウザでは 3D 表示を使えません（WebGL に対応していません）',
  colorName,
  editor: {
    title: '色を入力する',
    howTo: '下の色を選んでから、展開図のマスをタップして塗ります。指でなぞると続けて塗れます。',
    orientation: '展開図の向き：白が上、緑が手前（真ん中）。真ん中のマスの色は動かせません。',
    centerFixed: '真ん中のマスの色は動かせません',
  },
  check: {
    ok: '✅ ありえる状態です。このまま揃える手順を出せます',
    blanks: (n: number) => `まだ塗っていないマスが ${n} 個あります`,
    length: '⚠️ マスの数が 54 ではありません',
    countOf: (face: string, n: number) => `${colorName[face as Face] ?? face}が ${n} マス`,
    colorCount: (wrong: string) => `⚠️ 色の数が合いません（${wrong}）。どの色も 9 マスずつのはずです`,
    duplicateCenter: '⚠️ 2 つの面の真ん中が同じ色です',
    unknownPiece: '⚠️ 赤い枠のパーツは、実際にはない色の組み合わせです。塗り間違いがないか見てください',
    duplicatePiece: '⚠️ 赤い枠の 2 つのパーツが、同じ色の組み合わせです。どちらかが塗り間違いです',
    twist: '⚠️ 角のパーツが 1 つだけねじれた状態です（分解しないと起きません）。角の色を見直してください',
    flip: '⚠️ 辺のパーツが 1 つだけ裏返った状態です（分解しないと起きません）。辺の色を見直してください',
    parity: '⚠️ 2 つのパーツだけが入れ替わった状態です（分解しないと起きません）。色を見直してください',
  },
} as const;
