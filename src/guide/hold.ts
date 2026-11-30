// 持ち方の案内の図（FR-08, #17）：白が上、緑が手前、赤が右に見えるキューブを、斜め上から見た絵で描く
import type { FaceColors } from '../view/colors';
import { strings } from '../strings';

/** 斜め上から見たキューブの SVG（上・手前・右の 3 面、各 3×3） */
export function holdDiagram(colors: FaceColors): string {
  // 等角投影：x 方向（右）＝ (cos30°, sin30°)、z 方向（手前）＝ (-cos30°, sin30°)、上 ＝ (0, -1)
  const c = Math.cos(Math.PI / 6), s = 0.5, k = 26;
  const P = (x: number, y: number, z: number) => [100 + (x - z) * c * k, 108 + ((x + z) * s - y) * k];
  const poly = (pts: number[][], fill: string) =>
    `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="#111" stroke-width="2" stroke-linejoin="round"/>`;
  let out = '';
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    // 上の面（y=3）：x=i, z=j
    out += poly([P(i, 3, j), P(i + 1, 3, j), P(i + 1, 3, j + 1), P(i, 3, j + 1)], colors.U);
    // 手前の面（z=3）：x=i, y=j
    out += poly([P(i, j, 3), P(i + 1, j, 3), P(i + 1, j + 1, 3), P(i, j + 1, 3)], colors.F);
    // 右の面（x=3）：z=i, y=j
    out += poly([P(3, j, i), P(3, j, i + 1), P(3, j + 1, i + 1), P(3, j + 1, i)], colors.R);
  }
  const label = (x: number, y: number, text: string, anchor = 'middle') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="16" font-weight="700" fill="currentColor">${text}</text>`;
  const H = strings.guide.holdLabels;
  return `<svg viewBox="0 0 200 236" width="120" height="142" role="img" aria-label="${strings.guide.hold}">
    ${out}
    ${label(100, 18, H.up)}
    ${label(48, 230, H.front)}
    ${label(160, 230, H.right)}
  </svg>`;
}
