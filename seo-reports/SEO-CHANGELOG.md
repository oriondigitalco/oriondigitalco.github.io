# ORION.DIGITAL — SEO Campaign Changelog

## 2026-12-21 (evening) — Sitemap Index Added as a Second Fetch Path
- **Why:** the `/sitemap.xml` row still showed `Couldn't fetch` after the earlier resubmission, although the live file passes every technical check.
- **New file:** `sitemap-index.xml` at the site root. It is a valid `<sitemapindex>` with one child, `https://oriondigitalco.github.io/sitemap.xml`, and `lastmod` `2026-12-21`.
- **`robots.txt`:** now lists both `Sitemap: /sitemap.xml` and `Sitemap: /sitemap-index.xml`.
- **Build:** `scripts/build-pages.mjs` writes both files and both robots lines, so a rebuild keeps them.
- **Checks:** build OK (`64` HTML files), `node tests/seo-audit.mjs` → `0` issues, both XML files parse, live `sitemap-index.xml` returns `200` after the GitHub Pages deploy, live `robots.txt` shows both sitemap lines.
- **GSC:** `https://oriondigitalco.github.io/sitemap-index.xml` submitted and listed with submit date `Dec 21, 2026`. Both rows showed `Couldn't fetch` at submit time; Google fills the status on its next fetch.
- **Commits:** `76ac710` (sitemap index, robots, build script) pushed to `main`.

## 2026-12-21 (later) — Sitemap Fetch Error Rechecked and Resubmitted; Off-Page Sheet Started
- **GSC sitemap error:** the Sitemaps report showed `/sitemap.xml` as `Couldn't fetch`, type `Unknown`, `0` discovered pages, last read `Dec 16, 2026`. The drilldown said `Sitemap could not be read`.
- **Checks on the live file (all pass):** HTTP `200`, `Content-Type: application/xml`, `11,143` bytes, valid XML, `64` `<loc>` entries, no duplicate URLs, every URL returns `200`, `robots.txt` allows all bots and names the sitemap, response is the same over IPv4 and IPv6 and with a Googlebot user agent, live file is byte-identical to the repository copy.
- **Action:** resubmitted `https://oriondigitalco.github.io/sitemap.xml` in GSC. The submit date changed from `Dec 16, 2026` to `Dec 21, 2026`, so Google accepted the resubmission and will re-read the file.
- **Note:** the Pages report shows `27` indexed and `1` `Crawled - currently not indexed`, so Googlebot can crawl the site. The error is limited to the sitemap fetch. Check the Sitemap row again in `2-3` days.
- **Off-page started:** new sheet `seo-reports/OFF-PAGE-EXECUTION-2026-12-21.md` holds the live-link check, the copy block, and the order of work (Google-login profiles, email-check directories, Singapore directories, client links). Hashnode signup is blocked: the onboarding email field is disabled until a Google or GitHub sign-in, and every other directory needs an email verification code.
- **Live-link check:** `instagram.com`, `github.com` and `dev.to` return `200`. `medium.com`, `behance.net` and `fiverr.com` return `403` and `linkedin.com` returns `999` to bots only; these are bot blocks, not dead links.

## 2026-12-21 — Indexing Complete: All Remaining 22 URLs Requested in Google
- **GSC Request Indexing (`22` URLs accepted, new quota window):** all `5` portfolio case studies first (`/portfolio/workingment.html`, `/portfolio/beetle-dynamics.html`, `/portfolio/boontoon.html`, `/portfolio/the-tutorment.html`, `/portfolio/shotsbysaqlain.html`), then `/privacy.html`, `/terms.html`, and all `15` `/services/*.html` pages. Each returned `Indexing requested — URL was added to a priority crawl queue`; no quota error appeared.
- **Result:** the pending list is empty. Every URL in `sitemap.xml` has now had a Request Indexing submission in Google Search Console.
- **Checks:** URL Inspection before each request showed `URL is unknown to Google` for these pages, so the requests are the first crawl signal for them.

## 2026-12-20 — Indexing Window: 5 More Pages Requested in Google
- **GSC Request Indexing (`5` URLs accepted):** `/about.html` (was `URL is unknown to Google`), `/contact.html`, `/services.html`, `/portfolio.html`, `/portfolio/datawithdeepankar.html`. Every request returned `Indexing requested — URL was added to a priority crawl queue`.
- **Quota:** the window closed with `Quota Exceeded` on `/portfolio/workingment.html`, so `21` URLs are still pending: the `5` remaining portfolio case studies, `/privacy.html`, `/terms.html` and the `15` `/services/*.html` pages.
- **Microsoft / Bing:** new script `scripts/indexnow-ping.mjs` reads the live sitemap and POSTs every URL. Run: `api.indexnow.org` HTTP `200` (`64` URLs), `www.bing.com/indexnow` HTTP `200`, `yandex.com/indexnow` HTTP `202`.
- **Analytics:** checked all `64` HTML files carry the GA4 tag `G-R1SB0ET3B0`; none is missing.
- **Next:** retry the `21` pending URLs when the GSC quota resets; Bing Webmaster Tools property still needs a Microsoft sign-in.

## 2026-12-19 — Singapore Batch 8 Outreach (F&B, Tuition, Renovation, Clinics)
- **Prospects:** `32` Singapore businesses added to `seo-reports/CLIENT-OUTREACH-LEADS.md` as Batch 8, numbered `119–150`: F&B `9` (Daily Ground, Atlas Coffeehouse, Keong Saik Bakery, Dona Manis, Group Therapy, Little Rogue, Bakeri, Thong Huat, Nassim Hill), tuition `8` (Brain Matter, Camden, Spring, Habitat, Focus, Gavin's, Alpha Grades, Mindlab), renovation `6` (Sin Siang Huat, PRDT, Hoong Fatt Heng, Dream Creations, PJ Designworks, King Hall), dental clinics `9` (Pang & Ng, DentalWorks, Ashford, Dental Forté, Dental People, Newlife, Dr Mike Teoh, Bright Dental, Toothsmith).
- **Verification (`verify-batch8.mjs`):** every address found on the company's live page (HTTP 200) and the mail domain passed an MX check. Excluded: The Dessert Party, House of Hows, Home Reno (no email on page), Lionbuild and ARC Square (no MX record), B & F Dental (email not on live page).
- **Sent:** `32` emails via Gmail API (`send-batch8.mjs`), `32` SENT, `0` FAILED, `0` bounced, 45 s apart. Logged in `seo-reports/outreach-send-log.json` and Batch 8 Sent Log table in `CLIENT-OUTREACH-LEADS.md`. Workingment not contacted.
- **Next:** check inbox for replies/bounces; Batch 7 follow-ups due 2026-12-21; Batch 8 follow-ups after ~4 business days.

## 2026-12-19 — Indexing Window, Full-Site IndexNow Ping, Inbox & GSC Check
- **GSC Request Indexing (`7` URLs accepted, new quota window):** `/singapore/`, `/insights/google-ads-vs-meta-ads-nz.html`, `/insights/digital-marketing-builders-trades-nz.html`, `/insights/international-digital-marketing-guide.html`, `/insights/b2b-lead-generation-uae-uk-usa.html` (now `Crawled - currently not indexed`), `/insights/builders-generate-leads-online.html`, `/insights/choose-digital-marketing-agency.html`. `/insights/small-business-website-cost.html` is now indexed (`URL is on Google`). Quota closed on `/about.html`.
- **IndexNow:** all `64` sitemap URLs POSTed — HTTP `200`.
- **Live checks:** `/singapore/`, `sitemap.xml` (64 URLs) and `robots.txt` return HTTP `200`.
- **GSC Performance (Web, 8–17 Dec):** unchanged — `2` clicks, `31` impressions, `6.5%` CTR, average position `36`.
- **Inbox:** no leads have replied yet. Auto-acknowledgements from Zale Interior and Gold Coast Cleans (holiday closure to 4 Jan 2027). Temporary delivery delays for `info@bristol-plumbing.com`, `info@jartech.ae`, `customerservice@novena.com.sg` (Gmail still retrying; not logged as bounces).
- **Next:** Batch 7 follow-ups due 2026-12-21; next indexing window for `/about.html`, `/portfolio.html`, `/services.html`, `/contact.html`, legal pages, `14` service pages and `6` portfolio pages.

## 2026-12-19 — Singapore Market Integration (8th Market)
- **New market page `/singapore/`:** `en-SG`, canonical self-reference, `areaServed` Country Singapore, FAQPage schema, 3 market challenges, 9 local market-note blocks mapped to the ten target keywords, 6 package cards, 4 industry cards and 7 regional service links. SGD default so the invisible Geo-IP system shows `S$`. No office claim: the page states there is no physical Singapore office.
- **Site-wide integration:** homepage Global Reach card (Southeast Asia // SGD) + `areaServed` + `currenciesAccepted` + FAQ text; about, contact, all 15 service pages and all 7 industry pages link `/singapore/` and list Singapore in `areaServed`; `config.js` billing currencies include SGD; sitemap lists `/singapore/` at `0.95`.
- **Keyword validation:** live Google Singapore autocomplete on the ten target terms. Six terms return suggestions; three exact phrases (`affordable seo services singapore`, `google ads management singapore`, `digital marketing for singapore smes`) return none, so they stay as body phrases and the headings use the terms with real demand. No volumes are claimed.
- **hreflang:** none added. Each market page has distinct content, not a translated duplicate, so an `en-SG` alternate cluster would be inaccurate. `lang="en-SG"` and `og:locale en_SG` are set.
- **Singapore backlinks:** `seo-reports/SINGAPORE-BACKLINK-PROSPECTS.csv` with 34 reachability-checked prospects. Live Singapore backlinks: `0`.
- **Tracking:** `seo-reports/SINGAPORE-MARKET-PLAN.md`, new row in `KEYWORD-MAP.csv`, Singapore section in `BACKLINK-ACTION-PLAN.md`, this checklist.
- **Verification:** build clean; `tests/seo-audit.mjs` → 0 issues across 64 HTML files; `tests/e2e.mjs` → pass, 29 pages, no console errors, no overflow at 375–1920 px.

## 2026-12-19 — Query-Led Ranking Optimisation (GSC Web, 8–17 Dec)
- **Fresh GSC performance read:** `2` clicks, `31` impressions, `6.5%` CTR, average position `36`. Queries with impressions and 0 clicks: `orion agency web` (4), `seo pricing nz` (3), `how much does seo cost nz` (2), `seo cost nz` (1), `seo costs` (1), `how much do seo services cost` (1), `clean creatives` (1), `orion marketing` (1), `local seo services` (1), `furniture digital marketing` (1). Pages: `/usa/` 1 click / 9 impr, `/` 1 / 4, `/insights/seo-cost-new-zealand.html` 0 / 9, `/uae/` 0 / 3, `/united-kingdom/` 0 / 2.
- **SEO cost guide (`/insights/seo-cost-new-zealand.html`):** new keyword-first title `SEO Cost NZ: How Much Does SEO Cost in New Zealand?`, H1 `SEO Pricing NZ: How Much Does SEO Cost in New Zealand?`, rewritten meta description, expanded from 3 to 8 sections (monthly cost ranges, pricing by provider type, one-off audit costs, cost by business size, cheap vs proper SEO), 5 FAQs (FAQPage schema), and 5 internal related links.
- **Local SEO hub (`/local-seo-new-zealand/`):** H1 and meta description rewritten around `local SEO services`, 3 new FAQs added (5 total, FAQPage schema updated).
- **Furniture industry page (`/industries/furniture-interiors-marketing/`):** title `Furniture Digital Marketing & Interior SEO | ORION.DIGITAL`, H1 and description rewritten for `furniture digital marketing`, 4 FAQs added with FAQPage schema.
- **Templates (`scripts/build-pages.mjs`):** article + industry templates now render an FAQ section and FAQPage JSON-LD when the content object has `faqs`.
- **Homepage (`index.html`):** meta description and About paragraph now name ORION.DIGITAL as a global digital marketing and web agency (for `orion agency web`).
- **Checks:** build OK (64 pages, 63 sitemap URLs); `node tests/seo-audit.mjs` → 0 issues; `node tests/e2e.mjs` → pass, 29 pages, 0 console errors.

## 2026-12-18 — Country CTR Optimisation, 3 New Guides, GSC Performance Review & Second Indexing Window
- **GSC intelligence (Web, 8–16 Dec 2026):** `1` click, `18` impressions, `5.6%` CTR, average position `20.8`. Queries: `orion agency web` (pos 10.0), `clean creatives` (pos 4.0), `seo pricing nz` (pos 86), `local seo services` (pos 92), `furniture digital marketing` (pos 95). Pages with impressions and 0 clicks: `/usa/` (5 impr, pos 7.8), `/uae/` (3 impr, pos 6.7), `/united-kingdom/` (2 impr, pos 11.5). Countries: India 1/5, United States 0/5, United Kingdom 0/2, New Zealand 0/2, UAE 0/1. Pages report (last update 14 Dec): 9 known, 1 indexed, 8 crawled – currently not indexed.
- **Country landing pages (`scripts/build-pages.mjs`, all 7 markets):** keyword-first commercial titles and rewritten meta descriptions (city + currency), 4 country-specific FAQs each (FAQPage schema updated), refined challenge cards naming local cities, a new "Local industries & market guides" card section linking to `/industries/*`, `/insights/*` and `/services/*`, expanded regional link rows, and corrected AUD/AED pricing FAQ copy (removed the obsolete header currency-switch claim).
- **Conversion & tracking:** every country hero CTA now links to `/contact.html?country=<Country>`; `assets/js/main.js` prefills the City / Country field from that parameter. Existing GA4 events (`consultation_click`, `form_start`, `form_submit`, `generate_lead`) are unchanged and fire on every country and industry contact link.
- **New guides published (13 total insight guides):** `/insights/small-business-website-cost.html`, `/insights/builders-generate-leads-online.html`, `/insights/choose-digital-marketing-agency.html`. Each has author schema (Saqlain, Founder & Digital Strategist), structured H2 sections, a "Related services and country guides" link block and a contact CTA. Added to `tests/seo-audit.mjs`, `KEYWORD-MAP.csv` and `CONTENT-CALENDAR.csv` (Weeks 5–7 = Published).
- **GSC Request Indexing (second window, `6` URLs accepted):** `/digital-marketing-small-business-nz/`, `/industries/builders-trades-nz/`, `/industries/real-estate-marketing/`, `/industries/ecommerce-brands-nz/`, `/industries/hospitality-local-services-nz/`, `/insights/`. The window closed with `Quota Exceeded` on `/insights/google-ads-vs-meta-ads-nz.html` (`17` URLs accepted in total on `2026-12-18`).
- **Docs & sitemap:** `sitemap.xml` now lists `63` URLs; `COMPLETE-SITE-AUDIT.md` updated to `64` HTML files and `14` insights pages.
- **Backlinks:** published a contextual article on the existing `dev.to` account: `https://dev.to/oriondigitalco/why-static-html-websites-cost-less-to-own-than-cheap-cms-builds-38gl`, linking to `https://oriondigitalco.github.io/insights/small-business-website-cost.html` (live, HTTP `200`). The ledger keeps one `dev.to` entry (`9` live verified domains in `backlink_domain_ledger.json`). P1 directories that need business-email checks or sign-in (Clutch, GoodFirms, Sortlist, DesignRush, Agency Spotter, Dribbble, Hashnode, Crunchbase) remain open.
- **Indexing ping:** `11` updated URLs (3 new guides + homepage + 7 country pages) POSTed to IndexNow — HTTP `200`.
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
