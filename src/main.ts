import { MOVE_NAMES, SOLVED, applyMoves, validate, type Move } from './cube';
import { NetEditor } from './editor/net-editor';
import { EMPTY_INPUT } from './editor/net';
import { describeMove } from './guide/describe';
import { holdDiagram } from './guide/hold';
import { GuidePlayer } from './guide/player';
import { Solver } from './solver';
import { strings } from './strings';
import { STANDARD_COLORS } from './view/colors';
import { CubeView } from './view/cube-view';

// 画面：色の入力（#13）→ 揃える手順の計算（#14）→ 1 手ずつの案内（#15）
const S = strings.guide;
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <header>
    <h1>${strings.appName}</h1>
    <p class="muted only-input">${strings.wip}</p>
  </header>

  <section id="guide" class="only-guide">
    <div class="hold">
      <div class="hold-figure">${holdDiagram(STANDARD_COLORS)}</div>
      <div><p><b>${S.hold}</b></p><p class="muted">${S.holdNote}</p></div>
    </div>
    <div class="guide-head">
      <span id="progress" class="progress"></span>
      <label class="speed">${S.speed}
        <select id="speed">
          <option value="700">${S.speeds.slow}</option>
          <option value="400" selected>${S.speeds.normal}</option>
          <option value="200">${S.speeds.fast}</option>
        </select>
      </label>
    </div>
    <p id="move" class="move"></p>
    <p id="move-text" class="move-text"></p>
    <ol id="moves" class="moves"></ol>
  </section>

  <div id="view" class="cube-view" aria-label="${strings.dragHint}"></div>
  <p class="muted center">${strings.dragHint}</p>

  <div class="tools only-input">
    <button id="btn-scramble">${strings.scramble}</button>
    <button id="btn-solved">${strings.solved}</button>
    <button id="btn-clear">${strings.clear}</button>
    <button id="btn-reset">${strings.resetView}</button>
  </div>
  <p id="scramble" class="muted center mono only-input"></p>

  <section class="only-input">
    <h2>${strings.editor.title}</h2>
    <p class="muted">${strings.editor.howTo}</p>
    <p id="status" class="status"></p>
    <button id="btn-solve" class="solve" disabled>${S.preparing}</button>
    <div id="net"></div>
    <p class="muted">${strings.editor.orientation}</p>
  </section>

  <div class="tools only-guide">
    <button id="btn-back">${S.back}</button>
    <button id="btn-reset2">${strings.resetView}</button>
  </div>

  <footer class="muted">
    <p><a href="${import.meta.env.BASE_URL}camera/">${strings.cameraTest}</a>・<a href="${import.meta.env.BASE_URL}history/">開発の記録</a></p>
    <p>${strings.privacy}</p>
  </footer>

  <nav id="palette" class="palette only-input"></nav>
  <nav class="controls only-guide">
    <button id="btn-prev">◀ ${S.prev}</button>
    <button id="btn-next" class="primary">${S.next} ▶</button>
    <button id="btn-play">${S.play}</button>
  </nav>
`;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const setMode = (mode: 'input' | 'guide') => { document.body.dataset.mode = mode; };
setMode('input');

let view: CubeView | null = null;
try {
  view = new CubeView($('view'));
} catch {
  $('view').textContent = strings.noWebGL;
}

// ---------- 解法（裏で準備を始めておく。C-05）。展開図より先に用意する（展開図を作るとボタンの表示を更新するため） ----------
const solver = new Solver();
let solverReady = false;
solver.ready.then(ms => { solverReady = true; console.info(`解法の準備：${ms.toFixed(0)} ms`); updateSolveButton(); });

// ---------- 入力 ----------
let current = EMPTY_INPUT, currentOk = false;
const editor = new NetEditor($('net'), $('palette'), $('status'), STANDARD_COLORS, EMPTY_INPUT, (input, ok) => {
  current = input; currentOk = ok;
  view?.setState(input);
  updateSolveButton();
});

$('btn-scramble').onclick = () => {
  const moves = Array.from({ length: 20 }, () => MOVE_NAMES[Math.floor(Math.random() * MOVE_NAMES.length)]);
  editor.setInput(applyMoves(SOLVED, moves));
  $('scramble').textContent = strings.scrambledWith(moves.join(' '));
};
$('btn-solved').onclick = () => { editor.setInput(SOLVED); $('scramble').textContent = ''; };
$('btn-clear').onclick = () => { editor.setInput(EMPTY_INPUT); $('scramble').textContent = ''; };
$('btn-reset').onclick = $('btn-reset2').onclick = () => view?.resetView();

function updateSolveButton() {
  const b = $<HTMLButtonElement>('btn-solve');
  b.textContent = solverReady ? S.solve : S.preparing;
  b.disabled = !solverReady || !currentOk;
}

$('btn-solve').onclick = async () => {
  const result = validate(current);
  if (!result.ok) return;
  const b = $<HTMLButtonElement>('btn-solve');
  b.disabled = true; b.textContent = S.solving;
  try {
    const moves = await solver.solve(result.state);
    startGuide(result.state, moves);
  } catch {
    $('status').textContent = S.failed;
  } finally {
    updateSolveButton();
  }
};

// ---------- 1 手ずつの案内（#15） ----------
let player: GuidePlayer | null = null;
let playing = false;
let animating = false;   // 回している途中は「揃いました」を出さない
const speed = () => Number($<HTMLSelectElement>('speed').value);

function startGuide(state: string, moves: Move[]) {
  player = new GuidePlayer(state, moves);
  view?.setState(state);
  view?.resetView();   // 画面のキューブも持ち方の図と同じ向き（白が上、緑が手前）にそろえる（FR-08）
  $('moves').innerHTML = moves.map((m, i) => `<li data-i="${i}">${m}</li>`).join('');
  setMode('guide');
  window.scrollTo({ top: 0 });
  renderGuide();
}

function renderGuide() {
  if (!player) return;
  const n = player.moves.length, i = player.index;
  $('progress').textContent = S.progress(i, n);
  if (n === 0) {
    $('move').textContent = ''; $('move-text').textContent = S.already;
  } else if (player.done && animating) {
    $('move').textContent = player.moves[n - 1]; $('move-text').textContent = describeMove(player.moves[n - 1]);
  } else if (player.done && !animating) {
    $('move').textContent = ''; $('move-text').textContent = S.done;
  } else {
    $('move').textContent = player.moves[i];
    $('move-text').textContent = (i === 0 ? `${S.start}\n` : '') + describeMove(player.moves[i]);
  }
  [...$('moves').children].forEach((li, k) => {
    li.className = k < i ? 'past' : k === i ? 'now' : '';
  });
  $('moves').children[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  $<HTMLButtonElement>('btn-prev').disabled = i === 0;
  $<HTMLButtonElement>('btn-next').disabled = player.done;
  $('btn-play').textContent = playing ? S.pause : S.play;
}

async function animate(step: { move: Move; to: string } | null | undefined) {
  if (!step) return false;
  animating = true;
  renderGuide();
  await view?.animateMove(step.move, step.to, speed());
  animating = false;
  renderGuide();
  return true;
}
const stepNext = () => animate(player?.next());
const stepPrev = () => animate(player?.prev());

$('btn-next').onclick = () => { playing = false; void stepNext(); };
$('btn-prev').onclick = () => { playing = false; void stepPrev(); };
$('btn-play').onclick = async () => {
  playing = !playing;
  renderGuide();
  while (playing && (await stepNext())) {
    await new Promise(r => setTimeout(r, speed() * 0.6));   // 手と手の間に少し間をあける
  }
  playing = false;
  renderGuide();
};
$('btn-back').onclick = () => {
  playing = false; player = null;
  view?.setState(current);
  setMode('input');
};
