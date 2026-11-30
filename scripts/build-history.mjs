// 開発の記録を作る（FR-16, #47）
//
// stage/ で始まる注釈付きタグごとに、その時点のアプリをビルドして <出力先>/<名前>/ に置き、
// 各段階を時系列に並べた一覧ページ <出力先>/index.html を作る。
//   使い方：node scripts/build-history.mjs dist/history
// タグの付け方：git tag -a stage/05-net-editor <コミット> -m "1 行目：見出し" -m "本文：説明"
//   本文に「入口: camera/」の行を入れると、一覧から開く場所を変えられる
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const REPO = 'https://github.com/molk7i/cube-guide';
const BASE = '/cube-guide/history/';
const outRoot = resolve(process.argv[2] ?? 'dist/history');
const work = resolve('.history-work');

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: 'inherit' });
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// タグの一覧（古い順）。%(*...) は注釈付きタグが指すコミットの情報
const SEP = '\u001f', END = '\u001e';
const raw = git('for-each-ref', 'refs/tags/stage/', '--sort=*committerdate',
  `--format=%(refname:short)${SEP}%(contents:subject)${SEP}%(contents:body)${SEP}%(*committerdate:short)${SEP}%(*objectname)${END}`);
const stages = raw.split(END).map(s => s.trim()).filter(Boolean).map(line => {
  const [tag, title, body, date, commit] = line.split(SEP);
  // 本文の「入口: camera/」の行で、一覧から開く場所を指定できる（なければトップ）
  const m = body.match(/^入口[:：]\s*(\S+)\s*$/m);
  return { tag, name: tag.replace(/^stage\//, ''), title, body: body.replace(/^入口[:：].*$/m, '').trim(), date, commit, entryPath: m?.[1] };
});
console.log(`段階：${stages.length} 個`);

// 開発途中の記録だと分かる帯を、各ページの上に入れる
function banner(stage) {
  return `<div style="position:sticky;top:0;z-index:9999;background:#222;color:#fff;font:13px/1.5 system-ui,sans-serif;padding:6px 12px;text-align:center">`
    + `開発の記録：${esc(stage.date)} 時点の「${esc(stage.title)}」です。`
    + `<a href="${BASE}" style="color:#9cf">一覧へ</a>・<a href="/cube-guide/" style="color:#9cf">最新版へ</a></div>`;
}
function addBanner(dir, stage) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) addBanner(p, stage);
    else if (f.endsWith('.html')) {
      const html = readFileSync(p, 'utf8');
      writeFileSync(p, html.replace(/<body([^>]*)>/i, m => `${m}\n${banner(stage)}`));
    }
  }
}

rmSync(work, { recursive: true, force: true });
mkdirSync(outRoot, { recursive: true });
for (const s of stages) {
  const src = join(work, s.name), out = join(outRoot, s.name);
  console.log(`== ${s.tag}（${s.date}）`);
  git('worktree', 'add', '--detach', src, s.tag);
  try {
    if (existsSync(join(src, 'package.json'))) {
      // Vite のころ：その時点の依存で、記録用の場所に向けてビルドする
      run('npm', ['ci', '--no-audit', '--no-fund'], src);
      run('npx', ['vite', 'build', `--base=${BASE}${s.name}/`, `--outDir=${out}`, '--emptyOutDir'], src);
    } else {
      // Vite より前（spikes/ の静的なページ）：そのまま置く
      cpSync(join(src, 'spikes'), out, { recursive: true });
    }
    addBanner(out, s);
    s.entry = s.entryPath ? `${s.name}/${s.entryPath}` : existsSync(join(out, 'index.html')) ? `${s.name}/` : `${s.name}/camera/`;
  } finally {
    git('worktree', 'remove', '--force', src);
  }
}
rmSync(work, { recursive: true, force: true });

// 一覧ページ
const linkify = t => esc(t).replace(/#(\d+)/g, `<a href="${REPO}/pull/$1">#$1</a>`).replace(/\n/g, '<br>');
const items = stages.map((s, i) => `
  <li>
    <div class="date">${esc(s.date)}</div>
    <h2><span class="no">${String(i + 1).padStart(2, '0')}</span> ${esc(s.title)}</h2>
    ${s.body ? `<p>${linkify(s.body)}</p>` : ''}
    <p class="links"><a class="open" href="${s.entry}">この時点のページを開く</a>
      <a href="${REPO}/tree/${s.commit}">この時点のコード</a></p>
  </li>`).join('');
writeFileSync(join(outRoot, 'index.html'), `<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>開発の記録 - cube-guide</title>
<style>
  :root { color-scheme: light dark; font-family: system-ui, -apple-system, "Hiragino Sans", sans-serif; }
  body { margin: 0 auto; max-width: 640px; padding: 16px; line-height: 1.7; }
  h1 { font-size: 22px; margin-bottom: 4px; }
  .lead { opacity: .75; font-size: 14px; }
  ol { list-style: none; padding: 0; margin: 24px 0; border-left: 2px solid #8886; }
  li { position: relative; padding: 0 0 28px 20px; }
  li::before { content: ''; position: absolute; left: -7px; top: 6px; width: 12px; height: 12px; border-radius: 50%; background: #2f6fdf; }
  .date { font-size: 13px; opacity: .7; }
  h2 { font-size: 17px; margin: 2px 0 6px; }
  .no { font-family: ui-monospace, Menlo, monospace; opacity: .6; margin-right: 4px; }
  li p { margin: 4px 0; font-size: 15px; }
  .links a { margin-right: 14px; font-size: 14px; }
  .open { font-weight: 600; }
</style></head><body>
<h1>cube-guide 開発の記録</h1>
<p class="lead">キューブをカメラで読み取り、揃える手順を案内するアプリを作っています。節目ごとのページを、その時点のまま残しています。</p>
<p class="lead"><a href="/cube-guide/">最新版を開く</a>・<a href="${REPO}">GitHub</a></p>
<ol>${items}
</ol>
</body></html>
`);
console.log(`一覧：${join(outRoot, 'index.html')}`);
