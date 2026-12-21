# ORION.DIGITAL — Search Engine Indexing & Backlink Submission Checklist

**Status as of `2026-12-18` — multi-engine submission & backlink campaign initiated:**

| Engine | Channel | Result |
| :--- | :--- | :--- |
| **Bing** | IndexNow (`api.indexnow.org`) | **All 60 URLs submitted — HTTP 200** |
| **Microsoft** (Bing/Copilot/Edge) | IndexNow — same endpoint, served by Microsoft Edge infrastructure | **All 60 URLs submitted — HTTP 200** |
| **Yandex** | IndexNow + `yandex.com/ping?sitemap=` | **HTTP 200** |
| **Google** | GSC URL Inspection + sitemap | Verification tag live; **URL inspection pending a signed-in session** |
| **Google (legacy)** | `google.com/ping?sitemap=` | **Retired — returns 404, do not retry** |
| **Bing (legacy)** | `bing.com/ping?sitemap=` | **Retired — returns 410, do not retry** |

All `60` sitemap URLs return HTTP `200`, are `index, follow`, have one `<h1>`, and carry a self-referencing canonical. `sitemap.xml` `lastmod` is now generated from the build date (`2026-12-18`).

## 1. Google Search Console (`https://search.google.com`)

### 1A. Performance Intelligence (Web, 8–17 Dec 2026; last update 3.5 hours ago)
- **Totals:** `2` clicks, `31` impressions, `6.5%` CTR, average position `36`.
- **Top queries (10 of 11 shown):** `orion agency web` (0 clicks, 4 impr) · `seo pricing nz` (0/3) · `how much does seo cost nz` (0/2) · `clean creatives` (0/1) · `orion marketing` (0/1) · `seo cost nz` (0/1) · `seo costs` (0/1) · `how much do seo services cost` (0/1) · `local seo services` (0/1) · `furniture digital marketing` (0/1).
- **Top pages:** `/usa/` 1 click / 9 impr · `/` 1/4 · `/insights/seo-cost-new-zealand.html` 0/9 · `/uae/` 0/3 · `/united-kingdom/` 0/2 · `/google-meta-ads-management/` 0/1 · `/australia/` 0/1 · `/local-seo-new-zealand/` 0/1 · `/industries/furniture-interiors-marketing/` 0/1.
- **Query-led optimisation (2026-12-19):** rewrote titles, H1s, descriptions and added FAQs with FAQPage schema on `/insights/seo-cost-new-zealand.html` (now 8 sections + 5 FAQs), `/local-seo-new-zealand/` (5 FAQs) and `/industries/furniture-interiors-marketing/` (4 FAQs); homepage description now names ORION.DIGITAL as a global digital marketing and web agency. Build, seo-audit (0 issues) and e2e (pass) all clean.
- **CTR action taken (`2026-12-18`):** `/usa/`, `/uae/` and `/united-kingdom/` sit on page 1–2 with 0 clicks, so all 7 country pages received sharper keyword-first titles, rewritten meta descriptions, 4 country FAQs each, local city/industry copy and contextual links to industries, services and guides.
- **Pages report:** last updated `2026-12-14`: `9` known pages, `1` indexed, `8` crawled – currently not indexed. This report lags behind live URL Inspection.

### 1B. Indexed / Queued Status
- **Verified Indexed (`URL is on Google`):** `/`, `/usa/`, `/united-kingdom/`, `/uae/`, `/australia/`, `/new-zealand/`, `/saudi-arabia/`, `/oman/`, `/social-media-marketing-agency/`, `/branding-identity-design/`, `/local-seo-new-zealand/`, `/insights/seo-cost-new-zealand.html`.
- **Request Indexing submitted (`2026-12-18`, first window, `11` URLs accepted):** `/industries/cleaning-services-marketing/`, `/industries/furniture-interiors-marketing/`, `/industries/education-coaching-marketing/`, `/insights/social-media-management-cost-uk.html`, `/insights/digital-marketing-cost-australia.html`, `/insights/seo-vs-google-ads-small-business.html`, `/insights/local-seo-checklist-small-business.html`, `/branding-identity-design/`, `/web-development-design/`, `/insights/website-design-cost-nz.html`, `/seo-services-new-zealand/`.
- **Request Indexing submitted (`2026-12-18`, second window, `6` URLs accepted):** `/digital-marketing-small-business-nz/`, `/industries/builders-trades-nz/`, `/industries/real-estate-marketing/`, `/industries/ecommerce-brands-nz/`, `/industries/hospitality-local-services-nz/`, `/insights/`.
- **Quota (2026-12-18, later attempt):** retried `/insights/google-ads-vs-meta-ads-nz.html` after the user reported the quota had reset; URL Inspection shows `URL is not on Google` (URL unknown to Google, no referring sitemaps). Clicking `Request indexing` returned `Quota Exceeded — Sorry--we couldn't process this request because you've exceeded your daily quota. Please try submitting this again tomorrow.` No new URLs were accepted in this session. The remaining list below is unchanged; retry after the daily quota resets (rolling 24 h from first use, or midnight PT).
- **Still to submit (next quota window, re-check each with URL Inspection first):** `/insights/google-ads-vs-meta-ads-nz.html`, `/insights/digital-marketing-builders-trades-nz.html`, `/insights/international-digital-marketing-guide.html`, `/insights/b2b-lead-generation-uae-uk-usa.html`, `/about.html`, `/portfolio.html`, `/privacy.html`, `/terms.html`, the `14` `/services/*.html` pages, the `6` `/portfolio/*.html` case studies.
- **Request Indexing submitted (`2026-12-19`, new quota window, `7` URLs accepted):** `/singapore/`, `/insights/google-ads-vs-meta-ads-nz.html`, `/insights/digital-marketing-builders-trades-nz.html`, `/insights/international-digital-marketing-guide.html`, `/insights/b2b-lead-generation-uae-uk-usa.html` (was `Crawled - currently not indexed`, last crawl Dec 20 01:43 PT), `/insights/builders-generate-leads-online.html`, `/insights/choose-digital-marketing-agency.html`. All returned `Indexing requested — URL was added to a priority crawl queue`.
- **Confirmed on Google (`URL is on Google`):** `/insights/small-business-website-cost.html` (checked 2026-12-19).
- **Quota (`2026-12-19`):** the window closed with `Quota Exceeded` on `/about.html` after `7` requests. Retry the list below when the quota resets.
- **Sitemaps status (`2026-12-19`):** URL Inspection reports `No referring sitemaps detected` for `/singapore/` and `Temporary processing error` under Sitemaps for `/insights/b2b-lead-generation-uae-uk-usa.html`. Sitemap is live (HTTP `200`, `64` URLs) and submitted; re-check in GSC → Sitemaps after the next crawl.
- **Request Indexing submitted (`2026-12-20`, new quota window, `5` URLs accepted):** `/about.html` (was `URL is unknown to Google`), `/contact.html`, `/services.html`, `/portfolio.html`, `/portfolio/datawithdeepankar.html`. All returned `Indexing requested — URL was added to a priority crawl queue`. The window closed with `Quota Exceeded` on `/portfolio/workingment.html`.
- **Request Indexing submitted (`2026-12-21`, new quota window, `22` URLs accepted — all remaining):** all `5` portfolio case studies (`/portfolio/workingment.html`, `/portfolio/beetle-dynamics.html`, `/portfolio/boontoon.html`, `/portfolio/the-tutorment.html`, `/portfolio/shotsbysaqlain.html`), `/privacy.html`, `/terms.html` and all `15` `/services/*.html` pages. Every URL returned `Indexing requested — URL was added to a priority crawl queue`; no quota error. This clears the pending list: every sitemap URL has now had a Request Indexing submission.
- **Pre-Submission Verification (all confirmed `2026-12-18`):** every URL returns HTTP `200` on the live site, is in `sitemap.xml` (`63` URLs), is `robots: index, follow`, has one `<h1>` and a self-referencing canonical. `node tests/seo-audit.mjs` reports `0` issues across all `64` HTML files. URL Inspection for `/digital-marketing-small-business-nz/` showed `No referring sitemaps detected`; keep the sitemap submitted and re-check after Google's next crawl.

## 2. Bing Webmaster Tools & IndexNow
- [x] **All 60 URLs submitted to IndexNow** (`2026-12-16`): a single payload covering every URL in the live `sitemap.xml` was POSTed to `https://api.indexnow.org/indexnow` and returned **HTTP 200**. Response headers confirm the endpoint is served from Microsoft Edge infrastructure (`x-msedge-ref`, `BOM01EDGE0819`) — this is the genuine Microsoft/Bing IndexNow pipeline. The key file `oriondigitalco.txt` resolves publicly at HTTP `200`, so the key validates for every recipient.
- [x] **Yandex sitemap ping** (`2026-12-18`): `https://yandex.com/ping?sitemap=...` returned HTTP `200`.
- [x] **IndexNow re-ping** (`2026-12-18`): `11` updated URLs (3 new guides + homepage + 7 country pages) POSTed to `https://api.indexnow.org/indexnow` — HTTP `200`.
- [x] **IndexNow full-site ping (`2026-12-19`):** all `64` URLs in the live `sitemap.xml` (including `/singapore/`) POSTed to `https://api.indexnow.org/indexnow` — HTTP `200`.
- [x] **IndexNow full-site ping (`2026-12-20`, after the form revert):** `node scripts/indexnow-ping.mjs` POSTed all `64` sitemap URLs to `api.indexnow.org` (HTTP `200`), `www.bing.com/indexnow` (HTTP `200`) and `yandex.com/indexnow` (HTTP `202`). Microsoft/Bing and Yandex now have the current set of URLs.
- [ ] **Bing Webmaster Tools property setup (recommended, owner action):** sign in at `https://www.bing.com/webmasters`, add `https://oriondigitalco.github.io/` (it can be imported directly from Google Search Console), and submit `https://oriondigitalco.github.io/sitemap.xml`. Verification is done by placing a generated token in one of two files at the site root — **`BingSiteAuth.xml`** (XML containing a `<User>` value) or **`msvalidate.01.txt`** (the 32-character token as plain text). Either is a one-file commit. Until the property exists, the token cannot be generated, so it cannot be pre-created.
- [ ] **IndexNow auto-ping workflow — committed locally, push blocked:** `.github/workflows/indexnow.yml` reads the live `sitemap.xml`, builds an IndexNow payload for every URL, and POSTs it on every push to `main`. It is committed on the local branch `indexnow-workflow` (commit `78cdfac`) but **cannot be pushed from this session** — GitHub refuses to create workflow files without the `workflow` OAuth scope, and the current `gh` token only has `gist`, `read:org`, `repo`. **To publish it**, run the following once in a terminal (it opens a browser for approval), then push:
  ```powershell
  gh auth refresh -h github.com -s workflow
  cd "C:\Users\Lenovo\Downloads\New Project\orion-digital"
  git push origin main
  ```
- **Deprecated endpoints — do not retry:** Google's legacy sitemap ping (`https://www.google.com/ping?sitemap=`) now returns `404`, and Bing's (`https://www.bing.com/ping?sitemap=`) returns `410`. Both were retired by their operators; indexing now runs through GSC + IndexNow only.

## 3. Backlink Acquisition Campaign (Initiated `2026-12-18`)

### Current Backlink Status (9 Live Verified Domains)
| Domain | Type | Status | URL | Anchor Type |
| :--- | :--- | :--- | :--- | :--- |
| instagram.com | Brand Social Profile | LIVE | https://www.instagram.com/oriondigital.co/ | brand_social_profile |
| github.com | Organization Profile + README | LIVE | https://github.com/oriondigitalco | organization_profile_readme |
| fiverr.com | Freelance Marketplace Profile | LIVE | https://www.fiverr.com/saqlainfarouk01 | freelance_marketplace_profile |
| workingment.com | Client Case Study (outbound) | OUTBOUND_LIVE | https://oriondigitalco.github.io/portfolio/workingment.html | client_case_study_outbound_link |
| instagram.com/datawithdeepankar | Client Case Study (outbound) | OUTBOUND_LIVE | https://oriondigitalco.github.io/portfolio/datawithdeepankar.html | client_case_study_outbound_link |
| medium.com | Editorial Article | LIVE | https://medium.com/@connectwithoriondigital/... | editorial_article_contextual_link |
| behance.net | Creative Studio Profile + Project | LIVE | https://www.behance.net/oriondigital6 | creative_studio_profile_and_project |
| linkedin.com | Brand Profile | LIVE | https://www.linkedin.com/in/orion-digital/ | brand_profile_website_and_about |
| dev.to | Developer Profile + Published Article | LIVE | https://dev.to/oriondigitalco/why-static-html-websites-cost-less-to-own-than-cheap-cms-builds-38gl | editorial_article_contextual_link |

**Total Live Verified Domains:** 9  
**Rule:** STRICT ONE-DOMAIN-ONE-BACKLINK (zero domain repetition)

### Backlink Submission Progress Tracker
**File:** `seo-reports/BACKLINK-SUBMISSION-TRACKER.csv` (62 entries)

| Directory/Platform | Submission URL | Status | Priority | Next Action |
| :--- | :--- | :--- | :--- | :--- |
| Clutch.co | https://clutch.co/get-listed | PENDING | P1 | Submit agency profile |
| GoodFirms | https://www.goodfirms.co/get-listed | PENDING | P1 | Submit agency profile |
| Sortlist | https://www.sortlist.com/agency/signup | PENDING | P1 | Create studio profile |
| DesignRush | https://www.designrush.com/agency/submit | PENDING | P1 | Find correct submit URL |
| Agency Spotter | https://www.agencyspotter.com/ | PENDING | P1 | Claim studio profile |
| Dev.to | https://dev.to/oriondigitalco | LIVE | P1 | ✅ Profile + contextual article live (`2026-12-18`) |
| Hashnode | hashnode.com/@oriondigitalco | PENDING | P1 | Create profile + publish |
| Medium | medium.com/@connectwithoriondigital | LIVE | P1 | ✅ Published 1 article |
| Behance | behance.net/oriondigitalco | PENDING | P1 | Create profile + publish portfolio |
| Dribbble | dribbble.com/oriondigitalco | PENDING | P1 | Create profile + publish shots |
| LinkedIn Company Page | linkedin.com/company/orion-digital | PENDING | P1 | Create company page |
| Crunchbase | crunchbase.com/organization/orion-digital | PENDING | P1 | Submit organization profile |
| About.me | about.me/oriondigitalco | PENDING | P2 | Create profile |
| Gravatar | gravatar.com/oriondigitalco | PENDING | P2 | Create profile |
| Substack | substack.com/@oriondigitalco | PENDING | P2 | Create newsletter |
| Product Hunt | producthunt.com/@oriondigitalco | PENDING | P2 | Create maker profile |
| F6S | f6s.com/oriondigitalco | PENDING | P2 | Register service provider |
| Wellfound (AngelList) | wellfound.com/company/orion-digital | PENDING | P2 | Create remote studio profile |

### Phase 2-4 Directories (P2-P3) - See BACKLINK-ACTION-PLAN.md

### Client Reciprocal Links
| Client | Website | Action | Status |
| :--- | :--- | :--- | :--- |
| Workingment | workingment.com | Footer credit + YouTube links + LinkedIn link | DO NOT CONTACT — permanent (owner instruction 2026-12-19) |
| DataWithDeepankar | Instagram @datawithdeepankar / YouTube | DM + YouTube links shelf | PENDING (no email) |
| Beetle Dynamics | beetledynamics.com | Portfolio link | NOT CONTACTED |
| BoonToon | boontoon.com | Portfolio link | NOT CONTACTED |
| The Tutorment | thetutorment.com | Portfolio link | NOT CONTACTED |
| ShotsBySaqlain | shotsbysaqlain.com | Portfolio link | NOT CONTACTED |
| Beetle Dynamics | beetledynamics.com | Footer link | NOT CONTACTED |

## 4. GSC Session (`2026-12-18`)

- A signed-in Google Search Console session is available in the Playwright browser profile, so GSC URL Inspection and Request Indexing run directly. Daily Request Indexing quota applies (`17` URLs accepted on `2026-12-18` across two windows, then `Quota Exceeded`).
- Performance data (`8–16 Dec 2026`) was read live from Search Console: `1` click, `18` impressions, avg pos `20.8`. `/usa/` (pos 7.8, 5 impr), `/uae/` (pos 6.7, 3 impr) and `/united-kingdom/` (pos 11.5, 2 impr) have 0 clicks — see 1A.
- **Still blocked (needs a signed-in account or manual action):**
  - **Bing Webmaster Tools property creation** (see section 2) — needs a Microsoft account to generate the verification token.
  - **Granting the `workflow` scope** so the IndexNow auto-ping workflow can be pushed (see section 2).
  - **P1 directory sign-ups** that use reCAPTCHA or OAuth (Hashnode, Dribbble, Crunchbase). Dev.to is done (`2026-12-18`, Google sign-in).

---

**Last Updated:** `2026-12-21`  
**Next Review:** `2026-12-22` (check Sitemaps, Pages report, and the next quota window)  
**Files Updated:** `INDEXING-CHECKLIST.md`, `BACKLINK-SUBMISSION-TRACKER.csv`, `SEO-CHANGELOG.md`, `COMPLETE-SITE-AUDIT.md`, `KEYWORD-MAP.csv`, `CONTENT-CALENDAR.csv`, `CLIENT-OUTREACH-LEADS.md`, `backlink_domain_ledger.json`
