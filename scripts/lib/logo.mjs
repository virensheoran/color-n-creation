import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
export const root = resolve(here, '../..');

const CREAM = { r: 244, g: 237, b: 223, alpha: 1 };

function pngToIco(png, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0);
  entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, png]);
}

async function creamTile(logoTrimmed, logoMeta, size, radius, logoWidth) {
  const svg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#F4EDDF"/></svg>`,
  );
  const logo = await sharp(logoTrimmed).resize({ width: logoWidth, kernel: 'lanczos3' }).png().toBuffer();
  const h = Math.round((logoMeta.height * logoWidth) / logoMeta.width);
  return sharp(svg)
    .composite([{ input: logo, left: Math.round((size - logoWidth) / 2), top: Math.round((size - h) / 2) }])
    .png()
    .toBuffer();
}

/** Derives the transparent logo lockups, app icons and favicons from raw-assets/logo/original.png. */
export async function prepareLogo() {
  const src = resolve(root, 'raw-assets/logo/original.png');
  const outLogo = resolve(root, 'public/logo');
  const pub = resolve(root, 'public');
  await mkdir(outLogo, { recursive: true });

  const trimmed = await sharp(src).trim({ threshold: 10 }).png().toBuffer();
  const meta = await sharp(trimmed).metadata();

  await sharp(trimmed)
    .resize({ height: 320, kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toFile(resolve(outLogo, 'logo-full.png'));

  const markW = 440;
  const markH = Math.round((meta.height * markW) / meta.width);
  const markLogo = await sharp(trimmed).resize({ width: markW, kernel: 'lanczos3' }).png().toBuffer();
  await sharp({
    create: { width: 512, height: 512, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: markLogo, left: Math.round((512 - markW) / 2), top: Math.round((512 - markH) / 2) }])
    .png({ compressionLevel: 9 })
    .toFile(resolve(outLogo, 'logo-mark.png'));

  const tile512 = await creamTile(trimmed, meta, 512, 112, 392);
  await sharp(tile512).toFile(resolve(pub, 'favicon-512.png'));
  await sharp(tile512).resize(192, 192, { kernel: 'lanczos3' }).png().toFile(resolve(pub, 'favicon-192.png'));
  const png32 = await sharp(tile512).resize(32, 32, { kernel: 'lanczos3' }).png().toBuffer();
  await writeFile(resolve(pub, 'favicon-32.png'), png32);
  await writeFile(resolve(pub, 'favicon.ico'), pngToIco(png32, 32));

  const apple = await creamTile(trimmed, meta, 180, 0, 136);
  await sharp(apple).png().toFile(resolve(pub, 'apple-touch-icon.png'));

  return { logoTrimmed: trimmed, logoMeta: meta };
}
