// 手順の再生（次へ・戻る）の状態を持つ。画面に依存しない（#15）
import { type Move, type State, applyMove, invertMoves } from '../cube';

export type Step = { move: Move; from: State; to: State };

export class GuidePlayer {
  /** states[i]：i 手目を回す前の状態。states[moves.length] が揃った状態 */
  readonly states: State[];
  private _index = 0;

  constructor(start: State, readonly moves: Move[]) {
    this.states = [start];
    for (const m of moves) this.states.push(applyMove(this.states[this.states.length - 1], m));
  }

  /** 次に回す手の番号（0 始まり）。moves.length なら終わり */
  get index() { return this._index; }
  get done() { return this._index >= this.moves.length; }
  get state() { return this.states[this._index]; }

  /** 次の手へ進む。アニメーションのため、回す手と前後の状態を返す */
  next(): Step | null {
    if (this.done) return null;
    const i = this._index++;
    return { move: this.moves[i], from: this.states[i], to: this.states[i + 1] };
  }

  /** 1 手戻る（直前の手の逆を回す） */
  prev(): Step | null {
    if (this._index === 0) return null;
    const i = --this._index;
    return { move: invertMoves([this.moves[i]])[0], from: this.states[i + 1], to: this.states[i] };
  }
}
