// ユーザーマニュアル（PDF）を作るスクリプト
//
// Jekyll でビルドしたサイト（_site）から、_data/manual.yml に並べたページの本文を取り出し、
// 表紙と目次を付けて A4 の PDF にします。
//
// 使い方：
//   1. サイトをビルドする（例：docker compose run --rm app jekyll build --config _config.yml,_config_local.yml）
//   2. node bin/build-pdf.mjs --site _site --out usermanual.pdf
//
// --compress を付けると、作った PDF を Ghostscript（gs）で小さくします（写真の解像度を 200dpi に下げる。
// 形式は PNG と同じ劣化しない圧縮のまま）。約10MB が約6MB になります。gs の場所を変えるときは、環境変数 GS に gs のパスを指定します。
//
// Playwright が必要です。読み込む場所を変えるときは、環境変数 PLAYWRIGHT_MODULE に
// playwright の index.mjs のパスを指定します（指定しないときは import 'playwright'）。

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, arg, i, all) => {
    if (arg.startsWith('--')) pairs.push([arg.slice(2), all[i + 1]]);
    return pairs;
  }, [])
);
const siteDir = path.resolve(args.site ?? '_site');
const outFile = path.resolve(args.out ?? 'usermanual.pdf');
const compress = process.argv.includes('--compress');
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
    const articles = [];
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
      articles.push(`<article class="manual-page">${body}</article>`);
    }
    // 章の最初のページの上に、章の見出し（緑の帯と白いカード）を置く
    sections.push(`<section class="chapter" id="chapter-${c + 1}">
      <header class="chapter-head"><div class="chapter-card">
        <h1>${c + 1}．${escapeHtml(chapter.title)}</h1>
        ${chapter.description ? `<p>${escapeHtml(chapter.description)}</p>` : ''}
      </div></header>
      ${articles.join('\n')}
    </section>`);
  }

  // 目次
  const toc = manual.chapters.map((chapter, c) => `
    <li><a href="#chapter-${c + 1}">${c + 1}　${escapeHtml(chapter.title)}</a>
      <ol>${chapter.pages.map((p) => `<li><a href="#${anchors.get(p.url)}">${escapeHtml(p.title ?? p.path)}</a></li>`).join('')}</ol>
    </li>`).join('');

  const css = await fs.readFile(cssFile, 'utf8');
  // 表紙に入れる作成日（日本時間）
  const builtDate = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());
  const html = `<!DOCTYPE html>
<html lang="ja"><head><meta charset="UTF-8"><base href="${origin}/"><title>${escapeHtml(manual.title)}</title><style>${css}</style></head>
<body>
  <section class="cover">
    <div class="cover-logo">
      <img src="/assets/img/logo.svg" alt="">
      <div>
        <p class="cover-brand">baserCMS</p>
        <h1>${escapeHtml(manual.title.replace(/^baserCMS\s*/, ''))}</h1>
        <p class="subtitle">${escapeHtml(manual.subtitle ?? '')}</p>
      </div>
    </div>
    <div class="cover-version">
      <p class="version">${escapeHtml(manual.version ?? '')}</p>
      ${manual.checked ? `<p class="checked">${escapeHtml(manual.checked)}</p>` : ''}
      <p class="built">作成日：${builtDate}</p>
    </div>
    <p class="source">このマニュアルは、baserCMS 公式ガイドの運用ガイド（https://baserproject.github.io/5/operation/）から作っています。</p>
  </section>
  <nav class="manual-toc"><h1>目次</h1><ol>${toc}</ol></nav>
  ${sections.join('\n')}
</body></html>`;

  await page.setContent(html, { waitUntil: 'load' });
  const rawFile = compress ? outFile.replace(/\.pdf$/, '') + '.raw.pdf' : outFile;
  await page.pdf({
    path: rawFile,
    format: 'A4',
    printBackground: true,
    outline: true,
    tagged: true,
    margin: { top: '16mm', bottom: '16mm', left: '16mm', right: '16mm' },
    displayHeaderFooter: true,
    // どのページも上端に薄い緑の帯を出す（4系版のデザインに合わせる）
    headerTemplate: '<div style="position:absolute;top:0;left:0;right:0;height:12mm;background:linear-gradient(#cfe6bd,#ffffff);-webkit-print-color-adjust:exact;print-color-adjust:exact;"></div>',
    footerTemplate: '<div style="width:100%;font-size:8px;text-align:center;color:#5fb131;font-family:sans-serif;"><span class="pageNumber"></span></div>',
  });
  if (compress) {
    // 文字・リンク・しおりはそのままで、写真の解像度だけを下げる（JPEG にはしない）
    await promisify(execFile)(process.env.GS ?? 'gs', [
      '-q', '-dNOPAUSE', '-dBATCH', '-sDEVICE=pdfwrite', '-dCompatibilityLevel=1.6',
      '-dDetectDuplicateImages=true',
      '-dDownsampleColorImages=true', '-dColorImageDownsampleType=/Bicubic', '-dColorImageResolution=200',
      '-dAutoFilterColorImages=false', '-dColorImageFilter=/FlateEncode',
      '-dDownsampleGrayImages=true', '-dGrayImageResolution=200',
      '-dAutoFilterGrayImages=false', '-dGrayImageFilter=/FlateEncode',
      `-sOutputFile=${outFile}`, rawFile,
    ]);
    await fs.unlink(rawFile);
  }
  const { size } = await fs.stat(outFile);
  console.log(`PDF を作りました：${outFile}（${(size / 1024 / 1024).toFixed(1)}MB）`);
} finally {
  await browser.close();
  server.close();
}
