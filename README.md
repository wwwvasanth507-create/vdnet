# VDNET Technologies — Official Corporate Website

> **Connecting Ideas. Creating Technology.**

A minimalist, responsive, static-first corporate website for **VDNET Technologies**, engineered specifically for **100% Cloudflare Pages hosting** with zero external backends, zero VPS servers, and zero unnecessary build dependencies.

---

## Architecture Overview

- **Static-First Frontend:** Pure HTML5, CSS3 design tokens, and modern modular ES JavaScript inside `public/`.
- **Zero Build Step Required:** Deploys straight to Cloudflare Pages edge CDN with instant global availability.
- **Multi-Page 4K Scroll Cinema:** Pinned sticky scroll-scrubbed theaters (`data-cinema-section`) across Home (2 theaters), About, Products, Services, Technology, and Contact with smooth `lerp` + `requestAnimationFrame` camera dollies, live timecodes, clickable chapter scrubbers, optical `<canvas>` particles, parallax galleries, and seamless capability marquee — zero external JS dependencies.
- **Editorial Typography Quartet:** `Syne` (sculpture display), `Instrument Serif` (italic pull-quote accents), `Space Grotesk` (headings), `Plus Jakarta Sans` (body), and `JetBrains Mono` (HUD/timecodes).
- **Dual Theme System:** Obsidian Dark (default) and Arctic Paper Light themes with `localStorage` persistence and `prefers-color-scheme` detection (no theme flash).
- **Dynamic Contact Endpoint:** Native **Cloudflare Pages Function** at `functions/api/contact.js` (`POST /api/contact`) supporting server-side validation, honeypot spam protection, optional **Cloudflare Turnstile**, and Cloudflare-native storage/delivery (**D1**, **KV**, or **Send Email** binding).
- **No Fabricated Claims:** Zero fake customer counts, testimonials, ratings, or certifications. All product statuses and placeholders are honestly labeled and easily configurable.

---

## Project Structure

```text
vdnet/
├── .gitignore
├── wrangler.toml                     # Cloudflare Pages config & optional bindings
├── schema.sql                        # Optional Cloudflare D1 schema for contact form
├── README.md                         # Deployment & customization guide
├── functions/
│   └── api/
│       └── contact.js                # Serverless POST /api/contact Pages Function
└── public/                           # Static output directory deployed by Cloudflare Pages
    ├── _headers                      # Security headers (CSP, HSTS) & browser caching
    ├── _redirects                    # Canonical URL redirects
    ├── 404.html                      # Branded error page
    ├── robots.txt                    # Search crawler directives
    ├── sitemap.xml                   # XML sitemap for SEO
    ├── site.webmanifest              # Web app manifest
    ├── favicon.svg                   # VDNET vector favicon
    ├── index.html                    # Home page
    ├── about/index.html              # About Us page
    ├── products/index.html           # Interactive Product Directory
    ├── services/index.html           # 7 Core Engineering Services
    ├── technology/index.html         # Technology & Edge Architecture
    ├── contact/index.html            # Contact form & details
    ├── privacy/index.html            # Privacy Policy
    ├── terms/index.html              # Terms of Use
    └── assets/
        ├── css/
        │   ├── tokens.css            # Dual-theme palette, type & motion tokens
        │   ├── base.css              # Reset, typography, grids & accessibility
        │   ├── components.css        # Header, footer, cards, buttons, modal, forms
        │   └── pages.css             # Hero, bento grids, timeline & contact layouts
        ├── js/
        │   ├── config.js             # Central site config (domain, email, Turnstile, socials)
        │   ├── products-data.js      # Single source of truth for VDNET products
        │   ├── theme.js              # Sync theme initializer & toggle controller
        │   ├── main.js               # Nav drawer, scroll reveals, spotlight & hero canvas
        │   ├── products.js           # Live search, category filter & accessible detail modal
        │   └── contact.js            # Contact validation, Turnstile & /api/contact POST
        └── img/
            ├── og-image.png          # 1200×630 Open Graph / Twitter preview card
            ├── hero-backdrop.jpg     # Abstract geometric brand visual
            ├── apple-touch-icon.png  # 180×180 iOS home screen icon
            └── logos/                # Crisp vector marks for VDNET & each product
                ├── vdnet-mark.svg
                ├── vkshop.svg
                └── lumina.svg
```

---

## Pages Included

| Route | Purpose |
| --- | --- |
| `/` | Hero with animated node constellation, engineering pillars, company intro, core domains, featured products, why VDNET, announcements, and CTA |
| `/about/` | Company overview, mission & vision, values, technology philosophy, and phased journey |
| `/products/` | Searchable & filterable product directory (**VKShop** at `https://home.vkshop.workers.dev` and **Lumina** at `https://vk.720725115113.workers.dev/`) with accessible detail modal and deep links |
| `/services/` | Web Development, Mobile App Development, AI & Machine Learning, Cloud Solutions, E-commerce Development, Software Automation, Digital Infrastructure |
| `/technology/` | GitHub-to-Cloudflare deployment pipeline and engineering stack |
| `/contact/` | Validated contact form routed to `POST /api/contact`, placeholder email, info cards, and social channels |
| `/privacy/` | Minimal privacy policy aligned with static-first hosting |
| `/terms/` | Terms of use |
| `/404.html` | Branded 404 page |

---

## Deploy to Cloudflare (GitHub Auto-Deployment)

This repository works with **both** Cloudflare deployment modes on the free tier:

### Option 1: Cloudflare Workers Builds (`npx wrangler deploy` — Default UI)
1. Connect the **`vdnet`** GitHub repository (`main` branch) in **Workers & Pages**.
2. Leave the deploy command as **`npx wrangler deploy`**.
3. `wrangler.toml` serves `public/` via Cloudflare **Static Assets** (`_headers`, `_redirects`, and `404.html` included) and routes `/api/contact` through `src/worker.js` to `functions/api/contact.js`.

### Option 2: Classic Cloudflare Pages (`public` output directory)
1. Go to **Workers & Pages** → **Create** → **Pages** (*"Looking to deploy Pages? Get started"*) → **Connect to Git**.
2. Select **`vdnet`** (`main` branch), Framework preset **`None`**, Build command *(empty)*, Build output directory **`public`**.
3. You can also deploy manually with `npx wrangler pages deploy ./public`.

---

## Custom Domain & HTTPS Setup (`https://vdnet.in`)

1. Open your Cloudflare Pages project → **Custom domains** → **Set up a custom domain**.
2. Add **`vdnet.in`** (and optionally **`www.vdnet.in`**).
3. If your DNS for `vdnet.in` is managed by Cloudflare, DNS records are created automatically. Otherwise, add the provided `CNAME` record at your registrar (or transfer nameservers to Cloudflare).
4. Cloudflare automatically provisions and renews **HTTPS / SSL/TLS certificates** (set SSL/TLS encryption mode to **Full (strict)**).
5. All canonical URLs, Open Graph tags, Twitter Cards, `robots.txt`, `sitemap.xml`, JSON-LD metadata, and `public/assets/js/config.js` are already preconfigured for **`https://vdnet.in`**.

---

## Activating the Contact Form (100% Cloudflare Ecosystem)

The contact endpoint (`functions/api/contact.js`) **never fakes success**. Until you connect at least one Cloudflare-native binding (`CONTACT_DB`, `CONTACT_KV`, or `SEND_EMAIL`), submitting returns an honest HTTP `503` explaining what needs to be bound.

### Option A — Cloudflare D1 Database (Recommended Free Storage)
1. In Cloudflare Dashboard or via Wrangler:
   ```bash
   npx wrangler d1 create vdnet-contact
   npx wrangler d1 execute vdnet-contact --remote --file=./schema.sql
   ```
2. In Cloudflare Pages → **Settings** → **Bindings** (or uncomment `[[d1_databases]]` in `wrangler.toml`), bind the database as **`CONTACT_DB`**.

### Option B — Cloudflare KV Namespace
1. Create a KV namespace named `CONTACT_KV`.
2. Bind it to your Pages project as **`CONTACT_KV`**.

### Option C — Cloudflare Email Service (`send_email`)
1. Enable Email Routing for your custom domain in Cloudflare.
2. Add a **`send_email`** binding named `SEND_EMAIL`.
3. Add environment variables in **Settings** → **Variables and Secrets**:
   - `CONTACT_TO_EMAIL` = your verified destination email
   - `CONTACT_FROM_EMAIL` = your verified sender address

### Optional Spam Protection — Cloudflare Turnstile
1. Create a Turnstile widget in Cloudflare Dashboard → **Turnstile**.
2. Paste your **public Site Key** into `public/assets/js/config.js` (`turnstileSiteKey`).
3. Add your **Secret Key** as an encrypted secret in Pages:
   - Variable name: `TURNSTILE_SECRET_KEY`
4. Redeploy your project.

---

## Updating Content

- **Email placeholder & social links:** Edit `public/assets/js/config.js` (and the static fallback in `public/contact/index.html`).
- **Add/edit products:** Edit `public/assets/js/products-data.js`. Add an SVG logo to `public/assets/img/logos/` and append an object to `window.VDNET_PRODUCTS`. Both the Home featured section and Products directory update automatically.
- **Announcements:** Edit `announcements` inside `public/assets/js/config.js`.

---

## Local Preview (Optional)

You can preview static pages directly with any local static server or test Pages Functions locally using Wrangler (requires Node.js):

```bash
npx wrangler pages dev ./public
```
