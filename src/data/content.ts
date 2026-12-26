import { withBase } from '../lib/asset';
import type { WhatsAppContext } from './company';

export type HeadlinePart = {
  text: string;
  className?: string;
};

export type NavLink = { label: string; href: string };

export type IndustryIcon = 'car' | 'devices' | 'cup' | 'cart';
export type FluteId = 'A' | 'B' | 'E';
export type FeatureIcon = 'printer' | 'shield' | 'layers';
export type ProcessIcon = 'chat' | 'quote' | 'print' | 'truck';

export const NAV_LINKS: NavLink[] = [
  { label: 'Products', href: '#products' },
  { label: 'Flutes', href: '#flutes' },
  { label: 'Industries', href: '#industries' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export const TRUST_POINTS = [
  'Since 2019',
  'GST Registered',
  'Pvt. Ltd.',
  'A · B · E Flute',
  'Delhi NCR',
] as const;

export const TICKER_ITEMS = [
  'Printed boxes',
  'Laminated boxes',
  'Plain cartons',
  'Corrugated sheets',
  'A flute',
  'B flute',
  'E flute',
  'Delhi NCR',
] as const;

export const HERO = {
  kicker: 'Corrugated packaging manufacturer · Delhi NCR',
  headlineParts: [
    { text: 'Built to protect. ' },
    { text: 'Printed to be ' },
    { text: 'remembered.', className: 'accent-red' },
  ] as HeadlinePart[],
  lead: 'Custom printed and laminated corrugated boxes, made in Bahadurgarh and delivered across Delhi NCR. Plain cartons and A, B, E flute sheets, all from one GST-registered manufacturer.',
  scrollCue: 'Scroll',
  hangTag: 'PRINT · LAMINATE · PACK',
  sealText: 'PRINTED · LAMINATED · DELHI NCR · SINCE 2019 · ',
  sealLabel: 'Printed, laminated, Delhi NCR, since 2019',
  poster: {
    src: withBase('/images/hero-poster.webp'),
    alt: 'Open printed corrugated box with fluted edges in a studio setting',
    width: 1400,
    height: 1050,
  },
  cta: {
    whatsapp: 'Get a price on WhatsApp',
    call: 'Call +91 96501 58371',
  },
} as const;

export const PRINTED = {
  kicker: 'Printed & laminated boxes',
  index: '01',
  headlineParts: [
    { text: 'The first thing they open is ' },
    { text: 'your brand.', className: 'accent-blue' },
  ] as HeadlinePart[],
  lead: "Before anyone sees what's inside, they see the box. We make printed and laminated corrugated boxes in your colours, shapes and sizes — packaging that protects the product and presents it properly.",
  features: [
    {
      icon: 'printer' as FeatureIcon,
      title: 'Printed in your colours',
      body: 'Logos, product details and brand artwork printed on kraft or white liner.',
    },
    {
      icon: 'shield' as FeatureIcon,
      title: 'Laminated finish',
      body: 'A clean, scuff-resistant surface that helps the print stay sharp through handling.',
    },
    {
      icon: 'layers' as FeatureIcon,
      title: 'Made to fit',
      body: 'Custom shapes, sizes and dimensions, built around what goes inside.',
    },
  ],
  ticketHeading: 'Color N Creation',
  ticketSubheading: 'Job ticket',
  ticket: [
    { label: 'Box style', value: 'Printed & laminated corrugated box' },
    { label: 'Flute', value: 'A · B · E' },
    { label: 'Shape & size', value: 'Made to order' },
    { label: 'Finish', value: 'Print · Lamination' },
  ],
  ticketStamp: 'PRINT · LAMINATE · PACK',
  cta: 'Get a price for printed boxes',
  secondaryCta: { label: 'See flute guide', href: '#flutes' },
  media: {
    main: {
      src: withBase('/images/printed-boxes.webp'),
      alt: 'Printed corrugated boxes in royal blue and red on a warm studio set',
      width: 1200,
      height: 1500,
    },
    closeup: {
      src: withBase('/images/laminated-closeup.webp'),
      alt: 'Macro view of a laminated printed box corner and fluted edge',
      width: 1000,
      height: 1000,
    },
    closeupCaption: 'Laminated finish · detail',
  },
} as const;

export const CAPABILITIES = {
  kicker: 'More capabilities',
  index: '02',
  titleParts: [
    { text: 'Two more ways we keep ' },
    { text: 'your goods moving.', className: 'accent-kraft' },
  ] as HeadlinePart[],
  title: 'Two more ways we keep your goods moving.',
  lead: 'Two practical options alongside our printed boxes — plain protection for everyday shipping, and sheets cut to the flute and size your line needs.',
  plain: {
    eyebrow: 'Plain corrugated boxes',
    title: 'Quiet, strong, ready to ship.',
    accent: 'strong,',
    body: 'Unprinted corrugated boxes in the size and flute that suit your product. No frills — just dependable protection for storage, packing and transport.',
    points: ['Sizes made to order', 'A, B & E flute', 'Paper & board options'],
    cta: 'Ask about plain boxes',
    context: 'plain' as WhatsAppContext,
    image: {
      src: withBase('/images/plain-cartons.webp'),
      alt: 'Stack of plain brown corrugated shipping cartons on a deep navy backdrop',
      width: 1400,
      height: 1050,
    },
  },
  sheets: {
    eyebrow: 'Corrugated sheets',
    title: 'A, B and E flute — cut to your spec.',
    accent: 'cut to your spec.',
    body: 'Corrugated sheets in three flute profiles for packing lines, inserts, dividers and fabrication. Tell us the flute and the size you need.',
    points: ['A flute — thick & cushioned', 'B flute — the all-rounder', 'E flute — thin & print-friendly'],
    cta: 'Ask about sheets',
    context: 'sheets' as WhatsAppContext,
    image: {
      src: withBase('/images/sheets-flutes.webp'),
      alt: 'Fanned stack of corrugated sheets showing flute layers at the edges',
      width: 1400,
      height: 1050,
    },
  },
} as const;

export type FluteInfo = {
  id: FluteId;
  name: string;
  tag: string;
  thickness: string;
  body: string;
  bestFor: string;
  isDefault?: boolean;
};

export const FLUTES: FluteInfo[] = [
  {
    id: 'A',
    name: 'A Flute',
    tag: 'Thick & cushioned',
    thickness: '≈ 4–5 mm',
    body: 'The thickest of the three. Tall waves trap air and give extra cushioning, so boxes feel sturdier and stack well.',
    bestFor: 'Fragile goods, stacking and larger boxes.',
  },
  {
    id: 'B',
    name: 'B Flute',
    tag: 'The all-rounder',
    thickness: '≈ 3 mm',
    body: 'Sits between A and E: solid strength, a smooth printing surface and less bulk. A dependable everyday board.',
    bestFor: 'Shipping cartons, printed boxes and general packaging.',
    isDefault: true,
  },
  {
    id: 'E',
    name: 'E Flute',
    tag: 'Thin & print-friendly',
    thickness: '≈ 1.5–1.6 mm',
    body: 'A fine, compact flute with a firm, flat surface that takes print crisply — ideal when the box is part of the brand.',
    bestFor: 'Retail, gift and inner boxes; crisp branding.',
  },
];

export const FLUTE_GUIDE = {
  kicker: 'Flute guide',
  index: '03',
  headlineParts: [
    { text: 'Three flutes. ' },
    { text: 'Three different jobs.', className: 'accent-blue' },
  ] as HeadlinePart[],
  lead: "The flute is the wavy layer inside the board. It decides how thick, stiff and cushioned your box feels. Here's how to choose.",
  disclaimer: 'Thicknesses are typical industry values and vary with board and liner.',
  cta: 'Not sure which flute fits? Ask on WhatsApp',
} as const;

export const INDUSTRIES = {
  kicker: 'Industries we serve',
  index: '04',
  titleParts: [
    { text: 'Boxes for the goods ' },
    { text: 'people rely on.', className: 'accent-red' },
  ] as HeadlinePart[],
  title: 'Boxes for the goods people rely on.',
  lead: 'We make corrugated packaging for four broad industries across Delhi NCR.',
  items: [
    {
      icon: 'car' as IndustryIcon,
      name: 'Automobiles',
      body: 'Parts, accessories and aftermarket kits that need to arrive protected.',
    },
    {
      icon: 'devices' as IndustryIcon,
      name: 'Electronics',
      body: 'Boxes that keep devices and components safe through handling and transit.',
    },
    {
      icon: 'cup' as IndustryIcon,
      name: 'Food & Beverage',
      body: 'Printed and plain cartons for packaged food and beverage products.',
    },
    {
      icon: 'cart' as IndustryIcon,
      name: 'Consumables',
      body: 'Retail and shipping boxes for everyday products and repeat orders.',
    },
  ],
} as const;

export const PROCESS = {
  kicker: 'How it works',
  index: '05',
  titleParts: [
    { text: 'From your brief to your ' },
    { text: 'loading bay.', className: 'accent-blue' },
  ] as HeadlinePart[],
  title: 'From your brief to your loading bay.',
  lead: 'No forms, no runaround. Start on WhatsApp and we take it from there.',
  steps: [
    {
      step: '01',
      verb: 'Tell us',
      title: 'Tell us what you need',
      body: 'WhatsApp your box type, size, quantity and any sample or reference.',
    },
    {
      step: '02',
      verb: 'Quote',
      title: 'Get a clear quote',
      body: 'We review the job and come back to you with pricing.',
    },
    {
      step: '03',
      verb: 'Make',
      title: 'We print and make',
      body: 'Production, lamination and checks before your boxes are packed for dispatch.',
    },
    {
      step: '04',
      verb: 'Deliver',
      title: 'Delivered across Delhi NCR',
      body: 'Your order reaches your address anywhere in the National Capital Region.',
    },
  ],
  cta: 'Start your order on WhatsApp',
} as const;

export const ABOUT = {
  kicker: 'About Color N Creation',
  index: '06',
  headlineParts: [
    { text: 'A partner for your packaging, ' },
    { text: 'not just a supplier.', className: 'accent-red' },
  ] as HeadlinePart[],
  lead: 'Founded in 2019, Color N Creation Packaging Pvt. Ltd. is a GST-registered corrugated packaging manufacturer in Bahadurgarh, Haryana. Four partners run the business, and we supply printed, laminated and plain packaging to companies across Delhi NCR.',
  values: [
    'Honesty',
    'Transparency',
    'Commitment to customers',
    'Respect for each other',
    'Ethical business',
  ],
  vision:
    "To be a packaging company known for quality, service and ethical business — a reliable partner in our customers' growth.",
  mission:
    'To deliver packaging that adds pride, trust and value to every product, made by people who take quality seriously.',
  facts: [
    { value: '2019', label: 'Founded' },
    { value: '4', label: 'Partners' },
    { value: 'A · B · E', label: 'Flutes' },
    { value: 'Delhi NCR', label: 'Service area' },
  ],
  partnersHeading: 'The partners',
  valuesHeading: 'What we stand for',
  sealText: 'GST REGISTERED · PVT. LTD. · SINCE 2019 · ',
  sealLabel: 'GST registered private limited company, since 2019',
} as const;

export const CONTACT = {
  kicker: 'Contact',
  index: '07',
  headlineParts: [
    { text: 'Your brand on the box? ' },
    { text: "Let's talk.", className: 'accent-blue' },
  ] as HeadlinePart[],
  body: "Call or WhatsApp us with your box size, quantity and what it needs to protect. We'll get back to you with a clear price.",
  serviceLine: 'Serving businesses across Delhi NCR.',
  whatsappCta: 'WhatsApp us',
  callCta: 'Call +91 96501 58371',
  addressLabel: 'Visit us',
  mapsCta: 'Open in Google Maps',
  labelHeading: 'Color N Creation Packaging Pvt. Ltd.',
  labelStamp: 'GST Registered',
  secondaryHint: 'alternate call',
  labelFooter: 'PACKED WITH CARE · BAHADURGARH',
} as const;

export const FOOTER = {
  blurb:
    'Printed, laminated and plain corrugated packaging from Bahadurgarh, Haryana. Serving Delhi NCR since 2019.',
  analyticsNote: 'This site uses Google Analytics to measure visits and contact clicks.',
  renderNote: 'Product visuals are illustrative renders.',
  copyright: '© 2026 Color N Creation Packaging Pvt. Ltd. All rights reserved.',
  exploreHeading: 'Explore',
  contactHeading: 'Contact',
  visitHeading: 'Visit',
  backToTop: 'Back to top',
} as const;
