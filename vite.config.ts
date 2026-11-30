/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

// GitHub Pages は https://molk7i.github.io/cube-guide/ のサブパスで配信される（design.md §6）
export default defineConfig({
  base: '/cube-guide/',
  // three.js があるため 1 つのファイルが 500kB を超える。NFR-05（最初の表示 1MB 程度）の範囲内なので警告の上限を上げる
  build: { target: 'es2022', chunkSizeWarningLimit: 800 },
  test: { include: ['src/**/*.test.ts'] },
});
