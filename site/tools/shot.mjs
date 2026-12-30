// usage: node shot.mjs out.jpg url width height [full=0|1] [wait=1500] [scrollY=0] [dsf=1] [reduce=0]
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const [out, url, w = '1440', h = '900', full = '0', wait = '1500', sy = '0', dsf = '1', reduce = '0'] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dsf, reducedMotion: reduce === '1' ? 'reduce' : 'no-preference' });
const page = await ctx.newPage();
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(+wait);
if (+sy > 0) { await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), +sy); await page.waitForTimeout(900); }
await page.screenshot({ path: out, fullPage: full === '1', type: out.endsWith('.png') ? 'png' : 'jpeg', ...(out.endsWith('.png') ? {} : { quality: 82 }) });
if (errs.length) console.log('CONSOLE ERRORS:', errs.slice(0, 5).join(' | '));
await browser.close();
