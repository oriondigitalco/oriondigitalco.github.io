# ORION.DIGITAL — Real SEO Baseline Report

**Audit Date:** 2026-12-15  
**Target Domain:** `https://oriondigitalco.github.io/`  
**Git Backup Checkpoint:** `backup/pre-master-seo`

---

## 1. Repository & Technical Inventory (Observed)
- **Total HTML Pages at Baseline:** 34 (`index.html`, 7 root subpages, 5 silo hubs, 15 `/services/` pages, 6 `/portfolio/` pages)
- **Vector Assets (SVGs):** 22
- **Raster Images:** 2
  - `assets/images/logo/orion-logo.jpg`: `3,691` bytes (`150x150`)
  - `assets/images/og-cover.png`: `35,681` bytes (`1200x630`)
- **Broken Internal Links:** `0`
- **Orphan Pages:** `index.html` (detected as 0 incoming relative `index.html` links because canonical links point to `./` / `../` root)
- **Live HTTP Checks:** `https://oriondigitalco.github.io/` (`200`), `/robots.txt` (`200`), `/sitemap.xml` (`200`)

---

## 2. JavaScript Rendering & Architecture Gaps Identified
1. **Client-Side Service Grid Dependency:** In `index.html` and `services.html`, `<div id="services-grid" class="services-grid"></div>` was empty in raw HTML before `services.js` executed. Crawlers parsing initial HTML without JS could not read the 15 service cards directly inside `#services-grid`.
2. **Missing Commercial & Industry Silos:** No dedicated landing pages existed for `/local-seo-new-zealand/`, `/digital-marketing-small-business-nz/`, or New Zealand industry verticals (Builders/Trades, Real Estate, E-Commerce, Hospitality/Local Services).
3. **No Topical Authority Content Hub (`/insights/`):** No editorial articles existed to capture informational/commercial-investigation queries (e.g., *How Much Does SEO Cost in New Zealand?*, *Google Ads vs Meta Ads for NZ Businesses*).
4. **Contact Form Conversion & Spam Gaps:** `#enquiry-form` lacked a business website URL field and a static-compatible honeypot anti-spam field.
5. **GA4 Event Granularity:** `G-R1SB0ET3B0` tracked pageviews only; custom conversion events (`generate_lead`, `form_start`, `form_submit`, `whatsapp_click`, `email_click`, `consultation_click`, `service_view`, `portfolio_view`) were not yet wired.

---

## 3. Laboratory Core Web Vitals Baseline (Local Playwright, 1440×900)
*Note: These are laboratory measurements on a local static server, not Chrome UX Report (CrUX) real-user field data.*

| Metric | Baseline Measurement |
| :--- | :--- |
| First Contentful Paint (FCP) | `1,060 ms` |
| Largest Contentful Paint (LCP) | `1,060 ms` |
| Cumulative Layout Shift (CLS) | `0.0057` |
| DOMContentLoaded | `744 ms` |
| Full Load | `1,129 ms` |
| DOM Nodes (`index.html`) | `901` |

---

## 4. Google Search Console & GA4 Historical Data Limitation
- `https://oriondigitalco.github.io/` is newly verified in Google Search Console and connected to GA4 (`G-R1SB0ET3B0`).
- Historical Search Console query impressions, average position (positions 4–30), and CTR data are not yet available via API export in this session. No search volumes, rankings, or traffic numbers are fabricated in this report.
