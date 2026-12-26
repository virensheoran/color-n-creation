import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';

const OUT_DIR = join(process.cwd(), 'docs', 'screenshots');
mkdirSync(OUT_DIR, { recursive: true });

async function scrollTo(page: Page, selector: string, offset = 0) {
  await page.evaluate(
    ([sel, off]) => {
      const el = document.querySelector(sel as string);
      if (!el) throw new Error(`Missing element: ${sel}`);
      const y = el.getBoundingClientRect().top + window.scrollY + (off as number);
      window.scrollTo(0, Math.max(0, y));
    },
    [selector, offset] as const,
  );
}

/**
 * Full-page screenshots capture beyond the viewport, so lazy images below the
 * fold never start loading. Walk the page first, wait for every <img>, return
 * to the top.
 */
async function primeLazyImages(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = await page.evaluate(() => Math.round(window.innerHeight * 0.75));
  for (let y = 0; y < height; y += step) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(90);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect
    .poll(
      () =>
        page.evaluate(() =>
          Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0),
        ),
      { timeout: 15_000 },
    )
    .toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
}

async function capture(page: Page, name: string, settleMs = 2400, fullPage = false) {
  await page.waitForTimeout(settleMs);
  const buffer = await page.screenshot({
    path: join(OUT_DIR, name),
    animations: 'disabled',
    fullPage,
    timeout: 120_000,
  });
  expect(buffer.byteLength, `${name} looks empty`).toBeGreaterThan(15_000);
}

const sceneReady = (page: Page) =>
  expect(page.locator('[data-box-scene-root]')).toHaveAttribute('data-mode', /^(webgl|fallback)$/, {
    timeout: 25_000,
  });

/** Full-page PNGs are reference docs, so palette compression keeps them repo-friendly. */
async function captureFullPage(page: Page, name: string) {
  const buffer = await page.screenshot({ fullPage: true, animations: 'disabled', timeout: 120_000 });
  expect(buffer.byteLength, `${name} looks empty`).toBeGreaterThan(80_000);
  await sharp(buffer)
    .png({ palette: true, quality: 92, compressionLevel: 9, effort: 10 })
    .toFile(join(OUT_DIR, name));
}

/* ------------------------------------------------------------------ */
/* Desktop section views                                               */
/* ------------------------------------------------------------------ */

test.describe('desktop screenshots 1440×900', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('captures the hero and every section', async ({ page }) => {
    await page.goto('/');
    await sceneReady(page);
    await capture(page, 'desktop-hero.png', 3000);

    const views: Array<[string, string, number]> = [
      ['desktop-printed.png', '#products', 0],
      ['desktop-capabilities.png', '#capabilities', 0],
      ['desktop-flutes.png', '#flutes', 0],
      ['desktop-industries.png', '#industries', 0],
      ['desktop-process.png', '#process', 0],
      ['desktop-process-lower.png', '#process', 520],
      ['desktop-about.png', '#about', 0],
      ['desktop-about-lower.png', '#about', 470],
      ['desktop-contact.png', '#contact', 0],
      ['desktop-contact-lower.png', '#contact', 430],
    ];
    for (const [name, selector, offset] of views) {
      await scrollTo(page, selector, offset);
      await capture(page, name);
    }
  });
});

/* ------------------------------------------------------------------ */
/* Mobile views — 390 × 844, touch, 2× pixel density                   */
/* ------------------------------------------------------------------ */

test.describe('mobile screenshots 390×844', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });

  test('captures the mobile hero, menu and key sections', async ({ page }) => {
    await page.goto('/');
    await sceneReady(page);
    await capture(page, 'mobile-hero.png', 3000);

    await page.locator('.menu-toggle').click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    await capture(page, 'mobile-menu.png', 700);
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-menu')).toHaveCount(0);
    // Escape returns focus to the toggle; drop the ring so section shots stay clean.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

    const views: Array<[string, string, number]> = [
      ['mobile-products.png', '#products', 0],
      ['mobile-flutes.png', '#flutes', 0],
      ['mobile-flutes-lower.png', '#flutes', 620],
      ['mobile-process.png', '#process', 0],
      ['mobile-about.png', '#about', 0],
      ['mobile-contact.png', '#contact', 0],
      ['mobile-contact-lower.png', '#contact', 560],
    ];
    for (const [name, selector, offset] of views) {
      await scrollTo(page, selector, offset);
      await capture(page, name);
    }
  });

  /*
   * Full-page shots stay under Chromium's 16,384 px capture ceiling: the mobile
   * page is ~12,900 CSS px tall, so it is captured at 1× density. The section
   * shots above cover the page at 2× detail.
   */
  test.describe('mobile reduced motion', () => {
    test.use({ reducedMotion: 'reduce', deviceScaleFactor: 1 });

    test('captures the full mobile page', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('[data-box-scene-root]')).toHaveAttribute('data-mode', 'fallback');
      await primeLazyImages(page);
      await captureFullPage(page, 'mobile-full.png');
    });
  });
});

/* ------------------------------------------------------------------ */
/* Desktop reduced-motion full page                                    */
/* ------------------------------------------------------------------ */

test.describe('desktop reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  test('captures the full desktop page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-box-scene-root]')).toHaveAttribute('data-mode', 'fallback');
    await primeLazyImages(page);
    await captureFullPage(page, 'desktop-full.png');
  });
});
