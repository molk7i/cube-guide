// 画面の文言はすべてここにまとめる（NFR-07：あとで翻訳できるように）
export const strings = {
  appName: 'cube-guide',
  tagline: 'キューブをカメラで読み取って、揃える手順を 1 手ずつ案内します',
  wip: 'ただいま作成中です。いまは 3D 表示を試せます',
  dragHint: '指でなぞると、キューブを回して見られます',
  scramble: '崩す',
  solved: '揃える',
  resetView: '向きを戻す',
  scrambledWith: (moves: string) => `崩した手順：${moves}`,
  cameraTest: 'カメラの試験ページを開く',
  privacy: 'カメラの映像はこの端末の外には送りません',
  noWebGL: 'この端末・ブラウザでは 3D 表示を使えません（WebGL に対応していません）',
} as const;
