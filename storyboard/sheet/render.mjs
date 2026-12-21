import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const board = join(import.meta.dirname, '..');
const markdown = readFileSync(join(board, 'STORYBOARD.md'), 'utf8');
const rows = markdown.split('## Scenes\n')[1].split('\n## ')[0]
  .split('\n').filter(row => /^\| \d+ \|/.test(row));
const frames = readdirSync(join(board, 'frames')).filter(f => /\.(webp|png)$/.test(f)).sort();
if (!rows.length || rows.length !== frames.length) throw Error('Expected one frame per scene');
const scenes = rows.map((row, index) => {
  const [number, time, , type, , , , vo] = row.slice(2, -2).split(' | ');
  const id = number.padStart(2, '0');
  if (!frames[index].startsWith(`${id}-`) || !vo) throw Error(`Check scene ${id}`);
  return { id, time, type, vo };
});

// Prefer Playwright's matching browser, then Evergarden's preinstalled Chrome.
const cache = join(homedir(), '.cache/ms-playwright');
const chrome = existsSync(chromium.executablePath()) ? chromium.executablePath() :
  readdirSync(cache).filter(dir => /^chromium-\d+$/.test(dir)).sort((a, b) =>
    b.localeCompare(a, 'en', { numeric: true }))
    .map(dir => join(cache, dir, 'chrome-linux64/chrome')).find(existsSync);
const browser = await chromium.launch({ executablePath: chrome });
try {
  const page = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
  const font = import.meta.resolve('@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2');
  // No dev server or remote fonts. Resolve only the sheet's own assets.
  await page.route('https://sheet.invalid/**', route => {
    const key = new URL(route.request().url()).pathname.slice(1);
    const path = key === 'font.woff2' ? fileURLToPath(font) : join(board, 'frames', frames[Number(key)]);
    return route.fulfill({ path });
  });
  await page.setContent(`<!doctype html><html lang="id"><style>
    @font-face { font-family:'DM Sans'; font-weight:100 1000; src:url(https://sheet.invalid/font.woff2) }
    @page { size:3840px 2160px; margin:0 }
    * { box-sizing:border-box; margin:0; print-color-adjust:exact }
    body { background:#fbf8f1; color:#05131d; font:26px/1.21 'DM Sans'; padding:48px 64px;
      display:grid; grid-template-columns:repeat(4,1fr); grid-template-rows:repeat(3,672px); gap:24px 48px }
    article { min-width:0 }
    img { display:block; width:100%; outline:3px solid; box-shadow:8px 8px #05131d }
    header { display:flex; align-items:center; gap:18px; margin:19px 0 9px; font-size:29px; font-weight:800; line-height:38px }
    b { background:#f2cd37; padding:0 12px; border:2px solid; border-radius:8px }
    span { margin-left:auto; font-size:25px; font-weight:600 }
    aside { padding:38px 44px; background:#05131d; color:#fbf8f1; align-self:start; height:502px; box-shadow:8px 8px #f2cd37 }
    h1 { font-size:115px; letter-spacing:-4px; color:#f2cd37; line-height:1.1 }
    h2 { font-size:46px; margin:12px 0 56px }
    aside p { font-size:30px; line-height:1.45 }
    footer { margin-top:30px; font-weight:650; line-height:1.4 }
  </style><body><section><aside><h1>Legoin</h1><h2>Papan cerita · 01:30</h2>
    <p>Kelompok 5 · Visual Komputer Cerdas<br>Sekolah Vokasi IPB University<br>1920 × 1080 · Bahasa Indonesia</p></aside>
    <footer>08 · Rakitan contoh akan diganti dengan hasil AI.<br>09 · Pratinjau contoh akan diganti setelah pindai ulang.</footer></section></body></html>`);
  await page.evaluate(async scenes => {
    for (const [i, { id, time, type, vo }] of scenes.entries()) {
      const cell = document.createElement('article');
      cell.innerHTML = `<img src="https://sheet.invalid/${i}"><header><b></b><time></time><span></span></header><p></p>`;
      for (const [selector, text] of Object.entries({ b: id, time, span: type, p: vo })) {
        cell.querySelector(selector).textContent = text;
      }
      document.body.append(cell);
    }
    await Promise.all([...document.images].map(img => img.decode()));
    await document.fonts.ready;
    if (!document.fonts.check('26px "DM Sans"')) throw Error('DM Sans unavailable');
    for (const cell of document.body.children) {
      const img = cell.querySelector('img');
      if (img && img.naturalWidth * 9 !== img.naturalHeight * 16) throw Error(`Not 16:9: ${img.src}`);
      if (cell.scrollHeight > cell.clientHeight || cell.scrollWidth > cell.clientWidth) {
        throw Error(`Caption overflow: ${cell.textContent}`);
      }
    }
  }, scenes);
  await page.screenshot({ path: join(board, 'contact-sheet.png') });
  await page.pdf({ path: join(board, 'contact-sheet.pdf'), preferCSSPageSize: true, printBackground: true });
  console.log(`Rendered ${scenes.length} scenes and captions in both formats.`);
} finally {
  await browser.close();
}
