import { MOVE_NAMES, SOLVED, applyMoves } from './cube';
import { NetEditor } from './editor/net-editor';
import { EMPTY_INPUT } from './editor/net';
import { strings } from './strings';
import { STANDARD_COLORS } from './view/colors';
import { CubeView } from './view/cube-view';

// M1 の間の画面：色の手入力（#13）と 3D 表示（#12）。手順ガイドは M2 で足す
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <header>
    <h1>${strings.appName}</h1>
    <p class="muted">${strings.wip}</p>
  </header>
  <div id="view" class="cube-view" aria-label="${strings.dragHint}"></div>
  <p class="muted center">${strings.dragHint}</p>
  <div class="tools">
    <button id="btn-scramble">${strings.scramble}</button>
    <button id="btn-solved">${strings.solved}</button>
    <button id="btn-clear">${strings.clear}</button>
    <button id="btn-reset">${strings.resetView}</button>
  </div>
  <p id="scramble" class="muted center mono"></p>
  <section>
    <h2>${strings.editor.title}</h2>
    <p class="muted">${strings.editor.howTo}</p>
    <p id="status" class="status"></p>
    <div id="net"></div>
    <p class="muted">${strings.editor.orientation}</p>
  </section>
  <footer class="muted">
    <p><a href="${import.meta.env.BASE_URL}camera/">${strings.cameraTest}</a></p>
    <p>${strings.privacy}</p>
  </footer>
  <nav id="palette" class="palette"></nav>
`;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

let view: CubeView | null = null;
try {
  view = new CubeView($('view'));
} catch {
  $('view').textContent = strings.noWebGL;
}

// 展開図を変えたら 3D 表示も変える
const editor = new NetEditor($('net'), $('palette'), $('status'), STANDARD_COLORS, EMPTY_INPUT, input => {
  view?.setState(input);
});

$('btn-scramble').onclick = () => {
  const moves = Array.from({ length: 20 }, () => MOVE_NAMES[Math.floor(Math.random() * MOVE_NAMES.length)]);
  editor.setInput(applyMoves(SOLVED, moves));
  $('scramble').textContent = strings.scrambledWith(moves.join(' '));
};
$('btn-solved').onclick = () => { editor.setInput(SOLVED); $('scramble').textContent = ''; };
$('btn-clear').onclick = () => { editor.setInput(EMPTY_INPUT); $('scramble').textContent = ''; };
$('btn-reset').onclick = () => view?.resetView();
