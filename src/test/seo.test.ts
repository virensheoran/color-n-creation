import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COMPANY } from '../data/company';

const root = process.cwd();
const read = (relative: string) => readFileSync(join(root, relative), 'utf8');

const doc = new DOMParser().parseFromString(read('index.html'), 'text/html');
const meta = (attr: 'name' | 'property', key: string) =>
  doc.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content') ?? null;

const PINNED_TITLE =
  'Color N Creation Packaging | Printed & Laminated Corrugated Boxes in Delhi NCR';
const PINNED_DESCRIPTION =
  'Color N Creation Packaging Pvt. Ltd. makes printed, laminated and plain corrugated boxes and A, B, E flute sheets in Bahadurgarh for businesses across Delhi NCR. Call or WhatsApp +91 96501 58371.';

describe('index.html metadata', () => {
  it('sets the language, title, description and theme colour', () => {
    expect(doc.documentElement.getAttribute('lang')).toBe('en');
    expect(doc.title).toBe(PINNED_TITLE);
    expect(meta('name', 'description')).toBe(PINNED_DESCRIPTION);
    expect(meta('name', 'theme-color')).toBe('#0B1022');
  });

  it('declares the canonical URL and Open Graph / Twitter cards', () => {
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://colorncreation.com/',
    );
    expect(meta('property', 'og:type')).toBe('website');
    expect(meta('property', 'og:site_name')).toBe('Color N Creation Packaging');
    expect(meta('property', 'og:title')).toBe(PINNED_TITLE);
    expect(meta('property', 'og:description')).toBe(PINNED_DESCRIPTION);
    expect(meta('property', 'og:url')).toBe('https://colorncreation.com/');
    expect(meta('property', 'og:image')).toBe('https://colorncreation.com/og-image.jpg');
    expect(meta('property', 'og:image:width')).toBe('1200');
    expect(meta('property', 'og:image:height')).toBe('630');
    expect(meta('property', 'og:image:alt')).toMatch(/printed and laminated corrugated boxes/i);

    expect(meta('name', 'twitter:card')).toBe('summary_large_image');
    expect(meta('name', 'twitter:title')).toBe(PINNED_TITLE);
    expect(meta('name', 'twitter:description')).toBe(PINNED_DESCRIPTION);
    expect(meta('name', 'twitter:image')).toBe('https://colorncreation.com/og-image.jpg');
    expect(meta('name', 'twitter:image:alt')).toBe(meta('property', 'og:image:alt'));
  });

  it('links the favicons, Apple touch icon and web manifest', () => {
    const iconHrefs = [...doc.querySelectorAll('link[rel~="icon"]')].map((link) =>
      link.getAttribute('href'),
    );
    expect(iconHrefs).toContain('/favicon.ico');
    expect(iconHrefs).toContain('/favicon-32.png');
    expect(doc.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href')).toBe(
      '/apple-touch-icon.png',
    );
    expect(doc.querySelector('link[rel="manifest"]')?.getAttribute('href')).toBe(
      '/site.webmanifest',
    );
  });
});

describe('JSON-LD structured data', () => {
  const blocks = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
    (script) => script.textContent ?? '',
  );
  const data = JSON.parse(blocks[0] ?? '{}');

  it('describes the business as a LocalBusiness', () => {
    expect(blocks).toHaveLength(1);
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@type']).toBe('LocalBusiness');
    expect(data['@id']).toBe('https://colorncreation.com/#business');
    expect(data.name).toBe(COMPANY.legalName);
    expect(data.url).toBe('https://colorncreation.com/');
    expect(data.logo).toBe('https://colorncreation.com/logo/logo-full.png');
    expect(data.image).toBe('https://colorncreation.com/og-image.jpg');
    expect(data.foundingDate).toBe('2019');
    expect(data.telephone).toBe('+91-96501-58371');
    expect(data.email).toBe('Vinod@colorncreation.com');
    expect(data.areaServed).toBe('Delhi NCR');
  });

  it('carries the verified address', () => {
    expect(data.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: 'Plot No. 47, Sector-17, HSIIDC',
      addressLocality: 'Bahadurgarh',
      addressRegion: 'Haryana',
      postalCode: '124507',
      addressCountry: 'IN',
    });
  });

  it('lists the four partners as founders', () => {
    expect(data.founder).toEqual(
      COMPANY.partners.map((name) => ({ '@type': 'Person', name })),
    );
  });

  it('lists the core products and makes no unverifiable claims', () => {
    expect(data.knowsAbout).toEqual([
      'Corrugated boxes',
      'Printed packaging',
      'Laminated packaging',
      'Corrugated sheets',
    ]);
    const offerNames = data.hasOfferCatalog.itemListElement.map(
      (offer: { itemOffered: { name: string } }) => offer.itemOffered.name,
    );
    expect(offerNames).toEqual([
      'Printed & laminated custom boxes',
      'Plain corrugated boxes',
      'Corrugated sheets',
    ]);
    expect(JSON.stringify(data)).not.toMatch(/aggregateRating|review|price|GSTIN/i);
  });
});

describe('static crawler files', () => {
  it('robots.txt allows crawling and points to the sitemap', () => {
    const robots = read('public/robots.txt');
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots).toMatch(/^Allow: \/$/m);
    expect(robots).toMatch(/^Sitemap: https:\/\/colorncreation\.com\/sitemap\.xml$/m);
  });

  it('sitemap.xml lists the single homepage', () => {
    const sitemap = read('public/sitemap.xml');
    expect(sitemap.match(/<loc>/g)).toHaveLength(1);
    expect(sitemap).toContain('<loc>https://colorncreation.com/</loc>');
    expect(sitemap).toContain('<lastmod>2026-12-26</lastmod>');
  });

  it('site.webmanifest declares the name, colours and 192/512 icons', () => {
    const manifest = JSON.parse(read('public/site.webmanifest'));
    expect(manifest.name).toBe(COMPANY.legalName);
    expect(manifest.short_name).toBe('Color N Creation');
    expect(manifest.theme_color).toBe('#0B1022');
    expect(manifest.background_color).toBe('#0B1022');
    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');
    // Relative icon paths keep the manifest working under both the root domain and a subpath.
    expect(manifest.icons).toEqual([
      expect.objectContaining({ src: 'favicon-192.png', sizes: '192x192', type: 'image/png' }),
      expect.objectContaining({ src: 'favicon-512.png', sizes: '512x512', type: 'image/png' }),
    ]);
  });
});

describe('source hygiene', () => {
  it('contains no placeholder copy and no retired WhatsApp number', () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) walk(full);
        // Test files are excluded: they contain these patterns only as guards.
        else if (/\.(ts|tsx)$/.test(entry) && !/\.test\.tsx?$/.test(entry)) files.push(full);
      }
    };
    walk(join(root, 'src'));

    expect(files.length).toBeGreaterThan(20);
    const offenders = files.filter((file) =>
      /lorem ipsum|\bTODO\b|\bFIXME\b|wa\.me\/9184471/i.test(readFileSync(file, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});
