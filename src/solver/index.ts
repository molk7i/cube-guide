// solver/：画面から使う入口。Worker を起動して準備を始め、solve() で手順を返す（FR-06, #14）
import type { Move, State } from '../cube';
import type { Request, Response } from './protocol';

export class Solver {
  private worker = new Worker(new URL('./solver.worker.ts', import.meta.url), { type: 'module' });
  private nextId = 1;
  private pending = new Map<number, { resolve: (m: Move[]) => void; reject: (e: Error) => void }>();
  /** 準備ができたら、かかった時間（ミリ秒）で解決する */
  readonly ready: Promise<number>;

  constructor() {
    this.ready = new Promise((resolve, reject) => {
      this.worker.onmessage = (e: MessageEvent<Response>) => {
        const r = e.data;
        if (r.type === 'ready') resolve(r.initMs);
        else if (r.type === 'solved') this.settle(r.id, p => p.resolve(r.moves));
        else if (r.id !== undefined) this.settle(r.id, p => p.reject(new Error(r.message)));
        else reject(new Error(r.message));
      };
      this.worker.onerror = e => reject(new Error(e.message));
    });
    this.send({ type: 'init' });
  }

  private send(req: Request) { this.worker.postMessage(req); }

  private settle(id: number, fn: (p: { resolve: (m: Move[]) => void; reject: (e: Error) => void }) => void) {
    const p = this.pending.get(id);
    if (p) { this.pending.delete(id); fn(p); }
  }

  async solve(state: State): Promise<Move[]> {
    await this.ready;
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.send({ type: 'solve', id, state });
    });
  }
}
