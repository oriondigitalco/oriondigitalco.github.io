# ORION.DIGITAL — SEO Campaign Changelog

## 2026-12-18 — Country CTR Optimisation, 3 New Guides, GSC Performance Review & Second Indexing Window
- **GSC intelligence (Web, 8–16 Dec 2026):** `1` click, `18` impressions, `5.6%` CTR, average position `20.8`. Queries: `orion agency web` (pos 10.0), `clean creatives` (pos 4.0), `seo pricing nz` (pos 86), `local seo services` (pos 92), `furniture digital marketing` (pos 95). Pages with impressions and 0 clicks: `/usa/` (5 impr, pos 7.8), `/uae/` (3 impr, pos 6.7), `/united-kingdom/` (2 impr, pos 11.5). Countries: India 1/5, United States 0/5, United Kingdom 0/2, New Zealand 0/2, UAE 0/1. Pages report (last update 14 Dec): 9 known, 1 indexed, 8 crawled – currently not indexed.
- **Country landing pages (`scripts/build-pages.mjs`, all 7 markets):** keyword-first commercial titles and rewritten meta descriptions (city + currency), 4 country-specific FAQs each (FAQPage schema updated), refined challenge cards naming local cities, a new "Local industries & market guides" card section linking to `/industries/*`, `/insights/*` and `/services/*`, expanded regional link rows, and corrected AUD/AED pricing FAQ copy (removed the obsolete header currency-switch claim).
- **Conversion & tracking:** every country hero CTA now links to `/contact.html?country=<Country>`; `assets/js/main.js` prefills the City / Country field from that parameter. Existing GA4 events (`consultation_click`, `form_start`, `form_submit`, `generate_lead`) are unchanged and fire on every country and industry contact link.
- **New guides published (13 total insight guides):** `/insights/small-business-website-cost.html`, `/insights/builders-generate-leads-online.html`, `/insights/choose-digital-marketing-agency.html`. Each has author schema (Saqlain, Founder & Digital Strategist), structured H2 sections, a "Related services and country guides" link block and a contact CTA. Added to `tests/seo-audit.mjs`, `KEYWORD-MAP.csv` and `CONTENT-CALENDAR.csv` (Weeks 5–7 = Published).
- **GSC Request Indexing (second window, `6` URLs accepted):** `/digital-marketing-small-business-nz/`, `/industries/builders-trades-nz/`, `/industries/real-estate-marketing/`, `/industries/ecommerce-brands-nz/`, `/industries/hospitality-local-services-nz/`, `/insights/`. The window closed with `Quota Exceeded` on `/insights/google-ads-vs-meta-ads-nz.html` (`17` URLs accepted in total on `2026-12-18`).
- **Docs & sitemap:** `sitemap.xml` now lists `63` URLs; `COMPLETE-SITE-AUDIT.md` updated to `64` HTML files and `14` insights pages.
- **Backlinks:** `dev.to` remains the latest live domain (`9` live verified domains in `backlink_domain_ledger.json`); P1 directories that need business-email checks or sign-in (Clutch, GoodFirms, Sortlist, DesignRush, Agency Spotter, Dribbble, Hashnode, Crunchbase) remain open.
- **Verification:** `node scripts/build-pages.mjs`; `node tests/seo-audit.mjs` → `0` issues across `64` HTML files; `node tests/e2e.mjs` → `28/28` passed, `29` pages checked, `0` console errors.

## 2026-12-18 — GSC Request Indexing + Dev.to Profile
- **Google Search Console (signed-in session):** submitted `Request Indexing` for `11` URLs (`/industries/cleaning-services-marketing/`, `/industries/furniture-interiors-marketing/`, `/industries/education-coaching-marketing/`, `/insights/social-media-management-cost-uk.html`, `/insights/digital-marketing-cost-australia.html`, `/insights/seo-vs-google-ads-small-business.html`, `/insights/local-seo-checklist-small-business.html`, `/branding-identity-design/`, `/web-development-design/`, `/insights/website-design-cost-nz.html`, `/seo-services-new-zealand/`). GSC then returned `Quota Exceeded` for the day. `/social-media-marketing-agency/` was already indexed; `/branding-identity-design/` now reports `URL is on Google`.
- **Backlink:** created `https://dev.to/oriondigitalco` via Google sign-in with the website link `https://oriondigitalco.github.io/`; logged in `backlink_domain_ledger.json` (live verified domains: `9`).

## 2026-12-16 — Autonomous Search Engine Domination & Organic Growth Campaign
- **Expanded Industry Verticals (`scripts/build-pages.mjs`, `index.html`):**
  - Added 3 new high-intent industry pages (`cleaning-services-marketing/`, `furniture-interiors-marketing/`, `education-coaching-marketing/`) and enriched all 7 industry pages with Execution Methodology and international market links.
  - Linked all 7 industry pages from `index.html` (`#industries`) and relevant country pages (`new-zealand/`, `australia/`, `united-kingdom/`).
- **Expanded Topical Authority (`/insights/`):**
  - Added 4 research-backed commercial guides (`social-media-management-cost-uk.html`, `digital-marketing-cost-australia.html`, `seo-vs-google-ads-small-business.html`, `local-seo-checklist-small-business.html`).
- **Strengthened E-E-A-T (`about.html`) & Internal Link Equity:**
  - Added Founder & Editorial Standards section (`Saqlain, Founder & Digital Strategist`) on `about.html`.
  - Added Global Delivery & Insights cross-links across all 15 `/services/*.html` pages and direct service links across all 6 `/portfolio/*.html` case studies.
- **Updated Audit & Sitemap (`tests/seo-audit.mjs`, `sitemap.xml`):**
  - Updated `sitemap.xml` to `60` indexable URLs and verified `0` issues across all `61` HTML files.
- **Preserved:** Invisible IP-based currency detection (`assets/js/currency.js`, 0 visible controls), monochrome design, OD monogram, GSAP/Lenis, `G-R1SB0ET3B0`, and GSC verification tag.
