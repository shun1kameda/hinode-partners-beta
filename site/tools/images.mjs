// 加工元(src)から配信用画像(out)を生成する。 npm run images
import sharp from 'sharp';
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const SRC = path.join(root, 'assets/img/src'), OUT = path.join(root, 'assets/img/out');
await mkdir(OUT, { recursive: true });
for (const f of await readdir(SRC)) {
  const name = f.replace(/\.png$/, ''); const input = path.join(SRC, f);
  if (name.startsWith('member-')) {
    for (const w of [320, 640]) {
      await sharp(input).resize({ width: w }).avif({ quality: 58 }).toFile(path.join(OUT, `${name}-${w}.avif`));
      await sharp(input).resize({ width: w }).webp({ quality: 80 }).toFile(path.join(OUT, `${name}-${w}.webp`));
    }
  } else if (name.startsWith('logo-')) {
    await sharp(input).resize({ width: 440 }).webp({ quality: 90, alphaQuality: 95 }).toFile(path.join(OUT, `${name}.webp`));
  } else if (name === 'icon-512') {
    await sharp(input).resize(512).png().toFile(path.join(OUT, 'icon-512.png'));
    await sharp(input).resize(180).png().toFile(path.join(OUT, 'apple-touch-icon.png'));
    await sharp(input).resize(48).png().toFile(path.join(OUT, 'favicon-48.png'));
  }
}
// 背景写真（旧サイトと同じ会社案内由来の写真。色や構図は変えず、形式だけ変換する）
const MEDIA = path.resolve(root, '../assets/media');
const PHOTOS = { dawn: 'brochure-dawn-original.webp', city: 'services-cityscape-hd-20261015.webp', senryaku: 'senryaku-hd-20261015.webp', ma: 'ma-hd-20261015.webp', global: 'global-hd-20261015.webp', kanri: 'kanri-hd-20261015.webp', kaikei: 'kaikei-hd-20261015.webp', dx: 'dx-hd-20261015.webp' };
for (const [key, file] of Object.entries(PHOTOS)) {
  await sharp(path.join(MEDIA, file)).avif({ quality: 60 }).toFile(path.join(OUT, `photo-${key}.avif`));
  await sharp(path.join(MEDIA, file)).webp({ quality: 84 }).toFile(path.join(OUT, `photo-${key}.webp`));
}
console.log('images done');
