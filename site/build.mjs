// 静的サイトのビルド。 node build.mjs [--out <dir>] [--explicit-index]
//   --out            出力先（既定 dist）。公開時はリポジトリ直下を指定する（npm run publish）。
//   --explicit-index リンクを .../index.html にする（file:// やプレビュー環境で開くとき用）。
import { mkdir, writeFile, cp, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';
import { SITE, services } from './content/site.mjs';
import * as T from './templates.mjs';

const root = import.meta.dirname;
const args = process.argv.slice(2);
const outArg = args.includes('--out') ? args[args.indexOf('--out') + 1] : 'dist';
const OUT = path.resolve(root, outArg);
// --artifact はプレビュー用（claude.ai のアーティファクト）。AVIFと?v=を外し、検索用メタを入れる。
const artifact = args.includes('--artifact');
const explicit = artifact || args.includes('--explicit-index');
const ver = Date.now().toString(36);

// ページごとの文脈。l()=サイト内リンク、a()=assets へのパス（相対）。404 だけは絶対パス。
const ctx = (pagePath, absolute = false) => {
  const depth = pagePath.split('/').filter(Boolean).length - (pagePath.endsWith('.html') ? 1 : 0);
  const up = absolute ? '/' : depth === 0 ? './' : '../'.repeat(depth);
  return {
    l: (to) => {
      const [p, rest = ''] = to.split(/(?=[#?])/);
      const base = up + p;
      return (explicit && (base.endsWith('/') || p === '') ? base + 'index.html' : base) + rest;
    },
    a: (name) => `${up}assets/${name}${!artifact && /\.(css|js)$/.test(name) ? `?v=${ver}` : ''}`,
    explicit,
  };
};

const pages = [
  ['', T.homePage],
  ['services/', T.servicesPage],
  ...services.map((s) => [`services/${s.slug}/`, (c) => T.serviceDetailPage(c, s)]),
  ['members/', T.membersPage],
  ['company/', T.companyPage],
  ['contact/', T.contactPage],
  ['careers/', T.careersPage],
  ['privacy/', (c) => T.pendingPage(c, 'privacy')],
  ['ma-guideline/', (c) => T.pendingPage(c, 'ma-guideline')],
];

const SEARCH = '<meta name="claude:search" content="コーポレートサイトのリニューアル案のプレビュー。夜明けをモチーフにした濃紺と金の配色で、トップ、サービス、メンバー、会社概要、採用、お問い合わせの各ページを行き来して確認できる。企業サイト、コーポレートサイト、ウェブサイトのデザイン確認用。">';
const post = (html) => (artifact ? html.replace('</title>', `</title>\n${SEARCH}`).replace(/<source type="image\/avif"[^>]*>/g, '') : html);
// 出力先を空にするのは site/ の中だけ。リポジトリ直下などを消さないための歯止め。
const inside = path.relative(root, OUT);
if (inside && !inside.startsWith('..') && !path.isAbsolute(inside)) await rm(OUT, { recursive: true, force: true });
await mkdir(path.join(OUT, 'assets'), { recursive: true });
for (const [p, render] of pages) {
  const dir = path.join(OUT, p);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'index.html'), post(render(ctx(p))));
}
await writeFile(path.join(OUT, '404.html'), post(T.notFoundPage(ctx('404.html', !explicit))));

await esbuild.build({ entryPoints: [path.join(root, 'src/styles/main.css')], bundle: true, minify: true, outfile: path.join(OUT, 'assets/site.css'), loader: { '.woff2': 'file' }, external: ['*.woff2'], logLevel: 'warning' });
await esbuild.build({ entryPoints: [path.join(root, 'src/js/main.js')], bundle: true, minify: true, format: 'esm', target: 'es2020', outfile: path.join(OUT, 'assets/site.js'), logLevel: 'warning' });

for (const d of ['img/out', 'fonts', 'og']) {
  const src = path.join(root, 'assets', d);
  if (existsSync(src)) await cp(src, path.join(OUT, 'assets', d === 'img/out' ? 'img' : d), { recursive: true, filter: (f) => !(artifact && f.endsWith('.avif')) });
}

const indexable = pages.map(([p]) => p).filter((p) => !['privacy/', 'ma-guideline/'].includes(p));
await writeFile(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((p) => `  <url><loc>${SITE.url}/${p}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
await writeFile(path.join(OUT, '.nojekyll'), '');
await writeFile(path.join(OUT, 'CNAME'), 'hinode.partners\n');
console.log(`built ${pages.length + 1} pages → ${path.relative(process.cwd(), OUT) || '.'}`);
