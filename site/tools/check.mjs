// 公開前の機械チェック。 node build.mjs --explicit-index && node tools/check.mjs
//  1) 原文ロック：旧サイトの本文（audit/lock/*.txt）が新サイトに一字一句残っているか
//  2) 禁止語・要注意語  3) リンク切れとアンカー  4) 横スクロール・コンソールエラー・画像切れ  5) コントラスト比
import { createRequire } from 'node:module';
import { readdirSync, statSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const pages = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = path.join(d, f); if (statSync(p).isDirectory()) { if (f !== 'assets') walk(p); } else if (f.endsWith('.html')) pages.push(p); } })(dist);
const rel = (p) => path.relative(dist, p);
const norm = (s) => s.normalize('NFKC').replace(/[\s\u3000]+/g, '');
const report = { lock: [], words: [], links: [], layout: [], contrast: [] };

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const WIDTHS = [375, 768, 1280, 1440, 1920];
const texts = {};
for (const w of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  for (const p of pages) {
    errs.length = 0;
    await page.goto('file://' + p, { waitUntil: 'load' });
    await page.evaluate(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))); await document.fonts.ready; });
    const r = await page.evaluate(() => {
      const out = { sw: document.documentElement.scrollWidth, iw: innerWidth, broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.currentSrc || i.src), text: (() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style').forEach((e) => e.remove()); c.querySelectorAll('br,p,li,h1,h2,h3,h4,dt,dd,div,section,summary,figcaption,a,button,label,option').forEach((e) => e.append('\n')); return c.textContent; })(), attrs: [...document.querySelectorAll('[placeholder],[aria-label],img[alt]')].map((e) => e.getAttribute('placeholder') || e.getAttribute('aria-label') || e.getAttribute('alt')).join('\n'), opts: [...document.querySelectorAll('option')].map((o) => o.textContent).join('\n'), low: [] };
      const rgba = (s) => { const m = s.match(/[\d.]+/g); if (!m) return null; const [r, g, b, a = 1] = m.map(Number); return { r, g, b, a }; };   // アルファは必ず数値で読む
      const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
      const TONE = { dark: { r: 12, g: 29, b: 66, a: 1 }, light: { r: 242, g: 241, b: 238, a: 1 } };
      const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); const c = rgba(cs.backgroundColor); if (c && c.a > 0 && c.a >= 0.9) return c; if (e.dataset && e.dataset.tone && e.tagName !== 'HEADER') return TONE[e.dataset.tone]; } return TONE.dark; };
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const seen = new Set();
      for (let n; (n = w.nextNode());) {
        const el = n.parentElement; if (!n.nodeValue.trim() || seen.has(el)) continue; seen.add(el);
        if (el.closest('[aria-hidden=true],.vh,.skip,script,style,[hidden],.drawer,.hd')) continue;
        const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
        const fg0 = rgba(cs.color); if (!fg0 || fg0.a === 0) continue;
        const bg = bgOf(el), fg = over(fg0, bg);
        const L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        const size = parseFloat(cs.fontSize), large = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700);
        if (ratio < (large ? 3 : 4.5)) out.low.push(`${ratio.toFixed(2)} ${Math.round(size)}px “${n.nodeValue.trim().slice(0, 18)}” ${cs.color} on rgb(${bg.r},${bg.g},${bg.b})`);
      }
      return out;
    });
    if (r.sw > r.iw + 1) report.layout.push(`横スクロール ${w}px ${rel(p)} (${r.sw} > ${r.iw})`);
    if (r.broken.length) report.layout.push(`画像切れ ${w}px ${rel(p)} ${r.broken.join(', ')}`);
    if (errs.length) report.layout.push(`コンソールエラー ${w}px ${rel(p)} ${errs.join(' | ')}`);
    for (const l of new Set(r.low)) report.contrast.push(`${w}px ${rel(p)} ${l}`);
    if (w === 1440) texts[rel(p)] = r.text + '\n' + r.attrs + '\n' + r.opts;
  }
  await ctx.close();
}
await browser.close();

// 1) 原文ロック
const all = norm(Object.values(texts).join('\n') + readFileSync(path.join(dist, 'assets/site.js'), 'utf8'));
const dropped = existsSync(path.join(root, 'audit/dropped.json')) ? JSON.parse(readFileSync(path.join(root, 'audit/dropped.json'), 'utf8')) : {};
const droppedN = new Set(Object.keys(dropped).map(norm));
let total = 0, kept = 0; const labels = new Set(), droppedHit = [];
for (const f of readdirSync(path.join(root, 'audit/lock'))) {
  for (const raw of readFileSync(path.join(root, 'audit/lock', f), 'utf8').split('\n')) {
    const line = raw.replace(/[↗→↘↓‹›←＋－]/g, '').trim();   // 矢印などの飾り記号は照合しない
    if (!line || /^[\/・|｜]$/.test(line)) continue;
    total++;
    if (all.includes(norm(line))) kept++;
    else if (/^[A-Z0-9 &\/.,'-]+$/.test(line)) labels.add(line);   // 英字の飾りラベル
    else if (droppedN.has(norm(line))) droppedHit.push(`${f}: ${line} … ${dropped[Object.keys(dropped).find((k) => norm(k) === norm(line))]}`);
    else report.lock.push(`${f}: ${line}`);
  }
}
// 2) 語句
const NG = ['No.1', 'ナンバーワン', '最高', '唯一', '日本一', '世界一', '業界初', '絶対', '必ず', '保証', '税務申告', '税務相談', '税務代理', '税理士', '料金', '報酬額', '格安', '最安', '実績多数', '満足度'];
const WATCH = ['税務'];
for (const [p, t] of Object.entries(texts)) {
  for (const wd of NG) if (t.includes(wd)) report.words.push(`禁止語「${wd}」 ${p}`);
  for (const wd of WATCH) for (const line of t.split('\n')) if (line.includes(wd)) report.words.push(`要確認「${wd}」 ${p}: ${line.trim().slice(0, 80)}`);
}
// 3) リンク
for (const p of pages) {
  const html = readFileSync(p, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    let u = m[1]; if (/^(https?:|mailto:|data:|#$)/.test(u)) continue;
    const [file0, hash] = u.split('#'); const file = file0.split('?')[0];
    const target = file ? (file.startsWith('/') ? path.join(dist, file) : path.resolve(path.dirname(p), file)) : p;
    const t2 = existsSync(target) && statSync(target).isDirectory() ? path.join(target, 'index.html') : target;
    if (!existsSync(t2)) { report.links.push(`リンク切れ ${rel(p)} → ${u}`); continue; }
    if (hash && t2.endsWith('.html') && !new RegExp(`id="${hash}"`).test(readFileSync(t2, 'utf8'))) report.links.push(`アンカーなし ${rel(p)} → ${u}`);
  }
}
const out = [`# 検証結果 ${new Date().toISOString().slice(0, 16)}Z`, `ページ数 ${pages.length} / 画面幅 ${WIDTHS.join(', ')}px`, `原文ロック: ${total}行中 ${kept}行が一致、英字の飾りラベル ${labels.size}種を省略、意図して外した行 ${droppedHit.length}、未収録 ${report.lock.length}`, '', '## 原文ロックで見つからない行（要対応）', ...report.lock, '', '## 意図して外した行', ...droppedHit, '', '## 省略した英字ラベル', [...labels].join(' / '), '', '## 語句', ...report.words, '', '## リンク', ...report.links, '', '## 表示', ...report.layout, '', '## コントラスト不足', ...report.contrast].join('\n');
writeFileSync(path.join(root, 'audit/check-report.md'), out + '\n');
console.log(out);
