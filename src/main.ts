import { strings } from './strings';

// M1 の間の仮の画面。#12・#13 で 3D 表示と展開図に置き換える
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <h1>${strings.appName}</h1>
  <p>${strings.tagline}</p>
  <p class="muted">${strings.wip}</p>
  <p><a href="${import.meta.env.BASE_URL}camera/">${strings.cameraTest}</a></p>
  <p class="muted">${strings.privacy}</p>
`;
