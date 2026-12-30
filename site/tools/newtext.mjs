// 新サイトにあって旧サイトにない文言の一覧（＝新しく足した文言）。創作が紛れていないかの確認用。
import { createRequire } from 'node:module';
import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const root = path.resolve(import.meta.dirname, '..'), dist = path.join(root, 'dist');
const norm = (s) => s.normalize('NFKC').replace(/[\s\u3000↗→↘↓]+/g, '');
const legacy = norm(readdirSync(path.join(root, 'audit/lock')).map((f) => readFileSync(path.join(root, 'audit/lock', f), 'utf8')).join('\n'));
const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) { if (f !== 'assets') walk(p); } else if (f.endsWith('.html')) pages.push(p); } })(dist);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await browser.newPage();
const found = new Map();
for (const p of pages) {
  await page.goto('file://' + p);
  const lines = await page.evaluate(() => { const out = []; const BLOCK = 'p,li,h1,h2,h3,h4,dt,dd,summary,figcaption,button,label,option,a,span.sv-d,span.sl-d,small'; for (const el of document.body.querySelectorAll(BLOCK)) { if (el.closest('script,style')) continue; if (el.querySelector(BLOCK)) continue; out.push(el.textContent.trim()); } for (const el of document.querySelectorAll('[aria-label],[placeholder],img[alt]')) out.push(el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.getAttribute('alt')); return out; });
  for (const l of lines) { if (!l) continue; const n = norm(l); if (!n || legacy.includes(n)) continue; if (!found.has(l)) found.set(l, new Set()); found.get(l).add(path.relative(dist, p).replace(/index\.html$/, '') || '/'); }
}
await browser.close();
const out = ['# 新サイトで新しく足した文言（旧サイトの本文にないもの）', '', ...[...found].map(([l, ps]) => `- ${l}　〔${[...ps].slice(0, 3).join(', ')}${ps.size > 3 ? ' ほか' : ''}〕`)].join('\n');
writeFileSync(path.join(root, 'audit/new-text.md'), out + '\n');
console.log(out);
