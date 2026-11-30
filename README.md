# cube-guide

キューブ（3×3×3）をカメラで読み取り、揃える手順を 1 手ずつ 3D で案内する Web アプリです。スマホ・タブレット・PC のブラウザで動きます。

**▶ 試す：https://molk7i.github.io/cube-guide/**

- 開発の記録（試作の段階ごとのページ）：https://molk7i.github.io/cube-guide/history/
- カメラの試験ページ：https://molk7i.github.io/cube-guide/camera/

> 作成中です。いまは、展開図で色を入力 → 揃える手順を計算 → 1 手ずつ案内、まで使えます。カメラでの読み取りは試験ページで試せます（アプリへの組み込みは M3）。

## 使い方（いまの版）

1. 「色を入力する」の展開図に、手元のキューブの色を塗る（白が上、緑が手前）。「崩す」でランダムな状態も作れます
2. 「✅ ありえる状態です」と出たら「揃える手順を出す」を押す
3. 白を上、緑を手前にしてキューブを持ち、「次へ ▶」で 1 手ずつ一緒に回す

カメラの映像はこの端末の外には送りません。アクセス解析も入れていません。

## 開発

```sh
npm ci
npm run dev     # 開発用（localhost なのでカメラも使える）
npm test        # テスト
npm run build   # dist/ を作る
```

- 要件・設計・進め方：[specs/](specs/)、[AGENTS.md](AGENTS.md)
- 作業の一覧：[Issues](https://github.com/molk7i/cube-guide/issues) と GitHub Projects
- main に入ると GitHub Actions で GitHub Pages に公開されます

使っている技術：TypeScript、Vite、three.js（3D 表示）、cubejs（Kociemba 法の解法）、Vitest

## ライセンス

[MIT](LICENSE)。使っているライブラリ（three.js、cubejs）も MIT です。
