/**
 * Prepares every derived public asset:
 *  - trimmed logo lockups, favicons and app icons from raw-assets/logo/original.png
 *  - optimised WebP stills from the Three.js studio renders in raw-assets/generated/
 *
 * Usage: npm run assets
 */
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { prepareLogo, root } from './lib/logo.mjs';

const STILLS = [
  { raw: 'hero.png', out: 'images/hero-poster.webp', width: 1400, height: 1050, quality: 82 },
  { raw: 'printed.png', out: 'images/printed-boxes.webp', width: 1200, height: 1500, quality: 84 },
  { raw: 'closeup.png', out: 'images/laminated-closeup.webp', width: 1000, height: 1000, quality: 84 },
  { raw: 'plain.png', out: 'images/plain-cartons.webp', width: 1400, height: 1050, quality: 84 },
  { raw: 'sheets.png', out: 'images/sheets-flutes.webp', width: 1400, height: 1050, quality: 84 },
];

export async function prepareStills() {
  const outDir = resolve(root, 'public/images');
  await mkdir(outDir, { recursive: true });
  for (const s of STILLS) {
    const src = resolve(root, 'raw-assets/generated', s.raw);
    if (!existsSync(src)) {
      throw new Error(`Missing still ${src}. Run "npm run stills" first.`);
    }
    const out = resolve(root, 'public', s.out);
    const info = await sharp(src)
      .resize(s.width, s.height, { fit: 'cover', position: 'centre', kernel: 'lanczos3' })
      .webp({ quality: s.quality, effort: 5 })
      .toFile(out);
    console.log(`  ${s.out}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} kB`);
  }
}

export async function prepareAll() {
  await prepareLogo();
  console.log('logo + icons written');
  await prepareStills();
}

if (process.argv[1] && resolve(process.argv[1]).endsWith('prepare-assets.mjs')) {
  await prepareAll();
  console.log('assets ready');
}
