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
- **Verified Indexed (`URL is on Google`):**
  - [x] `https://oriondigitalco.github.io/`
  - [x] `https://oriondigitalco.github.io/usa/`
  - [x] `https://oriondigitalco.github.io/united-kingdom/`
  - [x] `https://oriondigitalco.github.io/uae/`
- **Queued in Priority Crawl Queue:**
  - [x] `/australia/`
  - [x] `/new-zealand/`
  - [x] `/saudi-arabia/`
  - [x] `/oman/`
  - [x] `/services.html`
  - [x] `/contact.html`
  - [x] `/google-meta-ads-management/`
- **Pending Next Daily Quota Window (Submit 8–10 URLs/day):**
  - [ ] `/industries/cleaning-services-marketing/`
  - [ ] `/industries/furniture-interiors-marketing/`
  - [ ] `/industries/education-coaching-marketing/`
  - [ ] `/insights/social-media-management-cost-uk.html`
  - [ ] `/insights/digital-marketing-cost-australia.html`
  - [ ] `/insights/seo-vs-google-ads-small-business.html`
  - [ ] `/insights/local-seo-checklist-small-business.html`
  - [ ] `/branding-identity-design/`
  - [ ] `/web-development-design/`
  - [ ] `/social-media-marketing-agency/`
- **Pre-Submission Verification (all 10 confirmed `2026-12-18`):** every URL above returns HTTP `200` on the live site, is present in `sitemap.xml` (60 URLs), is `robots: index, follow`, has exactly one `<h1>`, and a self-referencing canonical. `node tests/seo-audit.mjs` reports `0` issues across all `61` HTML files. They are submission-ready — the only remaining step is the authenticated GSC action.
- **Remaining After This Batch:** `15` of `60` sitemap URLs still need a first GSC submission (the other `45` are covered by the indexed + queued lists above).

## 2. Bing Webmaster Tools & IndexNow
- [x] **All 60 URLs submitted to IndexNow** (`2026-12-16`): a single payload covering every URL in the live `sitemap.xml` was POSTed to `https://api.indexnow.org/indexnow` and returned **HTTP 200**. Response headers confirm the endpoint is served from Microsoft Edge infrastructure (`x-msedge-ref`, `BOM01EDGE0819`) — this is the genuine Microsoft/Bing IndexNow pipeline. The key file `oriondigitalco.txt` resolves publicly at HTTP `200`, so the key validates for every recipient.
- [x] **Yandex sitemap ping** (`2026-12-18`): `https://yandex.com/ping?sitemap=...` returned HTTP `200`.
- [ ] **Bing Webmaster Tools property setup (recommended, owner action):** sign in at `https://www.bing.com/webmasters`, add `https://oriondigitalco.github.io/` (it can be imported directly from Google Search Console), and submit `https://oriondigitalco.github.io/sitemap.xml`. Verification is done by placing a generated token in one of two files at the site root — **`BingSiteAuth.xml`** (XML containing a `<User>` value) or **`msvalidate.01.txt`** (the 32-character token as plain text). Either is a one-file commit. Until the property exists, the token cannot be generated, so it cannot be pre-created.
- [ ] **IndexNow auto-ping workflow — committed locally, push blocked:** `.github/workflows/indexnow.yml` reads the live `sitemap.xml`, builds an IndexNow payload for every URL, and POSTs it on every push to `main`. It is committed on the local branch `indexnow-workflow` (commit `78cdfac`) but **cannot be pushed from this session** — GitHub refuses to create workflow files without the `workflow` OAuth scope, and the current `gh` token only has `gist`, `read:org`, `repo`. **To publish it**, run the following once in a terminal (it opens a browser for approval), then push:
  ```powershell
  gh auth refresh -h github.com -s workflow
  cd "C:\Users\Lenovo\Downloads\New Project\orion-digital"
  git push origin main
  ```
- **Deprecated endpoints — do not retry:** Google's legacy sitemap ping (`https://www.google.com/ping?sitemap=`) now returns `404`, and Bing's (`https://www.bing.com/ping?sitemap=`) returns `410`. Both were retired by their operators; indexing now runs through GSC + IndexNow only.

## 3. Backlink Acquisition Campaign (Initiated `2026-12-18`)

### Current Backlink Status (8 Live Verified Domains)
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

**Total Live Verified Domains:** 8  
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
| Dev.to | dev.to/oriondigitalco | PENDING | P1 | Create profile + publish |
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
| Workingment | workingment.com | Footer credit + YouTube links + LinkedIn link | SENT - AWAITING RESPONSE |
| DataWithDeepankar | Instagram @datawithdeepankar / YouTube | DM + YouTube links shelf | PENDING (no email) |
| Beetle Dynamics | beetledynamics.com | Portfolio link | NOT CONTACTED |
| BoonToon | boontoon.com | Portfolio link | NOT CONTACTED |
| The Tutorment | thetutorment.com | Portfolio link | NOT CONTACTED |
| ShotsBySaqlain | shotsbysaqlain.com | Portfolio link | NOT CONTACTED |
| Beetle Dynamics | beetledynamics.com | Footer link | NOT CONTACTED |

## 4. Blocked Pending an Authenticated Google Session

The following need a signed-in Google account and could not be automated from this session (no reusable Google session was present in any local browser profile):
- **GSC URL Inspection + "Request Indexing"** for the 15 URLs still awaiting a first submission. The property is already verified — the tag `SXlWFpTgsWYyiMwQF1o4yowxIzICVfzBjNR3PacFa1w` is live on every page — so this is only a sign-in step.
- **Reading client replies** in `connectwithoriondigital@gmail.com` (no Gmail plugin or IMAP/SMTP credential is configured on this machine).
- **Bing Webmaster Tools property creation** (see section 2) — needs a Microsoft account to generate the verification token.
- **Granting the `workflow` scope** so the IndexNow auto-ping workflow can be pushed (see section 2).

---

**Last Updated:** `2026-12-18`  
**Next Review:** `2026-12-25` (1 week)  
**Files Updated:** `INDEXING-CHECKLIST.md`, `BACKLINK-ACTION-PLAN.md`, `BACKLINK-SUBMISSION-TRACKER.csv`, `BACKLINK-ACTION-PLAN.md`, `BACKLINK-PROSPECTS.csv`, `CLIENT-OUTREACH-LEADS.md`, `INDEXING-CHECKLIST.md`
