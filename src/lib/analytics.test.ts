import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initAnalytics, isValidMeasurementId, trackEvent } from './analytics';

const gaScripts = () => document.head.querySelectorAll('script[data-ga4]');

beforeEach(() => {
  document.head.innerHTML = '';
  delete window.gtag;
  delete window.dataLayer;
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('isValidMeasurementId', () => {
  it('accepts only GA4-style ids', () => {
    expect(isValidMeasurementId('G-TEST1234')).toBe(true);
    expect(isValidMeasurementId('G-ABC123')).toBe(true);
    expect(isValidMeasurementId('')).toBe(false);
    expect(isValidMeasurementId(undefined)).toBe(false);
    expect(isValidMeasurementId('UA-12345-1')).toBe(false);
    expect(isValidMeasurementId('G-')).toBe(false);
    expect(isValidMeasurementId('G-abc123')).toBe(false);
    expect(isValidMeasurementId(' G-TEST1234 ')).toBe(true);
  });
});

describe('initAnalytics', () => {
  it('stays completely dormant without a valid id', () => {
    initAnalytics('');
    initAnalytics('UA-1');
    initAnalytics(undefined);
    expect(gaScripts()).toHaveLength(0);
    expect(window.gtag).toBeUndefined();
    expect(window.dataLayer).toBeUndefined();
  });

  it('injects one gtag script and queues config for a valid id', () => {
    initAnalytics('G-TEST1234');
    expect(gaScripts()).toHaveLength(1);
    const script = gaScripts()[0] as HTMLScriptElement;
    expect(script.src).toBe('https://www.googletagmanager.com/gtag/js?id=G-TEST1234');
    expect(script.async).toBe(true);

    const dl = window.dataLayer as unknown[][];
    expect(Array.isArray(dl)).toBe(true);
    expect(dl.some((entry) => entry[0] === 'js' && entry[1] instanceof Date)).toBe(true);
    expect(dl.some((entry) => entry[0] === 'config' && entry[1] === 'G-TEST1234')).toBe(true);
  });

  it('is idempotent: calling twice never duplicates the script', () => {
    initAnalytics('G-TEST1234');
    initAnalytics('G-TEST1234');
    expect(gaScripts()).toHaveLength(1);
  });
});

describe('trackEvent', () => {
  it('forwards events to gtag with placement params', () => {
    const fn = vi.fn();
    window.gtag = fn;
    trackEvent('whatsapp_click', { placement: 'hero', context: 'printed' });
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('event', 'whatsapp_click', { placement: 'hero', context: 'printed' });
    trackEvent('call_click', { placement: 'hero' });
    expect(fn).toHaveBeenLastCalledWith('event', 'call_click', { placement: 'hero' });
  });

  it('never throws when gtag is missing or throws', () => {
    expect(() => trackEvent('call_click', { placement: 'header' })).not.toThrow();
    window.gtag = () => {
      throw new Error('blocked by browser');
    };
    expect(() => trackEvent('whatsapp_click', { placement: 'footer' })).not.toThrow();
  });
});
