import { MOVE_NAMES, SOLVED, applyMoves } from './cube';
import { strings } from './strings';
import { CubeView } from './view/cube-view';

// M1 の間の画面：3D 表示を試す（#12）。展開図での入力は #13 で足す
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <header>
    <h1>${strings.appName}</h1>
    <p class="muted">${strings.wip}</p>
  </header>
  <div id="view" class="cube-view" aria-label="${strings.dragHint}"></div>
  <p class="muted center">${strings.dragHint}</p>
  <p id="scramble" class="muted center mono"></p>
  <nav class="actions">
    <button id="btn-scramble" class="primary">${strings.scramble}</button>
    <button id="btn-solved">${strings.solved}</button>
    <button id="btn-reset">${strings.resetView}</button>
  </nav>
  <footer class="muted">
    <p><a href="${import.meta.env.BASE_URL}camera/">${strings.cameraTest}</a></p>
    <p>${strings.privacy}</p>
  </footer>
`;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

let view: CubeView;
try {
  view = new CubeView($('view'));
} catch {
  $('view').textContent = strings.noWebGL;
  throw new Error('WebGL を使えない');
}

$('btn-scramble').onclick = () => {
  const moves = Array.from({ length: 20 }, () => MOVE_NAMES[Math.floor(Math.random() * MOVE_NAMES.length)]);
  view.setState(applyMoves(SOLVED, moves));
  $('scramble').textContent = strings.scrambledWith(moves.join(' '));
};
$('btn-solved').onclick = () => {
  view.setState(SOLVED);
  $('scramble').textContent = '';
};
$('btn-reset').onclick = () => view.resetView();
