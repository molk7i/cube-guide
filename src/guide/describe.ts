// 手の記号を、記号を知らない人にも分かる文にする（#15。矢印は #16）
import type { Move } from '../cube';
import { strings } from '../strings';

export function describeMove(move: Move): string {
  const face = move[0] as keyof typeof strings.faceName;
  const turn = move.endsWith('2') ? strings.turn.half : move.endsWith("'") ? strings.turn.ccw : strings.turn.cw;
  return strings.moveText(strings.faceName[face], turn);
}
