import { describe, expect, it } from 'vitest';
import { SOLVED, applyMoves, parseMoves } from '../cube';
import { describeMove } from './describe';
import { GuidePlayer } from './player';

const scramble = parseMoves("R U F' D2 L B'");
const start = applyMoves(SOLVED, scramble);
const solution = parseMoves("B L' D2 F U' R'");

describe('手順の再生', () => {
  it('最後まで進むと揃う', () => {
    const p = new GuidePlayer(start, solution);
    let step;
    while ((step = p.next())) expect(applyMoves(step.from, [step.move])).toBe(step.to);
    expect(p.done).toBe(true);
    expect(p.state).toBe(SOLVED);
  });

  it('戻ると、直前の手の逆を回して前の状態に戻る', () => {
    const p = new GuidePlayer(start, solution);
    p.next(); p.next();
    const back = p.prev()!;
    expect(back.move).toBe("L");          // 2 手目 L' の逆
    expect(back.to).toBe(p.state);
    expect(p.index).toBe(1);
    expect(applyMoves(back.from, [back.move])).toBe(back.to);
  });

  it('最初より前・最後より後へは進まない', () => {
    const p = new GuidePlayer(start, solution);
    expect(p.prev()).toBeNull();
    for (let i = 0; i < solution.length; i++) p.next();
    expect(p.next()).toBeNull();
  });
});

describe('手の説明の文', () => {
  it('面と向きを日本語で言う', () => {
    expect(describeMove('R')).toContain('右');
    expect(describeMove('R')).toContain('時計回り');
    expect(describeMove("U'")).toContain('反時計回り');
    expect(describeMove('F2')).toContain('180');
  });
});
