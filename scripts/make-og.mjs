/**
 * Renders scripts/og-template.html (1200×630) to public/og-image.jpg.
 * Usage: npm run og
 */
import { chromium } from '@playwright/test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { existsSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const template = resolve(here, 'og-template.html');
const out = resolve(root, 'public/og-image.jpg');

if (!existsSync(resolve(root, 'public/logo/logo-mark.png'))) {
  throw new Error('Missing public/logo/logo-mark.png — run `npm run assets` first.');
}
if (!existsSync(resolve(root, 'raw-assets/generated/hero.png'))) {
  throw new Error('Missing raw-assets/generated/hero.png — run `npm run stills` first.');
}

const channel = process.env.PW_CHANNEL || 'msedge';
let browser;
try {
  browser = await chromium.launch({ channel });
} catch {
  browser = await chromium.launch();
}

try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(template).href, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images).map((img) => (img.complete ? null : new Promise((r) => (img.onload = img.onerror = r)))),
    );
  });
  // Make sure the CSS background image is fully decoded before the shot.
  await page.waitForTimeout(350);
  await page.screenshot({ path: out, type: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log('wrote public/og-image.jpg (1200x630)');
} finally {
  await browser.close();
}
