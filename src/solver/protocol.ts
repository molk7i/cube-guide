// 画面と Worker の間でやりとりするメッセージ
import type { Move, State } from '../cube';

export type Request =
  | { type: 'init' }
  | { type: 'solve'; id: number; state: State };

export type Response =
  | { type: 'ready'; initMs: number }
  | { type: 'solved'; id: number; moves: Move[]; ms: number }
  | { type: 'error'; id?: number; message: string };
