// cubejs（MIT）には型定義がないので、使う分だけ宣言する
declare module 'cubejs' {
  export default class Cube {
    constructor();
    static fromString(state: string): Cube;
    static random(): Cube;
    static initSolver(): void;
    move(algorithm: string): this;
    asString(): string;
    isSolved(): boolean;
    solve(maxDepth?: number): string;
  }
}

// solve() などを Cube に足すモジュール（読み込むだけで使える）
declare module 'cubejs/lib/solve.js';
