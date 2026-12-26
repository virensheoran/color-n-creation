import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ALL_ICONS, FEATURE_ICONS, INDUSTRY_ICONS, PROCESS_ICONS } from './icons';

const entries = Object.entries(ALL_ICONS);

describe('icon set', () => {
  it('exports a complete Solar-based icon family', () => {
    expect(entries.length).toBeGreaterThanOrEqual(18);
  });

  it.each(entries)('%s renders a decorative inline svg with artwork', (_name, Icon) => {
    const { container } = render(<Icon data-testid="icon" />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
    expect(svg).toHaveAttribute('viewBox');
    expect(svg?.innerHTML.length).toBeGreaterThan(20);
    expect(svg?.innerHTML).toMatch(/<path|<g/);
  });

  it('maps every content icon key for industries, features and process', () => {
    expect(Object.keys(INDUSTRY_ICONS)).toEqual(['car', 'devices', 'cup', 'cart']);
    expect(Object.keys(FEATURE_ICONS)).toEqual(['printer', 'shield', 'layers']);
    expect(Object.keys(PROCESS_ICONS)).toEqual(['chat', 'quote', 'print', 'truck']);
    for (const Icon of [...Object.values(INDUSTRY_ICONS), ...Object.values(FEATURE_ICONS), ...Object.values(PROCESS_ICONS)]) {
      const { container } = render(<Icon />);
      expect(container.querySelector('svg')).not.toBeNull();
    }
  });
});
