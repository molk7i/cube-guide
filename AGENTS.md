# AGENTS.md（cube-guide）

キューブをカメラで読み取り、3D で表示し、揃える手順を 1 手ずつ見せる PWA。誰でも使える公開アプリ（GitHub Pages で配信）。

## 最初に読むもの
1. `specs/requirements.md`（アプリの型・制約 C-xx・要件 FR-xx）
2. `specs/design.md`
3. `specs/tasks.md`（マイルストーンの目的）と、GitHub の Issues（作業の一覧）

## 守ること
- 処理はすべてブラウザの中で行う。カメラの映像・画像を外部に送る処理、アクセス解析、広告を入れない（C-07）
- **公開リポジトリ**：秘密の値・個人の情報・自宅サーバーの情報を書かない（C-12）
- 「Rubik's」「ルービック」をアプリ名・URL・アイコンに使わない（C-10）
- `cube/` は DOM・three.js・カメラに依存させない。手を足したらテストも足す
- 作業は Issue 単位で行う。PR の本文に `Closes #番号` と要件 ID（FR-xx / C-xx）を書く
- 新しい作業を見つけたら、tasks.md ではなく Issue を作る（マイルストーンとラベルを付ける）
- マイルストーンを閉じるときに specs を実装に合わせる
- 目に見える節目ができたら `history/stages.json` に段階を足す（開発の記録。design §6.1）

## コマンド
- `npm run dev`：開発（localhost なのでカメラも使える）
- `npm test`：`cube/` のテスト
- `npm run build`：`dist/` を作る（GitHub Actions が Pages に公開する）
