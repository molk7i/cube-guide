# 設計（cube-guide）

版 0.3（下書き）。requirements 1.0 に合わせて解法を2種類に。要件 ID は `requirements.md` を参照。0.2 で配信を自宅サーバーから GitHub Pages に変更。

## 1. 構成

```
[端末のブラウザ]
  カメラ ─→ 読み取り(scan) ─→ キューブの状態(cube) ─→ 3D表示(view)
                                   │
                                   ├→ 最短の解法(solver, Web Worker) ─┐
                                   └→ 段ごとの解法(beginner, 自作) ───┴→ 手順ガイド(guide)

[GitHub]  main へ push → GitHub Actions でビルド → GitHub Pages（HTTPS）で配信
```

サーバーへの通信は、最初にファイルを読み込むときだけ。読み込んだあとは端末の中だけで動く（M4 の Service Worker 以降はオフラインでも動く）。

## 2. 技術の選定

| 用途 | 選んだもの | 理由 |
|---|---|---|
| ビルド | Vite | 開発中は localhost で動き、カメラも使える（C-01） |
| 言語 | TypeScript | キューブの状態の扱いで型の助けが大きい |
| 3D | three.js | 実績が多い。27 個の小さな立方体で表す |
| 解法 | cubejs（Kociemba 法） | 20 手前後の解を出せる。Web Worker で準備（C-05） |
| 画面 | 素の DOM（フレームワークなし、v0.x の間） | 画面が少ない。必要になったら見直す |
| 配信 | GitHub Pages（GitHub Actions から公開） | 無料・HTTPS つき。公開リポジトリで使える（C-09） |
| 感想の受付 | Google フォームへのリンク | 使う人に GitHub のアカウントを求めない（FR-12） |

> 振り返り 4-5：マイルストーンを閉じるたびに、この表を実装に合わせて直す。

## 3. モジュール

| モジュール | 役割 | 関係する FR |
|---|---|---|
| `cube/` | 54 マスの状態、回転（18 種類の手）、検査 | FR-03, FR-05 |
| `scan/` | カメラ、ガイド枠、マスの色の取得、6 色への分類 | FR-01, FR-02, FR-09 |
| `view/` | three.js での描画、回転アニメーション、展開図 | FR-04, FR-07 |
| `solver/` | Web Worker で cubejs を動かす（経験者モード） | FR-06 |
| `beginner/` | 7 つの段ごとの解き方（自作）。段ごとに「目標の形の判定」と「解く手順」を持つ。`cube/` だけに依存 | FR-11, C-13 |
| `strings.ts` | 画面の文言をまとめる（日本語のみ） | NFR-07 |
| `guide/` | 手順の再生（次へ・戻る・自動）、持ち方の案内、矢印、モードごとの表示の切り替え | FR-07, FR-08, FR-13, FR-14 |

`cube/` は画面にもカメラにも依存しない純粋な処理にして、テストを書きやすくする（kadai-bot でコマンド解釈を Discord から切り離したのと同じ考え方）。

## 4. 状態の持ち方

- 54 文字の文字列（cubejs と同じ `URFDLB` の順・面の記号）を正とする
- 例：揃った状態 = `UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB`
- 実際の色（白・黄など）と面の記号の対応は、各面の中心マスの色で決める

## 5. 色の分類（FR-02, C-03）

1. 各マスの中央 40% の範囲の画素の中央値を取る（反射やシールの縁の影響を減らす）
2. RGB → Lab に変換する
3. 6 面の中心マスの色を基準点にして、各マスを最も近い基準点に割り当てる
4. 各色が 9 マスにならなければ、自信の低いマスから順に印を付け、手で直してもらう

## 6. 配信

- `.github/workflows/pages.yml`：main への push で `npm test` → `npm run build` を行い、`dist/` を公開する
- M0 の試験ページは `public/camera/` に置き、`/cube-guide/camera/` で引き続き開ける
- URL：`https://molk7i.github.io/cube-guide/`（独自ドメインは必要になってから）
- Vite の `base` は `/cube-guide/` にする（サブパスで配信されるため）
- Actions のバージョンはメジャーで固定する（自宅サーバーのイメージと同じ考え方）

## 7. 公開アプリとしての配慮

- 画面に「映像はこの端末の外に送りません」と書く（C-07）
- ライセンスの表示：three.js・cubejs はどちらも MIT。アプリ内の「このアプリについて」に載せる
- 商標の名前を使わない（C-10）
