// フォントのサブセット化。ビルド済みの dist を実際のブラウザで開き、
// 「どの書体・太さで、どの文字が使われているか」を数えてから、その文字だけを woff2 に切り出す。
//   node build.mjs --explicit-index && node tools/subset_fonts.mjs && node build.mjs
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const FONTS = {
  'Shippori Mincho|500': ['shippori-mincho/500Medium/ShipporiMincho_500Medium.ttf', 'shippori-mincho-500'],
  'Zen Kaku Gothic New|400': ['zen-kaku-gothic-new/400Regular/ZenKakuGothicNew_400Regular.ttf', 'zen-kaku-gothic-new-400'],
  'Zen Kaku Gothic New|500': ['zen-kaku-gothic-new/500Medium/ZenKakuGothicNew_500Medium.ttf', 'zen-kaku-gothic-new-500'],
  'Cinzel|400': ['cinzel/400Regular/Cinzel_400Regular.ttf', 'cinzel-400'],
};
// スクリプトが後から差し込む文言と、入力欄で打たれやすい文字
const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const DYNAMIC = '「」に関連する領域を表示しています。名を表示相談テーマ：メールアドレスをコピーしました。選択してください閉じるメニュー未定・その他のご相談0123456789 / ';
const EXTRA = { 'Shippori Mincho|500': ASCII + '、。・「」（）／—＆×', 'Zen Kaku Gothic New|400': ASCII + DYNAMIC + '、。・「」（）／—＆×〒', 'Zen Kaku Gothic New|500': ASCII + DYNAMIC, 'Cinzel|400': ASCII };

const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) { if (f !== 'assets') walk(p); } else if (f.endsWith('.html')) pages.push(p); } })(dist);

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const used = Object.fromEntries(Object.keys(FONTS).map((k) => [k, new Set(EXTRA[k])]));
for (const p of pages) {
  await page.goto('file://' + p, { waitUntil: 'domcontentloaded' });
  const res = await page.evaluate(() => {
    const out = {};
    const add = (cs, text) => {
      const fam = cs.fontFamily.split(',')[0].trim().replace(/["']/g, '');
      const w = +cs.fontWeight >= 450 ? '500' : '400';
      const key = fam + '|' + (fam === 'Shippori Mincho' ? '500' : fam === 'Cinzel' ? '400' : w);
      const t = cs.textTransform === 'uppercase' ? text.toUpperCase() + text : text;
      out[key] = (out[key] || '') + t;
    };
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { if (n.nodeValue.trim() && n.parentElement && !['SCRIPT', 'STYLE'].includes(n.parentElement.tagName)) add(getComputedStyle(n.parentElement), n.nodeValue); }
    for (const el of document.querySelectorAll('input[placeholder]')) add(getComputedStyle(el), el.placeholder);
    for (const el of document.querySelectorAll('option')) add(getComputedStyle(el.closest('select')), el.textContent);
    return out;
  });
  for (const [k, t] of Object.entries(res)) { if (!used[k]) { console.warn('未登録の書体:', k, path.relative(dist, p)); continue; } for (const ch of t) used[k].add(ch); }
}
await browser.close();

const outDir = path.join(root, 'assets/fonts');
mkdirSync(outDir, { recursive: true });
mkdirSync(path.join(root, '.cache'), { recursive: true });
// Cinzel は小文字を持たない（スモールキャップ）ので、和文が混ざったら明朝へフォールバックする
for (const [k, [src, name]] of Object.entries(FONTS)) {
  const txt = path.join(root, '.cache', name + '.txt');
  writeFileSync(txt, [...used[k]].join(''));
  const out = path.join(outDir, name + '.woff2');
  execFileSync('pyftsubset', [path.join(root, 'node_modules/@expo-google-fonts', src), `--text-file=${txt}`, '--flavor=woff2', `--output-file=${out}`, '--layout-features=*', '--no-hinting', '--desubroutinize'], { stdio: 'inherit' });
  console.log(name, used[k].size, '文字', (statSync(out).size / 1024).toFixed(1) + 'KB');
}
