// ユーザーマニュアル（PDF）を作るスクリプト
//
// Jekyll でビルドしたサイト（_site）から、_data/manual.yml に並べたページの本文を取り出し、
// 表紙と目次を付けて A4 の PDF にします。
//
// 使い方：
//   1. サイトをビルドする（例：docker compose run --rm app jekyll build --config _config.yml,_config_local.yml）
//   2. node bin/build-pdf.mjs --site _site --out usermanual.pdf
//
// Playwright が必要です。読み込む場所を変えるときは、環境変数 PLAYWRIGHT_MODULE に
// playwright の index.mjs のパスを指定します（指定しないときは import 'playwright'）。

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, arg, i, all) => {
    if (arg.startsWith('--')) pairs.push([arg.slice(2), all[i + 1]]);
    return pairs;
  }, [])
);
const siteDir = path.resolve(args.site ?? '_site');
const outFile = path.resolve(args.out ?? 'usermanual.pdf');
const cssFile = path.join(path.dirname(fileURLToPath(import.meta.url)), 'manual-print.css');

const playwrightModule = process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
  : 'playwright';
const { chromium } = await import(playwrightModule);

// ビルドしたサイトを、手元のサーバーで配る（画像やリンクの URL をサイトと同じに解決するため）
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const candidates = p.endsWith('/') ? [p + 'index.html'] : [p, p + '.html', p + '/index.html'];
  for (const c of candidates) {
    const file = path.join(siteDir, c);
    if (!file.startsWith(siteDir)) break;
    try {
      const body = await fs.readFile(file);
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
      res.end(body);
      return;
    } catch {}
  }
  res.writeHead(404);
  res.end();
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const browser = await chromium.launch();
try {
  const manual = JSON.parse(await fs.readFile(path.join(siteDir, '5/operation/manual.json'), 'utf8'));
  const page = await browser.newPage();

  // マニュアルに入れるページの URL と、PDF の中での見出しの id の対応
  const anchors = new Map();
  manual.chapters.forEach((chapter, c) => chapter.pages.forEach((p, i) => {
    if (!p.url) throw new Error(`ページが見つかりません：${p.path}`);
    anchors.set(p.url, `page-${c + 1}-${i + 1}`);
  }));

  // 各ページの本文を取り出す
  const sections = [];
  for (const [c, chapter] of manual.chapters.entries()) {
    sections.push(`<section class="chapter-title" id="chapter-${c + 1}"><p class="chapter-number">${c + 1}</p><h1>${escapeHtml(chapter.title)}</h1></section>`);
    for (const p of chapter.pages) {
      await page.goto(origin + p.url, { waitUntil: 'load' });
      const body = await page.evaluate(({ anchors, id, siteOrigin }) => {
        const root = document.querySelector('.contents-body').cloneNode(true);
        root.querySelectorAll('.crumbs, .toc, .dev-only, script').forEach((el) => el.remove());
        // 見出しの id を、ページごとに重ならないようにする
        root.querySelectorAll('[id]').forEach((el) => { el.id = `${id}--${el.id}`; });
        const h1 = root.querySelector('h1');
        if (h1) h1.id = id;
        root.querySelectorAll('img').forEach((img) => { img.setAttribute('src', img.src); });
        root.querySelectorAll('a[href]').forEach((a) => {
          const url = new URL(a.getAttribute('href'), location.href);
          if (url.origin !== location.origin) return;
          const key = url.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
          if (anchors[key]) {
            // マニュアルに入っているページへのリンクは、PDF の中へ飛ばす
            a.setAttribute('href', url.hash ? `#${anchors[key]}--${decodeURIComponent(url.hash.slice(1))}` : `#${anchors[key]}`);
          } else {
            // 入っていないページは、公開しているサイトへ
            a.setAttribute('href', siteOrigin + url.pathname + url.hash);
          }
        });
        return root.innerHTML;
      }, { anchors: Object.fromEntries(anchors), id: anchors.get(p.url), siteOrigin: 'https://baserproject.github.io' });
      sections.push(`<article class="manual-page">${body}</article>`);
    }
  }

  // 目次
  const toc = manual.chapters.map((chapter, c) => `
    <li><a href="#chapter-${c + 1}">${c + 1}　${escapeHtml(chapter.title)}</a>
      <ol>${chapter.pages.map((p) => `<li><a href="#${anchors.get(p.url)}">${escapeHtml(p.title ?? p.path)}</a></li>`).join('')}</ol>
    </li>`).join('');

  const css = await fs.readFile(cssFile, 'utf8');
  const html = `<!DOCTYPE html>
<html lang="ja"><head><meta charset="UTF-8"><base href="${origin}/"><title>${escapeHtml(manual.title)}</title><style>${css}</style></head>
<body>
  <section class="cover">
    <h1>${escapeHtml(manual.title)}</h1>
    <p class="subtitle">${escapeHtml(manual.subtitle ?? '')}</p>
    <p class="version">${escapeHtml(manual.version ?? '')}</p>
    <p class="source">このマニュアルは、baserCMS 公式ガイドの運用ガイド（https://baserproject.github.io/5/operation/）から作っています。</p>
  </section>
  <nav class="manual-toc"><h1>目次</h1><ol>${toc}</ol></nav>
  ${sections.join('\n')}
</body></html>`;

  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: outFile,
    format: 'A4',
    printBackground: true,
    outline: true,
    tagged: true,
    margin: { top: '18mm', bottom: '18mm', left: '16mm', right: '16mm' },
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="width:100%;font-size:8px;text-align:center;color:#666;"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  });
  console.log(`PDF を作りました：${outFile}`);
} finally {
  await browser.close();
  server.close();
}
