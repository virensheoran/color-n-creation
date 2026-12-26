import { expect, test, type Page } from '@playwright/test';
import { COMPANY, WHATSAPP_MESSAGES } from '../src/data/company';

const PRIMARY_TEL = COMPANY.primaryPhone.tel;
const ALT_TEL = COMPANY.secondaryPhone.tel;
const WA_PREFIX = `https://wa.me/${COMPANY.primaryPhone.wa}?text=`;
const waUrl = (context: keyof typeof WHATSAPP_MESSAGES) =>
  `${WA_PREFIX}${encodeURIComponent(WHATSAPP_MESSAGES[context])}`;

type PageLog = { consoleErrors: string[]; pageErrors: string[] };

function watchPage(page: Page): PageLog {
  const log: PageLog = { consoleErrors: [], pageErrors: [] };
  page.on('console', (message) => {
    if (message.type() === 'error') log.consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => log.pageErrors.push(error.message));
  return log;
}

/** Records gtag() calls on window.__ga and stops CTA anchors from navigating away. */
async function instrumentAnalytics(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __ga?: unknown[][]; gtag?: (...args: unknown[]) => void };
    w.__ga = [];
    w.gtag = (...args: unknown[]) => {
      w.__ga!.push(args);
    };
    document.addEventListener(
      'click',
      (event) => {
        const target = event.target instanceof Element ? event.target.closest('a') : null;
        const href = target?.getAttribute('href') ?? '';
        if (href.startsWith('tel:') || href.startsWith('mailto:') || href.includes('wa.me')) {
          event.preventDefault();
        }
      },
      true,
    );
  });
}

const gaLog = (page: Page) =>
  page.evaluate(() => (window as unknown as { __ga?: unknown[][] }).__ga ?? []);

const waitForScene = (page: Page) =>
  expect(page.locator('[data-box-scene-root]')).toHaveAttribute('data-mode', /^(webgl|fallback)$/, {
    timeout: 25_000,
  });

const sectionTop = (page: Page, selector: string) =>
  page.evaluate((sel) => document.querySelector(sel)!.getBoundingClientRect().top, selector);

const viewportMetrics = (page: Page) =>
  page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));

/* ------------------------------------------------------------------ */
/* Desktop — 1440 × 900                                                */
/* ------------------------------------------------------------------ */

test.describe('desktop 1440×900', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('loads cleanly; the hero renders, links obey the contact rules and nothing overflows', async ({
    page,
  }) => {
    const log = watchPage(page);
    await page.goto('/');
    await waitForScene(page);

    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Built to protect. Printed to be remembered.',
    );

    // Live WebGL canvas when the GPU is available, otherwise the poster fallback.
    const mode = await page.locator('[data-box-scene-root]').getAttribute('data-mode');
    if (mode === 'webgl') {
      await expect(page.locator('canvas[data-box-scene="webgl"]')).toBeVisible();
    } else {
      await expect(page.locator('.box-scene-fallback img')).toBeVisible();
    }

    const headerActions = page.locator('.site-header .header-actions');
    await expect(headerActions.locator('a[data-cta="call"]')).toHaveAttribute('href', PRIMARY_TEL);
    await expect(headerActions.locator('a[data-cta="whatsapp"]')).toHaveAttribute(
      'href',
      waUrl('general'),
    );

    const heroCtas = page.locator('#top .hero-ctas');
    await expect(heroCtas.locator('a[data-cta="whatsapp"]')).toHaveAttribute(
      'href',
      waUrl('printed'),
    );
    await expect(heroCtas.locator('a[data-cta="call"]')).toHaveAttribute('href', PRIMARY_TEL);

    const audit = async () => {
      const links = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]')).map((a) => ({
          href: a.getAttribute('href') ?? '',
          target: a.getAttribute('target'),
          rel: a.getAttribute('rel') ?? '',
          variant: a.getAttribute('data-variant'),
          label: (a.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 48),
        })),
      );

      // Every Call link is the primary number; only Contact + Footer carry the alternate number.
      const tels = links.filter((l) => l.href.startsWith('tel:'));
      expect(tels.length).toBeGreaterThanOrEqual(6);
      for (const link of tels) {
        expect([PRIMARY_TEL, ALT_TEL], link.label).toContain(link.href);
        if (link.variant === 'alternate') expect(link.href, link.label).toBe(ALT_TEL);
        else expect(link.href, link.label).toBe(PRIMARY_TEL);
      }
      const alternates = tels.filter((l) => l.variant === 'alternate');
      expect(alternates.length).toBe(2);

      // Every WhatsApp link points at the primary number in a new tab, safely.
      const whatsapps = links.filter((l) => l.href.includes('wa.me'));
      expect(whatsapps.length).toBeGreaterThanOrEqual(7);
      for (const link of whatsapps) {
        expect(link.href.startsWith(WA_PREFIX), link.label).toBe(true);
        expect(link.target, link.label).toBe('_blank');
        expect(link.rel, link.label).toContain('noopener');
      }

      // Every mailto link uses one of the two published mailboxes.
      const mails = links.filter((l) => l.href.startsWith('mailto:'));
      expect(mails.length).toBeGreaterThanOrEqual(2);
      const allowedMail = COMPANY.emails.map((email) => `mailto:${email.address}`);
      for (const link of mails) expect(allowedMail, link.label).toContain(link.href);
    };

    await audit();
    expect(await viewportMetrics(page)).toMatchObject({ innerWidth: 1440 });
    let metrics = await viewportMetrics(page);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);

    // Same checks once the whole page has been scrolled through (sticky CTAs in view).
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(900);
    await audit();
    metrics = await viewportMetrics(page);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);

    expect(log.pageErrors).toEqual([]);
    expect(log.consoleErrors).toEqual([]);
  });

  test('sends GA4 events for the header WhatsApp and hero Call CTAs', async ({ page }) => {
    await instrumentAnalytics(page);
    await page.goto('/');

    await page.locator('.site-header .header-actions a[data-cta="whatsapp"]').click();
    await expect
      .poll(async () => JSON.stringify(await gaLog(page)))
      .toContain(JSON.stringify(['event', 'whatsapp_click', { placement: 'header', context: 'general' }]));

    await page.locator('#top .hero-ctas a[data-cta="call"]').click();
    await expect
      .poll(async () => JSON.stringify(await gaLog(page)))
      .toContain(JSON.stringify(['event', 'call_click', { placement: 'hero' }]));
  });

  test('navigates to Flutes from the header and Contact from the footer, landing below the header', async ({
    page,
  }) => {
    const log = watchPage(page);
    await page.goto('/');

    await page.locator('.primary-nav a.nav-link', { hasText: 'Flutes' }).click();
    await expect
      .poll(
        async () => {
          const top = await sectionTop(page, '#flutes');
          return top >= 69 && top < 140;
        },
        { timeout: 10_000 },
      )
      .toBe(true);

    const flutes = await page.evaluate(() => ({
      top: document.querySelector('#flutes')!.getBoundingClientRect().top,
      headerBottom: document.querySelector('.site-header')!.getBoundingClientRect().bottom,
      visible: document.querySelector('#flutes')!.getBoundingClientRect().top < window.innerHeight,
    }));
    expect(flutes.top).toBeGreaterThanOrEqual(flutes.headerBottom - 2);
    expect(flutes.top).toBeLessThan(140);
    expect(flutes.visible).toBe(true);

    await page.locator('footer.site-footer a.footer-link', { hasText: 'Contact' }).click();
    await expect
      .poll(
        async () => {
          const top = await sectionTop(page, '#contact');
          return top >= 69 && top < 140;
        },
        { timeout: 10_000 },
      )
      .toBe(true);

    const contact = await page.evaluate(() => ({
      top: document.querySelector('#contact')!.getBoundingClientRect().top,
      headerBottom: document.querySelector('.site-header')!.getBoundingClientRect().bottom,
    }));
    expect(contact.top).toBeGreaterThanOrEqual(contact.headerBottom - 2);
    expect(contact.top).toBeLessThan(220);

    expect(log.pageErrors).toEqual([]);
    expect(log.consoleErrors).toEqual([]);
  });

  test('flute guide: B by default, click E, ArrowLeft to B, and rapid A/E/B ends on B', async ({
    page,
  }) => {
    await page.goto('/');
    const tab = (id: 'A' | 'B' | 'E') => page.locator(`#flute-tab-${id}`);
    const diagram = page.locator('.flute-diagram');

    await expect(tab('B')).toHaveAttribute('aria-selected', 'true');
    await expect(tab('A')).toHaveAttribute('aria-selected', 'false');
    await expect(tab('E')).toHaveAttribute('aria-selected', 'false');
    await expect(page.locator('[role="tabpanel"]')).toHaveCount(1);
    await expect(page.locator('#flute-panel-B')).toBeVisible();
    await expect(diagram).toHaveAttribute('data-flute', 'B');

    await tab('E').click();
    await expect(tab('E')).toHaveAttribute('aria-selected', 'true');
    await expect(tab('B')).toHaveAttribute('aria-selected', 'false');
    await expect(page.locator('[role="tabpanel"]')).toHaveCount(1);
    await expect(page.locator('#flute-panel-E')).toBeVisible();
    await expect(diagram).toHaveAttribute('data-flute', 'E');
    await expect(diagram).toHaveAttribute('aria-label', 'E flute cross-section diagram');

    // Focus is on the E tab after clicking it; ArrowLeft moves selection and focus to B.
    await page.keyboard.press('ArrowLeft');
    await expect(tab('B')).toHaveAttribute('aria-selected', 'true');
    await expect(tab('B')).toBeFocused();
    await expect(tab('E')).toHaveAttribute('aria-selected', 'false');
    await expect(page.locator('#flute-panel-B')).toBeVisible();
    await expect(diagram).toHaveAttribute('data-flute', 'B');

    await tab('A').click();
    await tab('E').click();
    await tab('B').click();
    await expect(tab('B')).toHaveAttribute('aria-selected', 'true');
    await expect(tab('A')).toHaveAttribute('aria-selected', 'false');
    await expect(tab('E')).toHaveAttribute('aria-selected', 'false');
    await expect(page.locator('[role="tabpanel"]')).toHaveCount(1);
    await expect(page.locator('#flute-panel-B')).toBeVisible();
    await expect(diagram).toHaveAttribute('data-flute', 'B');
  });
});

/* ------------------------------------------------------------------ */
/* Mobile — 390 × 844, touch                                           */
/* ------------------------------------------------------------------ */

test.describe('mobile 390×844', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });

  test('menu dialog traps focus, closes on Escape and navigates to Contact', async ({ page }) => {
    const log = watchPage(page);
    await page.goto('/');
    await waitForScene(page);

    let metrics = await viewportMetrics(page);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);

    const toggle = page.locator('.menu-toggle');
    const dialog = page.locator('#mobile-menu');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.primary-nav')).toBeHidden();

    const focusIsInsideDialog = () =>
      page.evaluate(() => {
        const d = document.getElementById('mobile-menu');
        return !!d && !!document.activeElement && d.contains(document.activeElement);
      });

    // Open: dialog visible, focus moved inside, trigger marked expanded.
    await toggle.click();
    await expect(dialog).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect.poll(focusIsInsideDialog).toBe(true);

    // Tab and Shift+Tab keep focus inside the dialog.
    for (let i = 0; i < 14; i += 1) {
      await page.keyboard.press(i % 3 === 2 ? 'Shift+Tab' : 'Tab');
      expect(await focusIsInsideDialog(), `focus escaped after key press ${i + 1}`).toBe(true);
    }

    // Escape closes and returns focus to the trigger.
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();

    // Reopen, tap Contact: menu closes and the page scrolls to #contact.
    await toggle.click();
    await expect(dialog).toBeVisible();
    await dialog.locator('a.mobile-nav-link', { hasText: 'Contact' }).click();
    await expect(dialog).toHaveCount(0);
    await expect
      .poll(async () => {
        const top = await sectionTop(page, '#contact');
        return top >= -1 && top < 160;
      }, { timeout: 10_000 })
      .toBe(true);

    metrics = await viewportMetrics(page);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
    expect(log.pageErrors).toEqual([]);
    expect(log.consoleErrors).toEqual([]);
  });

  test('sticky action bar appears after the hero, tracks taps and never covers the last footer control', async ({
    page,
  }) => {
    await instrumentAnalytics(page);
    const log = watchPage(page);
    await page.goto('/');

    const bar = page.locator('[data-testid="mobile-action-bar"]');
    await expect(bar).toHaveAttribute('data-visible', 'false');
    await expect(bar).toHaveAttribute('aria-hidden', 'true');

    await page.evaluate(() => {
      const el = document.querySelector('#products')!;
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + 10);
    });
    await expect(bar).toHaveAttribute('data-visible', 'true', { timeout: 6_000 });
    await expect(bar).not.toHaveAttribute('aria-hidden', 'true');

    const call = bar.locator('a[data-cta="call"]');
    const whatsapp = bar.locator('a[data-cta="whatsapp"]');
    await expect(call).toHaveAttribute('href', PRIMARY_TEL);
    await expect(whatsapp).toHaveAttribute('href', waUrl('general'));
    await expect(call).toBeVisible();
    await expect(whatsapp).toBeVisible();

    await call.click();
    await expect
      .poll(async () => JSON.stringify(await gaLog(page)))
      .toContain(JSON.stringify(['event', 'call_click', { placement: 'mobile_bar' }]));

    await whatsapp.click();
    await expect
      .poll(async () => JSON.stringify(await gaLog(page)))
      .toContain(
        JSON.stringify(['event', 'whatsapp_click', { placement: 'mobile_bar', context: 'general' }]),
      );

    // At the very bottom the bar must sit below the last footer control.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(700);
    await expect(bar).toHaveAttribute('data-visible', 'true');

    const boxes = await page.evaluate(() => {
      const footer = document.querySelector('footer.site-footer')!;
      const lastControl = footer.querySelector('.back-to-top')!.getBoundingClientRect();
      const barBox = document.querySelector('[data-testid="mobile-action-bar"]')!.getBoundingClientRect();
      return {
        lastControlBottom: lastControl.bottom,
        barTop: barBox.top,
        viewportHeight: window.innerHeight,
        docBottom: document.documentElement.getBoundingClientRect().bottom,
      };
    });
    expect(boxes.barTop).toBeLessThanOrEqual(boxes.viewportHeight);
    expect(boxes.lastControlBottom).toBeLessThanOrEqual(boxes.barTop + 0.5);
    expect(boxes.docBottom).toBeLessThanOrEqual(boxes.viewportHeight + 2);

    const metrics = await viewportMetrics(page);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
    expect(log.pageErrors).toEqual([]);
    expect(log.consoleErrors).toEqual([]);
  });
});

/* ------------------------------------------------------------------ */
/* Small phone — 320 × 700                                            */
/* ------------------------------------------------------------------ */

test.describe('small phone 320×700', () => {
  test.use({ viewport: { width: 320, height: 700 }, hasTouch: true, isMobile: true });

  test('has no horizontal overflow and the hero CTAs wrap inside the viewport', async ({ page }) => {
    const log = watchPage(page);
    await page.goto('/');
    await waitForScene(page);

    let metrics = await viewportMetrics(page);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);

    const layout = await page.evaluate(() => {
      const rect = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      };
      const ctas = Array.from(document.querySelectorAll<HTMLAnchorElement>('#top .hero-ctas a')).map((a) => ({
        ...rect(a),
        scrollWidth: a.scrollWidth,
        clientWidth: a.clientWidth,
        text: (a.textContent ?? '').replace(/\s+/g, ' ').trim(),
      }));
      const heroTitle = rect(document.querySelector('#hero-title')!);
      const heroLead = rect(document.querySelector('.hero-lead')!);
      return { ctas, heroTitle, heroLead, width: window.innerWidth, toggle: rect(document.querySelector('.menu-toggle')!) };
    });

    expect(layout.ctas).toHaveLength(2);
    for (const cta of layout.ctas) {
      expect(cta.left, cta.text).toBeGreaterThanOrEqual(-0.5);
      expect(cta.right, cta.text).toBeLessThanOrEqual(layout.width + 0.5);
      expect(cta.width, cta.text).toBeGreaterThan(120);
      expect(cta.height, cta.text).toBeGreaterThanOrEqual(44);
      expect(cta.scrollWidth, cta.text).toBeLessThanOrEqual(cta.clientWidth + 1);
    }
    const [first, second] = layout.ctas;
    const overlapsX = first.left < second.right - 0.5 && second.left < first.right - 0.5;
    const overlapsY = first.top < second.bottom - 0.5 && second.top < first.bottom - 0.5;
    expect(overlapsX && overlapsY, 'hero CTAs overlap each other').toBe(false);

    expect(layout.heroTitle.left).toBeGreaterThanOrEqual(-0.5);
    expect(layout.heroTitle.right).toBeLessThanOrEqual(layout.width + 0.5);
    expect(layout.heroLead.right).toBeLessThanOrEqual(layout.width + 0.5);
    expect(layout.toggle.right).toBeLessThanOrEqual(layout.width + 0.5);

    // Scroll through the whole page: the sticky bar and every section stay within 320px.
    await page.evaluate(() => {
      const el = document.querySelector('#products')!;
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + 10);
    });
    await expect(page.locator('[data-testid="mobile-action-bar"]')).toHaveAttribute(
      'data-visible',
      'true',
      { timeout: 6_000 },
    );
    const bar = await page.evaluate(() => {
      const box = document.querySelector('[data-testid="mobile-action-bar"]')!.getBoundingClientRect();
      const anchors = Array.from(
        document.querySelectorAll<HTMLAnchorElement>('[data-testid="mobile-action-bar"] a'),
      ).map((a) => {
        const r = a.getBoundingClientRect();
        return { left: r.left, right: r.right, scrollWidth: a.scrollWidth, clientWidth: a.clientWidth };
      });
      return { left: box.left, right: box.right, anchors };
    });
    expect(bar.left).toBeGreaterThanOrEqual(-0.5);
    expect(bar.right).toBeLessThanOrEqual(320.5);
    for (const anchor of bar.anchors) {
      expect(anchor.left).toBeGreaterThanOrEqual(-0.5);
      expect(anchor.right).toBeLessThanOrEqual(320.5);
      expect(anchor.scrollWidth).toBeLessThanOrEqual(anchor.clientWidth + 1);
    }

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(600);
    metrics = await viewportMetrics(page);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);

    expect(log.pageErrors).toEqual([]);
    expect(log.consoleErrors).toEqual([]);
  });
});

/* ------------------------------------------------------------------ */
/* Reduced motion                                                      */
/* ------------------------------------------------------------------ */

test.describe('reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  test('serves the static experience: poster hero, everything readable, no ticker motion', async ({
    page,
  }) => {
    const log = watchPage(page);
    await page.goto('/');
    await expect(page.locator('[data-box-scene-root]')).toHaveAttribute('data-mode', 'fallback');
    await expect(page.locator('.box-scene-fallback img')).toBeVisible();
    await expect(page.locator('canvas[data-box-scene]')).toHaveCount(0);

    const audit = await page.evaluate(() => {
      const isVisible = (el: Element) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return Number(cs.opacity) > 0.99 && r.width > 0 && r.height > 0;
      };
      const headings = Array.from(document.querySelectorAll('main h2')).map((el) => ({
        name: (el as HTMLElement).getAttribute('aria-label') ?? (el.textContent ?? '').trim().slice(0, 32),
        visible: isVisible(el),
      }));
      const leads = Array.from(
        document.querySelectorAll(
          '.hero-lead, .printed-lead, .cap-lead, .flute-lead, .ind-lead, .process-lead, .about-lead, .contact-body',
        ),
      ).map((el) => ({ cls: el.className, visible: isVisible(el) }));
      const ticker = document.querySelector('.ticker-rail')!;
      const wave = document.querySelector<SVGPathElement>('.flute-diagram .flute-wave');
      const waveBox = wave?.getBoundingClientRect();
      const proof = document.querySelector('.about-proof')!.getBoundingClientRect();
      return {
        headings,
        leads,
        tickerAnimationName: getComputedStyle(ticker).animationName,
        wavePoints: wave?.getAttribute('d')?.length ?? 0,
        waveWidth: waveBox?.width ?? 0,
        waveHeight: waveBox?.height ?? 0,
        diagramFlute: document.querySelector('.flute-diagram')?.getAttribute('data-flute'),
        proofWidth: proof.width,
        proofHeight: proof.height,
      };
    });

    expect(audit.headings.length).toBeGreaterThanOrEqual(7);
    for (const heading of audit.headings) expect(heading.visible, heading.name).toBe(true);
    expect(audit.leads).toHaveLength(8);
    for (const lead of audit.leads) expect(lead.visible, lead.cls).toBe(true);

    expect(audit.tickerAnimationName).toBe('none');
    expect(audit.diagramFlute).toBe('B');
    expect(audit.wavePoints).toBeGreaterThan(80);
    expect(audit.waveWidth).toBeGreaterThan(120);
    expect(audit.waveHeight).toBeGreaterThan(20);
    expect(audit.proofWidth).toBeGreaterThan(200);
    expect(audit.proofHeight).toBeGreaterThan(200);

    expect(log.pageErrors).toEqual([]);
    expect(log.consoleErrors).toEqual([]);
  });
});
