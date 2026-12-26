export const WHATSAPP_CONTEXTS = ['general', 'printed', 'plain', 'sheets', 'flute'] as const;

export type WhatsAppContext = (typeof WHATSAPP_CONTEXTS)[number];

export type PhoneNumber = {
  readonly display: string;
  readonly tel: string;
  readonly wa?: string;
};

export type EmailAddress = {
  readonly address: string;
  readonly label: string;
};

export const COMPANY = Object.freeze({
  legalName: 'Color N Creation Packaging Pvt. Ltd.',
  shortName: 'Color N Creation',
  founded: 2019,
  primaryPhone: Object.freeze({
    display: '+91 96501 58371',
    tel: 'tel:+919650158371',
    wa: '919650158371',
  }),
  secondaryPhone: Object.freeze({
    display: '+91 84471 13736',
    tel: 'tel:+918447113736',
  }),
  emails: Object.freeze([
    Object.freeze({ address: 'Vinod@colorncreation.com', label: 'Vinod' }),
    Object.freeze({ address: 'Sandeep@colorncreation.com', label: 'Sandeep' }),
  ]),
  addressLines: Object.freeze([
    'Plot No. 47, Sector-17, HSIIDC',
    'Bahadurgarh, Haryana 124507, India',
  ]),
  addressQuery: 'Plot No. 47, Sector-17, HSIIDC, Bahadurgarh, Haryana 124507, India',
  partners: Object.freeze(['Sandeep', 'Vinod', 'Sunil', 'Parmod']),
  website: 'https://colorncreation.com/',
  serviceArea: 'Delhi NCR',
});

export const WHATSAPP_MESSAGES: Record<WhatsAppContext, string> = {
  general: "Hi Color N Creation, I'd like to discuss a packaging requirement.",
  printed: "Hi Color N Creation, I'd like a price for printed corrugated boxes. Size / quantity: ",
  plain: "Hi Color N Creation, I'd like a price for plain corrugated boxes. Size / quantity: ",
  sheets:
    "Hi Color N Creation, I'd like a price for corrugated sheets. Flute (A / B / E):  Size / quantity: ",
  flute: "Hi Color N Creation, I need help choosing the right flute for my box. Product / size: ",
};

export function getWhatsAppUrl(context: WhatsAppContext = 'general'): string {
  const text = encodeURIComponent(WHATSAPP_MESSAGES[context]);
  return `https://wa.me/${COMPANY.primaryPhone.wa}?text=${text}`;
}

export function getCallUrl(which: 'primary' | 'secondary' = 'primary'): string {
  return which === 'secondary' ? COMPANY.secondaryPhone.tel : COMPANY.primaryPhone.tel;
}

export function getMailtoUrl(address: string): string {
  return `mailto:${address}`;
}

export function getMapsUrl(): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(COMPANY.addressQuery)}`;
}
