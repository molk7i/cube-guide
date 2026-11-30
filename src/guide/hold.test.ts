import { describe, expect, it } from 'vitest';
import { STANDARD_COLORS } from '../view/colors';
import { holdDiagram } from './hold';

describe('持ち方の図', () => {
  it('上・手前・右の 3 面を 9 マスずつ描き、面の名前を添える', () => {
    const svg = holdDiagram(STANDARD_COLORS);
    expect(svg.match(/<polygon/g)).toHaveLength(27);
    expect(svg.match(new RegExp(STANDARD_COLORS.U, 'g'))).toHaveLength(9);
    expect(svg.match(new RegExp(STANDARD_COLORS.F, 'g'))).toHaveLength(9);
    expect(svg).toContain('上');
    expect(svg).toContain('手前');
  });
});
