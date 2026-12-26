/**
 * Procedural still renderer.
 *
 * Renders the original "studio still" images used on the site (hero poster,
 * printed boxes, laminated close-up, plain cartons, corrugated sheets) from the
 * same Three.js box kit as the live hero. No stock or generated photos are
 * used; everything here is built in code.
 *
 * Usage: node scripts/render-stills.mjs
 */
import { build } from 'esbuild';
import { chromium } from '@playwright/test';
import { mkdir, writeFile, rm, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { prepareLogo } from './lib/logo.mjs';

const here = dirname(fileURLToPath(import.meta.url));
export const root = resolve(here, '..');

export async function bundleStills() {
  const outfile = resolve(root, '.stills-bundle', 'stills.js');
  await mkdir(dirname(outfile), { recursive: true });
  await build({
    entryPoints: [resolve(here, 'stills/stills.ts')],
    bundle: true,
    format: 'iife',
    outfile,
    target: 'es2022',
    logLevel: 'silent',
  });
  return outfile;
}

export async function launchBrowser() {
  const channel = process.env.PW_CHANNEL || 'msedge';
  try {
    return await chromium.launch({ channel, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  } catch {
    return chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  }
}

export async function renderScene(page, scene, width, height) {
  await page.setViewportSize({ width, height });
  const dataUrl = await page.evaluate(
    ([name, w, h]) => window.__renderStill(name, w, h),
    [scene, width, height],
  );
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // The print textures embed the trimmed logo, so make sure it exists first.
  const markPath = resolve(root, 'public/logo/logo-mark.png');
  if (!existsSync(markPath)) await prepareLogo();
  const logoDataUrl = `data:image/png;base64,${(await readFile(markPath)).toString('base64')}`;

  const outfile = await bundleStills();
  const allShots = [
    ['hero', 'hero', 1400, 1050, 'hero-poster'],
    ['printed', 'printed', 1200, 1500, 'printed-boxes'],
    ['closeup', 'closeup', 1000, 1000, 'laminated-closeup'],
    ['plain', 'plain', 1400, 1050, 'plain-cartons'],
    ['sheets', 'sheets', 1400, 1050, 'sheets-flutes'],
  ];
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const only = args.filter((a) => !a.startsWith('--'));
  const shots = allShots.filter(([name, , , , slug]) => {
    if (only.length && !only.includes(name) && !only.includes(slug)) return false;
    const target = resolve(root, 'raw-assets/generated', `${name}.png`);
    return force || only.length > 0 || !existsSync(target);
  });
  if (!shots.length) {
    console.log('all stills already rendered (pass --force to redo)');
    process.exit(0);
  }
  const browser = await launchBrowser();
  const page = await browser.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log('[browser]', msg.text());
  });
  page.on('pageerror', (err) => console.log('[pageerror]', err.message));
  await page.setContent('<!doctype html><html><body style="margin:0;background:#000"><canvas id="c"></canvas></body></html>');
  await page.evaluate((d) => { window.__logoDataUrl = d; }, logoDataUrl);
  await page.addScriptTag({ path: outfile });
  await mkdir(resolve(root, 'raw-assets/generated'), { recursive: true });
  for (const [name, scene, w, h] of shots) {
    const png = await renderScene(page, scene, w, h);
    await writeFile(resolve(root, 'raw-assets/generated', `${name}.png`), png);
    console.log(`rendered ${name} (${w}x${h})`);
  }
  await browser.close();
  await rm(resolve(root, '.stills-bundle'), { recursive: true, force: true });
}
