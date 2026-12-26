import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { INDUSTRIES } from '../data/content';
import { Industries } from './Industries';

afterEach(cleanup);

describe('Industries', () => {
  it('anchors the industries section with its joined heading and lead', () => {
    render(<Industries />);
    const section = document.getElementById('industries');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-labelledby', 'industries-title');

    const heading = screen.getByRole('heading', { level: 2, name: INDUSTRIES.title });
    expect(heading).toHaveAttribute('id', 'industries-title');
    expect(screen.getByText(INDUSTRIES.lead)).toBeInTheDocument();
  });

  it('lists the four industries with names, descriptions and their icons', () => {
    const { container } = render(<Industries />);
    const list = screen.getByRole('list', { name: 'Industries we serve' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(4);

    INDUSTRIES.items.forEach((item) => {
      expect(within(list).getByRole('heading', { level: 3, name: item.name })).toBeInTheDocument();
      expect(within(list).getByText(item.body)).toBeInTheDocument();
    });

    expect(container.querySelectorAll('.industry-icon svg')).toHaveLength(4);
  });

  it('keeps every industry row as plain content, not a link', () => {
    render(<Industries />);
    const list = screen.getByRole('list', { name: 'Industries we serve' });
    expect(within(list).queryAllByRole('link')).toHaveLength(0);
  });
});
