# ORION.DIGITAL — 90-Day SEO Execution Plan & Custom Domain Strategy

## 1. Execution Milestones (Not Guaranteed Ranking Timelines)
- **Days 1–7 (Foundation & Indexation):**
  - Complete technical audit (`0` issues across `61` HTML files) and publish 7 country hubs, 7 industry hubs, and 10 insights guides.
  - Submit remaining uninspected URLs in Google Search Console as daily quota resets and complete Bing Webmaster Tools verification.
  - Populate `businessEmail` and `whatsappNumber` in `assets/js/config.js`.
- **Days 8–30 (Authority & Directory Footprint):**
  - Register P1 B2B & creative profiles from `BACKLINK-PROSPECTS.csv` (Clutch, GoodFirms, Sortlist, DesignRush, Behance, Dribbble, Crunchbase, LinkedIn) using genuine business details.
  - Request reciprocal portfolio credits from verified clients (`DataWithDeepankar`, `Workingment`).
  - Publish Weeks 5–6 scheduled guides (`How Much Does a Small Business Website Cost?`, `How Builders Can Generate More Leads Online`).
- **Days 31–60 (Search Console Optimisation & CTR Refinement):**
  - Review 30-day GSC Performance export for queries in positions `4–20` and high-impression/low-CTR pages; refine titles & meta descriptions accordingly.
  - Expand winning regional clusters (UK, AU, NZ, UAE) and pitch P2 editorial guest contributions.
- **Days 61–90 (Conversion & Commercial Scaling):**
  - Compare GA4 lead events (`generate_lead`, `form_submit`) by landing page and country; double down on top-converting industry/market verticals.

## 2. Custom Domain Evaluation & Migration Plan
- **Evaluation:** While `oriondigitalco.github.io` hosts reliably over HTTPS at zero cost, migrating to a dedicated domain (e.g. `oriondigital.co` or `oriondigital.studio`) strengthens brand credibility with international enterprise/SME buyers, supports branded `@domain` email deliverability, and decouples search equity from GitHub's subdomain. (A custom domain improves brand trust and ownership; it does not automatically boost rankings on its own.)
- **Safe Migration Plan (Execute Only on Owner Approval):**
  1. Register custom domain and configure apex `A` / `AAAA` + `www` `CNAME` DNS records pointing to GitHub Pages, enabling **Enforce HTTPS** and adding a `CNAME` file to repo root.
  2. Update `SITE_URL` in `scripts/build-pages.mjs`, `index.html`, `tests/seo-audit.mjs`, `llms.txt`, and regenerate all canonicals, Open Graph URLs, JSON-LD `@id`s, and `sitemap.xml`.
  3. GitHub Pages automatically issues `301` redirects from `oriondigitalco.github.io/*` to the custom domain when `CNAME` is active.
  4. Verify the new domain property in Google Search Console & Bing Webmaster Tools, use Search Console **Change of Address** if needed, update the GA4 stream URL, and monitor indexation for 30 days.
