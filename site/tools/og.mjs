// SNS共有用の画像（1200×630）を、トップの冒頭画面から生成する。 node build.mjs --explicit-index && node tools/og.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const root = path.resolve(import.meta.dirname, '..');
mkdirSync(path.join(root, 'assets/og'), { recursive: true });
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await (await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })).newPage();
await page.goto('file://' + path.join(root, 'dist/index.html'));
await page.addStyleTag({ content: '.hd-nav,.hd-cta,.hd-menu,.hero-lead,.hero-cta,.hero-scroll,.skip{display:none!important}.hero{height:630px!important;min-height:0!important}.hero-h{font-size:66px!important;top:30%!important}.hero-k{top:20%!important}.hero .dawn{--hy:80%;--sun:9rem}.hd{height:110px}' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(root, 'assets/og/default.jpg'), type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
console.log('og done');
