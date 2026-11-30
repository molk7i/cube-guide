// 展開図で色を入力・修正する（FR-04, FR-05, #13）
// 下の色の見本で色を選び、マスをタップして塗る。指でなぞると続けて塗れる
import { FACES, type Face, validate } from '../cube';
import { strings } from '../strings';
import type { FaceColors } from '../view/colors';
import { describeResult } from './messages';
import { BLANK, isCenter, netCell } from './net';

export class NetEditor {
  private cells: HTMLButtonElement[] = [];
  private current: Face = 'U';
  private painting = false;

  constructor(
    private root: HTMLElement,
    private palette: HTMLElement,
    private status: HTMLElement,
    private colors: FaceColors,
    private input: string,
    private onChange: (input: string, ok: boolean) => void,
  ) {
    this.buildNet();
    this.buildPalette();
    this.refresh();
  }

  private buildNet() {
    this.root.classList.add('net');
    for (let i = 0; i < 54; i++) {
      const b = document.createElement('button');
      const { row, col } = netCell(i);
      b.className = 'net-cell';
      b.style.gridRow = String(row + 1);
      b.style.gridColumn = String(col + 1);
      if (isCenter(i)) { b.disabled = true; b.title = strings.editor.centerFixed; }
      b.dataset.index = String(i);
      this.root.appendChild(b);
      this.cells.push(b);
    }
    // 指でなぞって続けて塗れるように、pointer のイベントで扱う
    this.root.addEventListener('pointerdown', e => { this.painting = true; this.paintAt(e); });
    this.root.addEventListener('pointermove', e => { if (this.painting) this.paintAt(e); });
    window.addEventListener('pointerup', () => { this.painting = false; });
    this.root.style.touchAction = 'none';
  }

  private buildPalette() {
    this.palette.innerHTML = '';
    for (const f of FACES) {
      const b = document.createElement('button');
      b.className = 'swatch';
      b.style.background = this.colors[f];
      b.setAttribute('aria-label', strings.colorName[f]);
      b.onclick = () => { this.current = f; this.refreshPalette(); };
      this.palette.appendChild(b);
    }
    this.refreshPalette();
  }

  private refreshPalette() {
    [...this.palette.children].forEach((b, k) => b.classList.toggle('selected', FACES[k] === this.current));
  }

  private paintAt(e: PointerEvent) {
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const i = el?.dataset.index;
    if (i === undefined || isCenter(+i) || this.input[+i] === this.current) return;
    this.input = this.input.slice(0, +i) + this.current + this.input.slice(+i + 1);
    this.refresh();
  }

  /** 外から状態を入れる（崩す・揃える・読み取りの結果など） */
  setInput(input: string) {
    this.input = input;
    this.refresh();
  }

  private refresh() {
    const result = validate(this.input);
    const msg = describeResult(result, this.input);
    const marked = new Set(msg.marked);
    this.cells.forEach((b, i) => {
      const c = this.input[i];
      b.style.background = c === BLANK ? '' : this.colors[c as Face];
      b.classList.toggle('blank', c === BLANK);
      b.classList.toggle('marked', marked.has(i));
    });
    this.status.textContent = msg.text;
    this.status.className = msg.ok ? 'status ok' : 'status ng';
    this.onChange(this.input, msg.ok);
  }
}
