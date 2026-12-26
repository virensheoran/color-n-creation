/**
 * Publishes `dist/` (already built with `vite build --base=/color-n-creation/` and prepared by
 * `prepare-pages.mjs`) to the `gh-pages` branch, which GitHub Pages serves at
 * https://virensheoran.github.io/color-n-creation/.
 *
 * Uses a throwaway git repository in the OS temp folder so the working tree, branches and
 * commits of the source repository are never touched.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const DIST = join(process.cwd(), process.argv[2] || 'dist');
const REPO = process.env.PAGES_REPO || 'https://github.com/virensheoran/color-n-creation.git';
const work = mkdtempSync(join(tmpdir(), 'cnc-pages-'));

const readConfig = (key, fallback) => {
  try {
    return execFileSync('git', ['config', key], { encoding: 'utf8' }).trim() || fallback;
  } catch {
    return fallback;
  }
};
const git = (...args) =>
  execFileSync('git', ['-C', work, '-c', 'core.autocrlf=false', ...args], { stdio: 'inherit' });

try {
  cpSync(DIST, work, { recursive: true });
  writeFileSync(join(work, '.nojekyll'), '');

  git('init', '-b', 'gh-pages');
  git('config', 'user.name', readConfig('user.name', 'OpenCode Agent'));
  git('config', 'user.email', readConfig('user.email', 'agent@opencode.local'));
  git('add', '-A');
  git('commit', '-m', 'deploy: publish production build to GitHub Pages');
  git('remote', 'add', 'origin', REPO);
  git('push', '--force', 'origin', 'gh-pages');
  console.log(`Published dist/ to gh-pages on ${REPO}`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
