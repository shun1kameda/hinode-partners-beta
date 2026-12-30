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
console.log('images done');
