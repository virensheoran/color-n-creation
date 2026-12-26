import type { MouseEvent } from 'react';
import { withBase } from '../lib/asset';
import { scrollToSection } from '../lib/motion';

export type LogoProps = {
  tone?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
  onNavigate?: () => void;
};

/**
 * Brand lockup: the original CNC mark on a cream tile plus the wordmark.
 * `tone` switches the wordmark colour for dark or light surfaces.
 */
export function Logo({ tone = 'light', compact = false, className = '', onNavigate }: LogoProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onNavigate?.();
    scrollToSection('#top');
  };

  return (
    <a
      href="#top"
      className={`logo ${className}`.trim()}
      data-tone={tone}
      data-compact={compact ? 'true' : 'false'}
      aria-label="Color N Creation Packaging — back to top"
      onClick={handleClick}
    >
      <span className="logo-tile" aria-hidden="true">
        <img src={withBase('/logo/logo-mark.png')} alt="" width={512} height={512} />
      </span>
      <span className="logo-text" aria-hidden="true">
        <span className="logo-word">Color N Creation</span>
        <span className="logo-micro">Packaging Pvt. Ltd.</span>
      </span>
    </a>
  );
}
