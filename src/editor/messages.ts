// 検査の結果を、画面に出す文に直す（文言は strings.ts）
import type { ValidationResult } from '../cube';
import { strings } from '../strings';
import { BLANK } from './net';

export function describeResult(result: ValidationResult, input: string): { ok: boolean; text: string; marked: number[] } {
  const blanks = [...input].filter(c => c === BLANK).length;
  if (blanks) return { ok: false, text: strings.check.blanks(blanks), marked: [] };
  if (result.ok) return { ok: true, text: strings.check.ok, marked: [] };
  const e = result.errors[0];
  const marked = result.errors.flatMap(x => ('facelets' in x ? x.facelets : []));
  switch (e.code) {
    case 'length': return { ok: false, text: strings.check.length, marked };
    case 'color-count': {
      const wrong = Object.entries(e.counts).filter(([, n]) => n !== 9)
        .map(([c, n]) => strings.check.countOf(c, n)).join('、');
      return { ok: false, text: strings.check.colorCount(wrong), marked };
    }
    case 'duplicate-center': return { ok: false, text: strings.check.duplicateCenter, marked };
    case 'unknown-corner': case 'unknown-edge': return { ok: false, text: strings.check.unknownPiece, marked };
    case 'duplicate-corner': case 'duplicate-edge': return { ok: false, text: strings.check.duplicatePiece, marked };
    case 'corner-twist': return { ok: false, text: strings.check.twist, marked };
    case 'edge-flip': return { ok: false, text: strings.check.flip, marked };
    case 'parity': return { ok: false, text: strings.check.parity, marked };
  }
}
