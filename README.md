# Color N Creation Packaging — one-page website

A single-page, motion-led marketing site for **Color N Creation Packaging Pvt. Ltd.**, a
GST-registered corrugated packaging manufacturer at Bahadurgarh (HSIIDC Sector-17), serving
businesses across Delhi NCR since 2019.

The page sells one thing clearly — **printed & laminated corrugated boxes** — and supports it
with plain corrugated boxes and A, B and E flute corrugated sheets. Every call to action goes to
a phone call or WhatsApp; there are no forms.

> **Live URLs assumed by the code:** `https://colorncreation.com/` (canonical, Open Graph,
> JSON-LD, sitemap). If the site ships on another domain, update the constant URLs listed under
> [Deployment](#deployment).

---

## Quick start

Requires Node.js 20.19+ or 22 LTS (Vite 8 requirement).

```bash
npm install
npm run dev        # local dev server at http://localhost:5173
npm run build      # type-check + production build → dist/
npm run preview    # serve the production build at http://localhost:4173
```

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with hot reload. |
| `npm run build` | `tsc -b` then `vite build` into `dist/`. |
| `npm run preview` | Serves `dist/` at port 4173 (used by Playwright). |
| `npm test` | Vitest + Testing Library unit/integration suite (jsdom). |
| `npm run test:watch` | Vitest in watch mode. |
| `npm run e2e` | Playwright browser tests against `npm run preview` (Edge channel). |
| `npm run stills` | Re-renders the procedural Three.js stills (`raw-assets/generated/*`). |
| `npm run assets` | Builds logos, favicons and `public/images/*.webp` from `raw-assets/`. |
| `npm run og` | Rebuilds the 1200×630 social image `public/og-image.jpg`. |

See [`docs/assets.md`](docs/assets.md) for the asset ledger and how each file is produced.

---

## Folder map

```
color-n-creation/
├─ index.html              Head metadata, Open Graph/Twitter, JSON-LD LocalBusiness, noscript fallback
├─ public/
│  ├─ favicon*.png, favicon.ico, apple-touch-icon.png
│  ├─ logo/                logo-mark.png, logo-full.png (client brand)
│  ├─ images/              hero-poster, printed-boxes, laminated-closeup, plain-cartons, sheets-flutes (.webp)
│  ├─ og-image.jpg         1200×630 social preview
│  ├─ robots.txt, sitemap.xml, site.webmanifest
├─ src/
│  ├─ App.tsx              One-page composition: skip link, header, 9 sections, footer, sticky CTAs
│  ├─ main.tsx             React entry; imports fonts and styles
│  ├─ components/          One file per section/UI piece + co-located `*.test.tsx`
│  ├─ data/
│  │  ├─ company.ts        Legal name, phones, WhatsApp, emails, address, partners (single source of truth)
│  │  └─ content.ts        Every headline, paragraph, label, CTA and product caption
│  ├─ lib/                 analytics.ts, motion.ts (GSAP + ScrollTrigger + Lenis), webgl.ts, hooks
│  ├─ three/boxScene.ts    Procedural Three.js corrugated box for the hero
│  ├─ styles/index.css     Design tokens and all section styles
│  └─ test/                Vitest setup, SEO + static-file checks
├─ e2e/                    Playwright specs (links, analytics events, layout, screenshots)
├─ scripts/                Stills render, asset prep, OG image, icon build
├─ docs/                   Art direction, asset ledger, spec, plan, QA screenshots
└─ raw-assets/             Untracked source logo and icon files
```

### Page order

1. Header + mobile menu (phone + WhatsApp always reachable)
2. Hero — live procedural Three.js box (falls back to a still if WebGL is unavailable)
3. Ticker tape
4. Printed & laminated boxes (`#products`)
5. Supporting capabilities: plain cartons + corrugated sheets (`#capabilities`)
6. Interactive flute guide — A / B / E (`#flutes`)
7. Industries (`#industries`)
8. How it works (`#process`)
9. About + GST seal + facts (`#about`)
10. Contact — shipping-label card (`#contact`)
11. Footer, mobile action bar, floating WhatsApp button

---

## Editing copy and contact details

All copy lives in **`src/data/`** — no need to touch components for text changes.

- **`src/data/company.ts`** — the single source of truth for:
  - `primaryPhone` (`+91 96501 58371`) — every Call button and every WhatsApp link.
  - `secondaryPhone` (`+91 84471 13736`) — alternate number shown only in the contact card and footer.
  - `emails` (`Vinod@colorncreation.com`, `Sandeep@colorncreation.com`).
  - `addressLines`, `addressQuery` (Google Maps search query), `partners`, `website`, `serviceArea`.
  - `WHATSAPP_MESSAGES` — the pre-filled message for each WhatsApp context (`general`, `printed`, `plain`, `sheets`, `flute`).
- **`src/data/content.ts`** — headlines, section leads, product features, flute data, industries,
  process steps, about copy and contact labels. Headlines use `HeadlinePart[]` so a word or phrase can
  carry an accent class (`accent-red`, `accent-blue`, `accent-kraft`).

After editing, run `npm test` (copy and claim guards live in `src/data/*.test.ts`). Keep claims
truthful: the tests reject unverifiable wording such as "No. 1", "best in", "ISO", "within X days",
and the site deliberately shows no invented statistics, certifications, client names or prices.

To change the primary WhatsApp/Call number, edit `primaryPhone` in `company.ts`; anchors update
everywhere. To add a section to the nav, update `NAV_LINKS` in `content.ts` and the matching
`id` on the section.

---

## Google Analytics 4 (optional, off by default)

The site ships **without** analytics. No tag loads and no consent banner is shown until a
Measurement ID exists.

1. In Google Analytics, create a **Web** data stream for `https://colorncreation.com/`.
2. Copy its Measurement ID (`G-XXXXXXXXXX`).
3. Set it as an environment variable before building:
   - **Local:** create `.env` in the project root containing `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX`.
   - **Hosted (Netlify / Vercel / Cloudflare Pages):** add `VITE_GA_MEASUREMENT_ID` as a build-time
     environment variable in the site settings.
4. Redeploy / rebuild. `initAnalytics()` loads `gtag.js` only for values matching `G-[A-Z0-9]+`.

> If a GA4 property was previously created by someone else, ask for its Measurement ID rather
> than creating a duplicate property.

Events sent to GA4 (see `src/lib/analytics.ts` and `CTAButton` usages):

| Event | Fires on | Parameters |
| --- | --- | --- |
| `whatsapp_click` | Any WhatsApp CTA | `placement` (`header`, `hero`, `printed`, `plain`, `sheets`, `flute`, `process`, `contact`, `footer`, `mobile_bar`, `floating`), `context` (`general`, `printed`, `plain`, `sheets`, `flute`) |
| `call_click` | Any `tel:` CTA | `placement`, and `context: "alternate"` for the footer/contact alternate number |
| `email_click` | Any `mailto:` link | `placement`, `context` (mailbox owner: `Vinod` or `Sandeep`) |

Mark `whatsapp_click` and `call_click` as key events (conversions) in GA4 Admin → Events.

---

## Assets

Everything visual is either the client's own logo or original work generated in code — no stock
photography and no AI image generation. `docs/assets.md` records the source and recipe for each file.

```bash
npm run stills                      # raw-assets/generated/*.png  (Three.js studio stills)
npm run assets                      # logos, favicons, public/images/*.webp
npm run og                          # public/og-image.jpg
node scripts/build-icons.mjs        # src/components/iconData.ts from raw-assets/icons
```

- The three headline product visuals and the hero fallback poster are **procedural renders**
  (illustrative, not photographs of our factory or boxes). When real product photography is
  available, replace the `.webp` files in `public/images/` with the same filenames and adjust
  `alt` text/dimensions in `src/data/content.ts`.
- `raw-assets/` is git-ignored; `public/` is committed so hosts build without it.

---

## Deployment

The output is a static site in `dist/` — host it anywhere that serves static files over HTTPS.

### Netlify / Cloudflare Pages / Vercel

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output / publish directory | `dist` |
| Node version | 20.19+ or 22 |
| Env var (optional) | `VITE_GA_MEASUREMENT_ID` |

- **Netlify:** connect the repo, set the values above; add `colorncreation.com` and `www.colorncreation.com`
  under Domain management.
- **Vercel:** import the repo, pick the **Vite** preset, add the domain in Project → Settings → Domains.
- **Cloudflare Pages:** framework preset **Vite**, build output `dist`; add custom domains under
  Custom domains (Cloudflare can manage DNS for the domain).
- **GoDaddy / cPanel static hosting:** run `npm run build`, then upload the *contents* of `dist/`
  to `public_html/` (Apache/LiteSpeed serves `index.html` and the static files directly; no server
  code or rewrites are needed because this is a single page with hash anchors only).

### DNS notes for `colorncreation.com`

The code assumes **`https://colorncreation.com/`** as the live origin (canonical, OG, JSON-LD,
sitemap, robots). Pick one host and set DNS there:

- Apex `colorncreation.com`: an `A`/`ALIAS`/`ANAME` record to the host's target, or host-provided
  nameservers (e.g. Cloudflare).
- `www.colorncreation.com`: a `CNAME` to the host's target (some hosts prefer `CNAME` at the
  apex via flattening).
- Enable HTTPS (automatic on Netlify/Vercel/Cloudflare/GoDaddy) and redirect `www` to the apex so
  one URL is canonical. Keep `public/sitemap.xml`, `robots.txt` and the `<link rel="canonical">`
  in `index.html` pointing at `https://colorncreation.com/`.

After the first deploy, open `https://colorncreation.com/robots.txt`, `/sitemap.xml` and
`/site.webmanifest`, check the social card with a debugger (e.g. Facebook Sharing Debugger,
LinkedIn Post Inspector), and submit the sitemap in **Google Search Console**.

If the domain ever changes, update the origin in: `index.html` (canonical, OG, Twitter, JSON-LD),
`public/robots.txt`, `public/sitemap.xml`, and `COMPANY.website` in `src/data/company.ts`.

---

## Testing and QA

```bash
npm test           # 25+ Vitest files: data, components, App, a11y, SEO/static files
npm run build      # type-check + production bundle
npm run e2e        # Playwright on Edge against `npm run preview`
```

- Unit/integration tests cover navigation anchors, CTA targets and analytics events, responsive
  menu behaviour, accessible names, copy/claim guards and the SEO/structured-data files.
- `e2e/` verifies links, analytics event payloads, no horizontal overflow, WebGL hero or poster
  fallback, and captures desktop/mobile screenshots into `docs/screenshots/`.
- Screenshots are taken with headless Edge (`channel: 'msedge'`, `--ignore-gpu-blocklist` so the live
  WebGL hero renders on this machine).

---

## Known limitations

- **No real photographs yet.** Product images and the hero poster are original procedural 3D
  renders (disclosed on the page); they illustrate the packaging types rather than showing specific
  jobs. Replace with real photos when available.
- **Google Maps pin is a search query** built from the known address
  (`Plot No. 47, Sector-17, HSIIDC, Bahadurgarh, Haryana 124507`); confirm the pin with the client.
- **GSTIN / certifications not displayed** — none were supplied with documentation, so none are claimed.
- **No prices, MOQs or lead times** are promised on the page; those are discussed on WhatsApp/phone.
- **One WhatsApp number** (`+91 96501 58371`) is used site-wide; the alternate number
  (`+91 84471 13736`) is offered for calls and shown in the contact card/footer only.
- **GA4 is dormant** until `VITE_GA_MEASUREMENT_ID` is provided at build time.
- **GA4 property reuse:** if the client already has a GA4 property for this site, use its existing
  Measurement ID rather than creating a new property.
- **Mobbin references** were not used during design because the Mobbin search/tool access was not
  available on the current plan; layout references came from the approved art direction instead.
- **Image generation tooling** (`generate_image`) was unavailable (empty provider balance), so
  imagery was produced procedurally with Three.js instead.
- **Not yet deployed** — no host credentials or DNS access were provided; `dist/` is ready to ship.
