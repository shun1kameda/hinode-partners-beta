// レビュー用のスクリーンショット一式を撮る。 node tools/snap.mjs <出力フォルダ>
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const root = path.resolve(import.meta.dirname, '..'), out = process.argv[2];
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const shots = [['top-pc', 'index.html', 1440, 900, 1], ['top-sp', 'index.html', 390, 844, 2], ['services-pc', 'services/index.html', 1440, 900, 1], ['service-ma-pc', 'services/ma/index.html', 1440, 900, 1], ['members-pc', 'members/index.html', 1440, 900, 1], ['company-pc', 'company/index.html', 1440, 900, 1], ['contact-pc', 'contact/index.html', 1440, 900, 1], ['careers-pc', 'careers/index.html', 1440, 900, 1]];
for (const [name, p, w, h, dsf] of shots) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('file://' + path.join(root, 'dist', p), { waitUntil: 'load' });
  await page.evaluate(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))); await document.fonts.ready; });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, name + '-first.jpg'), type: 'jpeg', quality: 86 });
  await page.screenshot({ path: path.join(out, name + '-full.jpg'), type: 'jpeg', quality: 80, fullPage: true });
  await ctx.close();
}
await browser.close();
