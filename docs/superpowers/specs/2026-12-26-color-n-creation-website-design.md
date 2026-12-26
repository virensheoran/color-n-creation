# Color N Creation Packaging — Website Design

Date: 2026-12-26
Status: Approved by client (2026-12-26)

## 1. Intent and why

Color N Creation Packaging Pvt. Ltd. is a GST-registered corrugated packaging manufacturer in Bahadurgarh, Haryana, serving the Delhi NCR region since 2019. The business wants a new premium, smooth, strongly animated website that makes a serious first impression and turns visitors into real phone calls and WhatsApp inquiries.

The current site (colorncreation.com) is a single GoDaddy page with text blocks and generic stock imagery. It does not communicate the product range clearly, show any credible proof, or make contacting the company easy. The new site has to do the selling: explain what the company makes, establish trust, and make reaching the team a one-tap action.

The client has only the company logo (blue "C" and red "N" ribbon mark); there are no good-quality factory, machine, or product photographs.

## 2. Goals

- A visitor understands within one screen: what Color N Creation makes, where it is based, and how to reach them.
- Generate qualified inquiries through phone calls and WhatsApp messages from buyers in Delhi NCR.
- Present the company as a genuine, established, GST-registered private limited manufacturer — premium and confident, not a generic template.
- Deliver a polished, smooth, heavily animated experience without feeling chaotic or slow.
- Work excellently on mobile, where most WhatsApp and call traffic will come from.

## 3. Non-goals (v1)

- No online ordering, payment, or e-commerce.
- No quote or inquiry form; calls and WhatsApp are the conversion paths.
- No blog, CMS, or admin panel.
- No separate product, industry, or about pages.
- No stock factory photos, fake client logos, invented testimonials, or unverifiable performance claims.
- No pan-India delivery claim; the service area is Delhi NCR.
- No multi-language support.

## 4. Anti-goals

- Generic blue SaaS/corporate template look.
- Blurry or mismatched stock imagery.
- Animation that fights the user, hides content, or janks on mid-range phones.
- Cluttered layout or walls of text.
- Hiding phone/WhatsApp contact behind a menu or form.
- Claiming numbers, capacity, certifications, or clients the company has not provided.

## 5. Audience

Procurement managers, packaging buyers, brand owners, and operations leads at manufacturers and brands in Delhi NCR across automobiles, electronics, food & beverage, and consumables/FMCG. They want to know quickly whether the company can make the right box, in the right flute and finish, and how to ask for a price without friction.

## 6. Confirmed company facts

- Legal name: Color N Creation Packaging Pvt. Ltd.
- Founded: 2019.
- GST registered private limited company.
- Owners/partners: Sandeep, Vinod, Sunil, Parmod.
- Location: Plot No. 47, Sector-17, HSIIDC, Bahadurgarh, Haryana 124507, India. (Exact address may be refined by the client later.)
- Service area: Delhi NCR.
- Products: printed and laminated custom corrugated boxes (lead offering), plain corrugated boxes, corrugated sheets in A, B, and E flute.
- Customisation: different shapes, colours, sizes, and dimensions; paper and cardboard materials.
- Industries served: automobiles, consumables, electronics, food & beverage.
- Phone (primary — all Call and WhatsApp CTAs): +91 96501 58371.
- Phone (secondary — shown in Contact for direct calls): +91 84471 13736.
- Email: Vinod@colorncreation.com, Sandeep@colorncreation.com.
- Values: honesty, transparency, commitment to customers, respect for each other, ethical business.
- Vision and mission: as supplied by the client, condensed for the web.

## 7. Conversion and contact behaviour

- Primary conversion actions: phone calls and WhatsApp chats. No quote form.
- **One primary number for both conversions:** +91 96501 58371. Every Call button uses `tel:+919650158371`; every WhatsApp button uses `https://wa.me/919650158371` with a pre-filled message, e.g. "Hi Color N Creation, I'd like a price for printed corrugated boxes. Size / quantity: ".
- The secondary number +91 84471 13736 is listed in the Contact section and footer for direct calls only.
- Header has a visible call button and WhatsApp button.
- Hero has a primary "Get a price on WhatsApp" CTA and a secondary "Call" CTA.
- Mobile gets a sticky bottom action bar with Call and WhatsApp, appearing after the hero.
- Contact section exposes both phone numbers, both emails, and the full address with a link to open in Google Maps.
- Phone links use `tel:` and WhatsApp links use `https://wa.me/...`.
- **Analytics:** Google Analytics 4 (gtag) is loaded only when a Measurement ID is configured; the site is host-agnostic and fully functional without it. Every Call and WhatsApp CTA fires a GA4 event (`call_click` / `whatsapp_click`) with the placement (`header`, `hero`, `contact`, `mobile_bar`, `footer`, `floating`) so the owners can see which buttons produce inquiries. A one-line analytics note sits in the footer. The Measurement ID is created from the client's Google account and configured at build time; no other third-party scripts are added.

## 8. Creative direction

**Mood:** warm industrial-premium — a modern packaging atelier, not a tech startup. Kraft paper, corrugated flutes, clean editorial typography, confident scale, generous space, and one red spark of energy from the logo.

**Palette (approximate; final hex values sampled from the provided logo):**
- Deep ink/navy: primary dark background and text.
- Brand blue from the "C": accent surfaces and interactive states.
- Brand red from the "N": primary CTA emphasis and small high-energy moments.
- Warm paper / off-white: light sections.
- Kraft brown: material references and textures.

**Typography (self-hosted via Fontsource):**
- Display: Archivo (heavy/expanded cuts) — bold, industrial, contemporary.
- Editorial accent: Instrument Serif italic — for selective emphasis and warmth.
- Body: Manrope — clean and highly readable.
- Technical labels/eyebrows: JetBrains Mono — small uppercase captions.

**Imagery:** Since real photos are unavailable, all visuals are custom-built:
- A real-time 3D corrugated box in the hero, built procedurally (not a stock model), with kraft material, visible fluted edges, and printed brand-blue/red bands. It reacts subtly to pointer movement and scroll, with studio lighting and a contact shadow.
- Procedural kraft/paper textures and corrugated flute geometry generated in code.
- Custom line icons and vector diagrams for industries and flute types.
- The provided logo mark is used cleanly; a typographic wordmark accompanies it. The logo is never distorted or recoloured.

**Logo note:** The provided mark is "CNC" (blue C, red N). In the header it pairs with the text "Color N Creation Packaging".

## 9. Information architecture (single cinematic page)

1. **Header** — logo + wordmark, anchor links (Products, Flutes, Industries, About, Contact), call button and WhatsApp button. Transparent over hero, turns solid on scroll. Mobile full-screen menu.
2. **Hero** — eyebrow ("Corrugated packaging manufacturer · Delhi NCR"), strong headline about printed packaging carrying the brand, short supporting line, WhatsApp + call CTAs, trust chips (Since 2019 · GST Registered · Pvt. Ltd. · A/B/E Flute · Delhi NCR), and the 3D box visual.
3. **Printed & laminated custom boxes (lead product)** — the largest product feature, explaining that the box is both protection and brand surface; custom shapes, sizes, colours; visuals of printed/laminated boxes.
4. **More capabilities** — two supporting blocks: plain corrugated boxes and corrugated sheets (A, B, E flute), plus a custom-shape/colour/dimension statement.
5. **Flute guide** — an interactive A / B / E flute selector with animated flute cross-sections and plain-language properties (e.g. A = thick and cushioning, B = balanced, E = fine and print-friendly). Click/tap switches the diagram and description.
6. **Industries** — automobiles, electronics, food & beverage, consumables/FMCG, each with a custom icon/illustration and one line on its packaging need.
7. **How it works** — simple 4-step path: send requirement/sample on WhatsApp → review and quote → production and checks → delivery across Delhi NCR. No invented timelines.
8. **About / why Color N Creation** — founded 2019, GST-registered Pvt. Ltd., partner-led, values, condensed vision/mission. Partner names (Sandeep, Vinod, Sunil, Parmod) shown here if approved.
9. **Contact** — large closing section: WhatsApp CTA, both phone numbers, both emails, address, Google Maps link. Includes a simple decorative box/flute motif.
10. **Footer** — logo, short line, anchor links, contact summary, copyright 2026.
11. **Sticky mobile action bar** — Call + WhatsApp.

## 10. Motion and interaction

- Lenis smooth scrolling with GSAP ScrollTrigger for section reveals, pinned/stacked product scenes, parallax layers, and line-drawing animations.
- Hero: 3D box with gentle idle motion, pointer parallax, and scroll-linked movement; intro loader/reveal kept short (under ~1.5s).
- Section transitions: masked headline reveals, staggered text, kraft-tape/paper wipe effects, animated flute wave lines, counting trust stats (e.g. "Since 2019").
- Flute guide: interactive selection with animated cross-section morph.
- Buttons: subtle magnetic/press micro-interactions; WhatsApp CTA emphasised in brand red.
- All motion respects `prefers-reduced-motion`; content is always readable if animations are disabled.
- 3D scene caps device pixel ratio, pauses when offscreen, and provides a static fallback when WebGL is unavailable.

## 11. Technical approach

- **Stack:** React + TypeScript + Vite; Tailwind CSS for layout/styling; GSAP + ScrollTrigger and Lenis for animation; Three.js (custom procedural scene) for the hero box; Fontsource for self-hosted fonts.
- **Output:** static production build in `dist/`, deployable to any static host (Vercel, Netlify, Cloudflare Pages, or GoDaddy hosting). No backend required.
- **Project folder:** `color-n-creation/` inside the current workspace.
- **SEO:** descriptive title/meta description, Open Graph/Twitter metadata, generated OG image using the logo and 3D box, favicon from the logo mark, canonical `https://colorncreation.com/`, and JSON-LD `Organization`/`LocalBusiness` using the confirmed address, phones, and emails. No GSTIN in schema (not provided).
- **Analytics:** GA4 via `gtag.js`, enabled by `VITE_GA_MEASUREMENT_ID` (read from `.env`, with a documented placeholder). A single tracking helper sends `whatsapp_click` and `call_click` events with a `placement` parameter; outbound links are normal anchors so they still work if analytics is blocked or not yet configured. Because most traffic is expected from India and the site serves Delhi NCR, no cookie-consent wall is added; the footer carries a short analytics note. This is a builder call the client can override before launch.
- **Accessibility:** semantic landmarks/headings, visible focus states, keyboard-operable menu and flute selector, alt text, contrast-checked colours, reduced-motion support.
- **Performance:** mobile-first; hero 3D loaded efficiently; images/textures optimised or generated at runtime; no heavy external media.
- **Browser support:** current Chrome, Safari, Edge, Firefox, and mobile Safari/Chrome.

## 12. Copy direction

Plain, confident, specific. Lead with what the buyer gets: packaging that protects the product and carries the brand. Avoid unverifiable superlatives ("best in India", "No. 1"). Retain the human values and partner-led feel from the existing site in tightened form. All claims limited to the confirmed facts in section 6.

## 13. Approaches considered and chosen

1. **Cinematic one-page site (chosen).** One continuous scroll with a strong hero and anchored sections. Fastest to launch, most cohesive premium feel, ideal for mobile WhatsApp traffic. Shallower SEO than a multi-page site, but sufficient for v1.
2. **Multi-page website.** Separate pages per product and industry. Better for search depth and future content, but slower to build and less of a single cinematic experience.
3. **Hybrid.** One cinematic home page plus detail pages for printed, laminated, and sheet products. Best long-term SEO/sales ceiling, but the biggest build and unnecessary before the brand site is live.

The client chose approach 1. The site structure can later grow into approach 3 without a redesign.

## 14. Open items and calls made

**Resolved by the client:**
- Call and WhatsApp conversion number: +91 96501 58371 for both.
- Inquiry analytics: in scope — track visits plus Call and WhatsApp clicks.
- Approach 1 (cinematic one-page site) approved as the structure.

**Client to confirm/provide later:**
- GA4 Measurement ID (from the client's own Google account) so tracking can go live.
- Final confirmed address and Google Maps link.
- Whether partner names should appear publicly in the About section.
- Access to the colorncreation.com domain/hosting/DNS for deployment (site can be built and previewed before this).
- Higher-resolution/vector logo if available (attached raster logo and the old site's PNG are sufficient to start).

**Calls made by the builder (client may override):**
- Using the attached logo plus the old site's higher-resolution PNG, cleaned up, for header/favicon/OG/3D print.
- GA4 as the analytics tool with click events on Call and WhatsApp CTAs, no consent wall, short footer note; tracking stays dormant until a Measurement ID is supplied.
- WhatsApp pre-filled messages per CTA context and CTA labels.
- Fonts, exact palette mixes, section order, and animation details.
- Four-step "How it works" wording with no time promises.
- Compliance wording "GST Registered" and "Pvt. Ltd." as trust badges.
- Using custom procedural visuals instead of stock/factory photos.

## 15. Left to the builder

- Final visual system, layout, and motion choreography.
- Website copy within the confirmed facts and tone.
- Procedural 3D box, textures, icons, OG image, and favicon.
- Responsive implementation and browser verification.
- Local preview and production build; deployment once domain access is supplied.
