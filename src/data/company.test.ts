import { describe, expect, it } from 'vitest';
import {
  COMPANY,
  WHATSAPP_CONTEXTS,
  WHATSAPP_MESSAGES,
  getCallUrl,
  getMailtoUrl,
  getMapsUrl,
  getWhatsAppUrl,
} from './company';

describe('company facts', () => {
  it('uses the primary number for all conversions and keeps the secondary for display only', () => {
    expect(COMPANY.primaryPhone.display).toBe('+91 96501 58371');
    expect(COMPANY.primaryPhone.tel).toBe('tel:+919650158371');
    expect(COMPANY.primaryPhone.wa).toBe('919650158371');
    expect(COMPANY.secondaryPhone.display).toBe('+91 84471 13736');
    expect(COMPANY.secondaryPhone.tel).toBe('tel:+918447113736');
  });

  it('lists the confirmed legal facts', () => {
    expect(COMPANY.legalName).toBe('Color N Creation Packaging Pvt. Ltd.');
    expect(COMPANY.founded).toBe(2019);
    expect(COMPANY.partners).toEqual(['Sandeep', 'Vinod', 'Sunil', 'Parmod']);
    expect(COMPANY.addressLines.join(', ')).toBe(
      'Plot No. 47, Sector-17, HSIIDC, Bahadurgarh, Haryana 124507, India',
    );
    expect(COMPANY.serviceArea).toBe('Delhi NCR');
    expect(COMPANY.emails.map((e) => e.address)).toEqual([
      'Vinod@colorncreation.com',
      'Sandeep@colorncreation.com',
    ]);
  });
});

describe('contact URL builders', () => {
  it('builds WhatsApp URLs for every context with encoded pre-filled text', () => {
    for (const ctx of WHATSAPP_CONTEXTS) {
      const url = getWhatsAppUrl(ctx);
      expect(url.startsWith('https://wa.me/919650158371?text=')).toBe(true);
      const text = url.split('text=')[1];
      expect(text).toBeTruthy();
      expect(text).not.toMatch(/ /);
      expect(decodeURIComponent(text)).toBe(WHATSAPP_MESSAGES[ctx]);
    }
  });

  it('defaults WhatsApp to the general context', () => {
    expect(getWhatsAppUrl()).toBe(getWhatsAppUrl('general'));
  });

  it('pins the exact WhatsApp messages', () => {
    expect(WHATSAPP_MESSAGES.general).toBe(
      "Hi Color N Creation, I'd like to discuss a packaging requirement.",
    );
    expect(WHATSAPP_MESSAGES.printed).toBe(
      "Hi Color N Creation, I'd like a price for printed corrugated boxes. Size / quantity: ",
    );
    expect(WHATSAPP_MESSAGES.plain).toBe(
      "Hi Color N Creation, I'd like a price for plain corrugated boxes. Size / quantity: ",
    );
    expect(WHATSAPP_MESSAGES.sheets).toBe(
      "Hi Color N Creation, I'd like a price for corrugated sheets. Flute (A / B / E):  Size / quantity: ",
    );
    expect(WHATSAPP_MESSAGES.flute).toBe(
      "Hi Color N Creation, I need help choosing the right flute for my box. Product / size: ",
    );
  });

  it('builds call, mailto and maps links', () => {
    expect(getCallUrl()).toBe('tel:+919650158371');
    expect(getCallUrl('primary')).toBe('tel:+919650158371');
    expect(getCallUrl('secondary')).toBe('tel:+918447113736');
    expect(getMailtoUrl('Vinod@colorncreation.com')).toBe('mailto:Vinod@colorncreation.com');
    const maps = getMapsUrl();
    expect(maps.startsWith('https://www.google.com/maps/search/?api=1&query=')).toBe(true);
    expect(decodeURIComponent(maps.split('query=')[1])).toContain('Plot No. 47, Sector-17, HSIIDC');
  });

  it('never puts the secondary number into a WhatsApp link', () => {
    for (const ctx of WHATSAPP_CONTEXTS) {
      expect(getWhatsAppUrl(ctx)).not.toContain('84471');
    }
  });
});
