// 解法の計算を画面とは別のスレッドで行う（C-05：準備に数秒かかっても画面を止めない）
import { initKociemba, solveKociemba } from './kociemba';
import type { Request, Response } from './protocol';

const post = (r: Response) => (self as unknown as Worker).postMessage(r);

self.onmessage = (e: MessageEvent<Request>) => {
  const req = e.data;
  try {
    if (req.type === 'init') {
      post({ type: 'ready', initMs: initKociemba() });
    } else {
      const t = performance.now();
      const moves = solveKociemba(req.state);
      post({ type: 'solved', id: req.id, moves, ms: performance.now() - t });
    }
  } catch (err) {
    post({ type: 'error', id: 'id' in req ? req.id : undefined, message: String(err) });
  }
};
