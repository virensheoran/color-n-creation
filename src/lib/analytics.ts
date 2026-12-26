export type Placement =
  | 'header'
  | 'hero'
  | 'printed'
  | 'plain'
  | 'sheets'
  | 'flute'
  | 'process'
  | 'contact'
  | 'footer'
  | 'mobile_bar'
  | 'floating';

export type AnalyticsEventName = 'whatsapp_click' | 'call_click' | 'email_click';

export type EventParams = {
  placement: Placement;
  context?: string;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const GA_ID_PATTERN = /^G-[A-Z0-9]{4,}$/;

export function isValidMeasurementId(id: unknown): id is string {
  return typeof id === 'string' && GA_ID_PATTERN.test(id.trim());
}

/**
 * Loads GA4 only when a real Measurement ID is configured. Safe to call more than
 * once and safe when analytics is blocked — the site never depends on it.
 */
export function initAnalytics(measurementId: string | undefined = import.meta.env.VITE_GA_MEASUREMENT_ID): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (!isValidMeasurementId(measurementId)) return;
  const id = measurementId.trim();
  if (document.querySelector(`script[data-ga4="${id}"]`)) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
  window.gtag('js', new Date());
  window.gtag('config', id);

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  script.dataset.ga4 = id;
  document.head.appendChild(script);
}

/** Fires a GA4 event without ever interrupting the tap that triggered it. */
export function trackEvent(name: AnalyticsEventName, params: EventParams): void {
  if (typeof window === 'undefined') return;
  try {
    window.gtag?.('event', name, params);
  } catch {
    // Analytics is best-effort: calls and WhatsApp links must always work.
  }
}
