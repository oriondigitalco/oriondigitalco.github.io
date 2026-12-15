# ORION.DIGITAL — SEO & CRO Changelog

**Release Date:** 2026-12-15  
**Backup Branch:** `backup/pre-master-seo`

---

## 1. Architecture & Commercial / Industry / Content Expansion
- Added **2 New Commercial Silo Pages** in `scripts/build-pages.mjs`:
  - `/local-seo-new-zealand/index.html`
  - `/digital-marketing-small-business-nz/index.html`
- Added **4 Industry-Specific Client Acquisition Pages**:
  - `/industries/builders-trades-nz/index.html`
  - `/industries/real-estate-marketing/index.html`
  - `/industries/ecommerce-brands-nz/index.html`
  - `/industries/hospitality-local-services-nz/index.html`
- Added **Topical Authority Insights Hub (`/insights/`)**:
  - `/insights/index.html`
  - `/insights/seo-cost-new-zealand.html`
  - `/insights/website-design-cost-nz.html`
  - `/insights/google-ads-vs-meta-ads-nz.html`
  - `/insights/digital-marketing-builders-trades-nz.html`
- Pre-rendered all 15 static HTML service cards inside `#services-grid` on `services.html` (`servicesGridStatic: true`).

## 2. Homepage Conversion & CRO Upgrades (`index.html`, `contact.html`, `assets/js/main.js`)
- Updated Hero `<h1>` to `"DIGITAL MARKETING THAT HELPS NEW ZEALAND BUSINESSES GROW."` with Primary CTA `"GET A FREE GROWTH STRATEGY"` and Secondary CTA `"EXPLORE OUR WORK"`.
- Added **Industries Served (`#industries`)** and **FAQ (`#faq`)** sections on `index.html`.
- Added **Business Website URL (`#enquiry-website`)** and **Honeypot (`#enquiry-honeypot`)** anti-spam protection to `#enquiry-form` on both `index.html` and `contact.html`.

## 3. GA4 Conversion & Engagement Event Tracking (`assets/js/main.js`)
- Implemented deduplicated `trackEvent` calls for `G-R1SB0ET3B0`: `service_view`, `portfolio_view`, `consultation_click`, `form_start`, `form_submit`, `generate_lead`, `email_click`, and `whatsapp_click`.

## 4. Technical SEO & Sitemap (`sitemap.xml`, `tests/seo-audit.mjs`)
- Expanded `sitemap.xml` to **44 indexable canonical URLs** (`lastmod: 2026-12-15`).
- Expanded `tests/seo-audit.mjs` to validate all **45 HTML files**.
