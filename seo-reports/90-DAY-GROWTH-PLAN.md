# ORION.DIGITAL — 30 / 60 / 90-Day Growth Plan & Custom Domain Migration Blueprint

---

## 1. 30 / 60 / 90-Day Execution & KPI Plan

### Days 1–30: Indexation, Technical Stability & Initial Outreach
- **Actions:** Submit updated `sitemap.xml` (45+ URLs) in Google Search Console & Bing Webmaster Tools; request indexing on `/`, the 5 commercial hubs, `/local-seo-new-zealand/`, `/digital-marketing-small-business-nz/`, the 4 NZ industry pages, and the 4 `/insights/` guides. Mark `generate_lead` as a GA4 Key Event.
- **Metrics to Track:** Indexed page count in GSC, `0` crawl errors, Core Web Vitals (`LCP <= 2.5s`, `CLS <= 0.1`, `INP <= 200ms`), and initial impressions on NZ commercial & informational terms.

### Days 31–60: Topical Expansion & Referring Domains
- **Actions:** Publish 4 additional NZ articles from `CONTENT-ROADMAP.md`; build 5–8 unique-domain Tier-2 profiles/directories (`dev.to`, `medium.com`, `behance.net`, `crunchbase.com`, `clutch.co`); review GSC queries ranking in positions 4–30 and refine title/H2/meta CTR.
- **Metrics to Track:** Non-branded NZ impressions, average SERP position movement, organic CTR, and `consultation_click` -> `form_submit` funnel drop-off.

### Days 61–90: Conversion Optimisation & Custom Domain Evaluation
- **Actions:** Publish Days 61–90 articles; add client testimonials & verified NZ project screenshots into `config.js` / `portfolio-data.js` as engagements close; evaluate migrating to a custom `.co.nz` or `.com` domain.
- **Metrics to Track:** Qualified NZ & international enquiries, `generate_lead` conversion rate, referring domains, and New Zealand organic traffic share in GA4.

---

## 2. Custom Domain Migration Plan (Recommended When Ready — Requires Owner Approval)
Moving from `oriondigitalco.github.io` to a branded domain (e.g., `oriondigital.co.nz` or `oriondigital.co`) improves click-through trust for New Zealand B2B buyers:
1. **DNS & HTTPS:** Add `A` records (`185.199.108.153`–`111.153`) or `CNAME` (`oriondigitalco.github.io`) at your registrar; add a `CNAME` file in the repo root and enable **Enforce HTTPS** in GitHub Pages Settings.
2. **Redirects:** GitHub Pages automatically 301-redirects `oriondigitalco.github.io/*` to the configured custom domain once `CNAME` is active.
3. **Canonical, Sitemap & Schema:** Update `SITE_URL` in `scripts/build-pages.mjs`, `index.html`, `config.js`, `llms.txt`, and `llms-full.txt`, then rebuild all pages.
4. **Search Console & GA4 Continuity:** Verify the new domain in GSC, use GSC's **Change of Address** tool if applicable, submit the new `sitemap.xml`, and update the GA4 Web Data Stream URL (`G-R1SB0ET3B0`) without changing the Measurement ID so historical data stays intact.
