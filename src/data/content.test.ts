import { describe, expect, it } from 'vitest';
import * as company from './company';
import * as content from './content';

const joined = (parts: { text: string }[]) => parts.map((p) => p.text).join('');

describe('site content structure', () => {
  it('defines navigation and trust chips', () => {
    expect(content.NAV_LINKS.map((l) => l.label)).toEqual([
      'Products',
      'Flutes',
      'Industries',
      'About',
      'Contact',
    ]);
    expect(content.NAV_LINKS.map((l) => l.href)).toEqual([
      '#products',
      '#flutes',
      '#industries',
      '#about',
      '#contact',
    ]);
    expect(content.TRUST_POINTS).toEqual([
      'Since 2019',
      'GST Registered',
      'Pvt. Ltd.',
      'A · B · E Flute',
      'Delhi NCR',
    ]);
    expect(content.TICKER_ITEMS).toHaveLength(8);
    expect(content.TICKER_ITEMS).toContain('Laminated boxes');
    expect(content.TICKER_ITEMS).toContain('Delhi NCR');
  });

  it('defines the four headline lines as split parts', () => {
    expect(joined(content.HERO.headlineParts)).toBe(
      'Built to protect. Printed to be remembered.',
    );
    expect(joined(content.PRINTED.headlineParts)).toBe(
      'The first thing they open is your brand.',
    );
    expect(joined(content.CONTACT.headlineParts)).toBe(
      "Your brand on the box? Let's talk.",
    );
    expect(joined(content.ABOUT.headlineParts)).toBe(
      'A partner for your packaging, not just a supplier.',
    );
  });

  it('defines three printed-box features and four job-ticket rows', () => {
    expect(content.PRINTED.features).toHaveLength(3);
    expect(content.PRINTED.ticket.map((row) => row.label)).toEqual([
      'Box style',
      'Flute',
      'Shape & size',
      'Finish',
    ]);
  });

  it('defines plain boxes and sheets capabilities', () => {
    expect(content.CAPABILITIES.plain.points).toHaveLength(3);
    expect(content.CAPABILITIES.sheets.points).toHaveLength(3);
    expect(content.CAPABILITIES.plain.cta).toBe('Ask about plain boxes');
    expect(content.CAPABILITIES.sheets.cta).toBe('Ask about sheets');
  });

  it('defines the flute guide in A, B, E order with B as default', () => {
    expect(content.FLUTES.map((f) => f.id)).toEqual(['A', 'B', 'E']);
    expect(content.FLUTES.find((f) => f.isDefault)?.id).toBe('B');
    expect(content.FLUTE_GUIDE.disclaimer).toMatch(/Thicknesses are typical industry values/);
  });

  it('defines four industries, four process steps and five values', () => {
    expect(content.INDUSTRIES.items.map((i) => i.name)).toEqual([
      'Automobiles',
      'Electronics',
      'Food & Beverage',
      'Consumables',
    ]);
    expect(content.PROCESS.steps).toHaveLength(4);
    expect(content.PROCESS.steps.map((s) => s.verb)).toEqual([
      'Tell us',
      'Quote',
      'Make',
      'Deliver',
    ]);
    expect(content.ABOUT.values).toEqual([
      'Honesty',
      'Transparency',
      'Commitment to customers',
      'Respect for each other',
      'Ethical business',
    ]);
    expect(content.ABOUT.facts).toHaveLength(4);
  });
});

describe('factual guardrails', () => {
  it('contains no invented superlatives, certifications, timelines or extra countries', () => {
    const blob = JSON.stringify({ company, content });
    expect(blob).not.toMatch(
      /no\.?\s*1\b|best in|pan[- ]india|ISO\s*\d|thousands of|timeless|within \d+ (days|hours)|award[- ]winning|world[- ]class/i,
    );
  });
});
