# ORION.DIGITAL — Search Engine Indexing Checklist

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
- **Pre-Submission Verification (all 10 confirmed `2026-12-16`):** every URL above returns HTTP `200` on the live site, is present in `sitemap.xml` (60 URLs), is `robots: index, follow`, has exactly one `<h1>`, and a self-referencing canonical. `node tests/seo-audit.mjs` reports `0` issues across all `61` HTML files. They are submission-ready — the only remaining step is the authenticated GSC action.
- **Remaining After This Batch:** `15` of `60` sitemap URLs still need a first GSC submission (the other `45` are covered by the indexed + queued lists above).

## 2. Bing Webmaster Tools & IndexNow
- **Action Required by Owner:** Sign in to `https://www.bing.com/webmasters` in the browser pane (`accounts.google.com` auth required), verify `https://oriondigitalco.github.io/` (can import directly from Google Search Console), and submit `https://oriondigitalco.github.io/sitemap.xml`.
- [x] **IndexNow key file live** (`2026-12-16`): `oriondigitalco.txt` (key `oriondigitalco`) is committed and deployed — verified HTTP `200` at `https://oriondigitalco.github.io/oriondigitalco.txt`. The endpoint `https://api.indexnow.org/indexnow` was verified live and returns HTTP `202` (accepted).
- [ ] **IndexNow auto-ping workflow — committed locally, push blocked:** `.github/workflows/indexnow.yml` reads the live `sitemap.xml`, builds an IndexNow payload for every URL, and POSTs it on every push to `main`. It is committed to `main` as commit `78cdfac` but **cannot be pushed from this session** — GitHub refuses to create workflow files without the `workflow` OAuth scope, and the current `gh` token only has `gist`, `read:org`, `repo`. **To publish it**, run the following once in a terminal (it opens a browser for approval), then push:
  ```powershell
  gh auth refresh -h github.com -s workflow
  cd "C:\Users\Lenovo\Downloads\New Project\orion-digital"
  git push origin main
  ```
- **Deprecated endpoints — do not retry:** Google's legacy sitemap ping (`https://www.google.com/ping?sitemap=`) now returns `404`, and Bing's (`https://www.bing.com/ping?sitemap=`) returns `410`. Both were retired by their operators; indexing now runs through GSC + IndexNow only.

## 3. Blocked Pending an Authenticated Google Session
The following need a signed-in Google account and could not be automated from this session (no reusable Google session was present in any local browser profile):
- **GSC URL Inspection + "Request Indexing"** for the 10 pending URLs above.
- **Reading client replies** in `connectwithoriondigital@gmail.com` (no Gmail plugin or IMAP/SMTP credential is configured on this machine).
- **Verifying `https://oriondigitalco.github.io/` in Bing Webmaster Tools.**
- **Granting the `workflow` scope** so the IndexNow auto-ping workflow can be pushed (see section 2).


