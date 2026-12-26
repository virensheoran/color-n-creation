/**
 * Post-build step for the GitHub Pages deployment (`npm run build:pages`).
 *
 * Vite handles the subpath base for scripts, styles and bundled assets. This script handles
 * the two things it does not:
 *   1. rewrites the canonical / Open Graph / JSON-LD / sitemap / robots origins so the Pages
 *      copy is self-canonical instead of pointing at the not-yet-migrated custom domain;
 *   2. adds `.nojekyll` so GitHub Pages serves the `assets/` folder untouched.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = join(process.cwd(), process.argv[2] || 'dist');
const SITE_ORIGIN = 'https://colorncreation.com/';
const PAGES_ORIGIN = 'https://virensheoran.github.io/color-n-creation/';

for (const file of ['index.html', 'robots.txt', 'sitemap.xml']) {
  const target = join(DIST, file);
  if (!existsSync(target)) {
    throw new Error(`dist/${file} is missing — run the Vite build before prepare-pages.`);
  }
  const source = readFileSync(target, 'utf8');
  writeFileSync(target, source.replaceAll(SITE_ORIGIN, PAGES_ORIGIN));
}

writeFileSync(join(DIST, '.nojekyll'), '');

console.log(`dist/ prepared for GitHub Pages: ${PAGES_ORIGIN}`);
