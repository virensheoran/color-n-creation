import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App shell', () => {
  it('renders the skip link first, then header, main, footer and action bars', () => {
    const { container } = render(<App />);

    const skip = screen.getByRole('link', { name: 'Skip to content' });
    expect(skip).toHaveAttribute('href', '#main');
    expect(container.firstElementChild).toBe(skip);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByTestId('mobile-action-bar')).toBeInTheDocument();
    expect(screen.getByTestId('floating-whatsapp')).toBeInTheDocument();
  });

  it('keeps a target section for every navigation anchor', () => {
    render(<App />);
    const main = screen.getByRole('main');
    for (const id of ['top', 'products', 'capabilities', 'flutes', 'industries', 'process', 'about', 'contact']) {
      expect(main.querySelector(`#${id}`)).not.toBeNull();
    }
    expect(within(main).getAllByRole('heading').length).toBeGreaterThanOrEqual(1);
  });
});
