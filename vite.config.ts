/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

// GitHub Pages は https://molk7i.github.io/cube-guide/ のサブパスで配信される（design.md §6）
export default defineConfig({
  base: '/cube-guide/',
  build: { target: 'es2022' },
  test: { include: ['src/**/*.test.ts'] },
});
