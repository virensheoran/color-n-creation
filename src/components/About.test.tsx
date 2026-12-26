import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { COMPANY } from '../data/company';
import { ABOUT } from '../data/content';
import { About } from './About';

afterEach(cleanup);

const BANNED_CLAIMS =
  /no\.?\s*1\b|best in|pan[- ]india|ISO\s*\d|thousands of|timeless|within \d+ (days|hours)|award[- ]winning|world[- ]class/i;

describe('About', () => {
  it('anchors the about section with its joined headline and lead', () => {
    render(<About />);
    const section = document.getElementById('about');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-labelledby', 'about-title');

    const joined = ABOUT.headlineParts.map((part) => part.text).join('').replace(/\s+/g, ' ').trim();
    const heading = screen.getByRole('heading', { level: 2, name: joined });
    expect(heading).toHaveAttribute('id', 'about-title');
    expect(screen.getByText(ABOUT.lead)).toBeInTheDocument();
    expect(screen.getByText(ABOUT.kicker)).toBeInTheDocument();
  });

  it('presents the vision and mission copy', () => {
    render(<About />);
    expect(screen.getByText('Vision')).toBeInTheDocument();
    expect(screen.getByText(ABOUT.vision)).toBeInTheDocument();
    expect(screen.getByText('Mission')).toBeInTheDocument();
    expect(screen.getByText(ABOUT.mission)).toBeInTheDocument();
  });

  it('lists all five values in order', () => {
    render(<About />);
    const list = screen.getByRole('list', { name: ABOUT.valuesHeading });
    const items = within(list).getAllByRole('listitem');
    expect(items.map((item) => item.textContent?.trim())).toEqual([...ABOUT.values]);
  });

  it('lists the four partners', () => {
    render(<About />);
    const list = screen.getByRole('list', { name: ABOUT.partnersHeading });
    const items = within(list).getAllByRole('listitem');
    expect(items.map((item) => item.textContent?.trim())).toEqual([...COMPANY.partners]);
    expect(COMPANY.partners).toEqual(['Sandeep', 'Vinod', 'Sunil', 'Parmod']);
  });

  it('shows the four company facts and the GST seal', () => {
    render(<About />);
    ABOUT.facts.forEach((fact) => {
      expect(screen.getByText(fact.value)).toBeInTheDocument();
      expect(screen.getByText(fact.label)).toBeInTheDocument();
    });
    expect(screen.getByRole('img', { name: ABOUT.sealLabel })).toBeInTheDocument();
  });

  it('makes no unverified or banned claims', () => {
    const { container } = render(<About />);
    const section = document.getElementById('about') as HTMLElement;
    expect(section.textContent ?? '').not.toMatch(BANNED_CLAIMS);
    expect(container.textContent ?? '').not.toMatch(/lorem ipsum/i);
  });
});
