# ORION.DIGITAL — SEO Optimization Plan for GSC Query Rankings

**Date:** 2026-12-19  
**Site:** https://oriondigitalco.github.io/  
**GSC Status:** Property verified, 1 indexed page, 8 not indexed (as of 2026-12-18)

---

## CRITICAL ISSUES FROM GSC

### 1. Indexing Crisis: Only 1 Page Indexed
- **GSC Report**: 1 indexed page, 8 not indexed
- **Sitemap**: 63 URLs submitted, 60 via IndexNow (Bing/Microsoft/Yandex) - all HTTP 200
- **Only 1 page indexed** - likely just the homepage

### 2. Performance: 1 Click in 7 Days
- Extremely low CTR/impression ratio
- Need query data from GSC (requires re-auth)

### 3. Core Web Vitals: No Data
- No data for mobile or desktop
- Need more traffic/real-user metrics

---

## ROOT CAUSE ANALYSIS

### Likely Causes for Low Indexing:
1. **New site / low authority** - GitHub Pages domain, new content
2. **Crawl budget** - Google may not prioritize crawling all 60+ pages
3. **Internal linking structure** - May not have enough internal links to deep pages
4. **Content depth** - Some pages may be thin
5. **No XML sitemap ping to Google** - Google deprecated ping endpoint
5. **No GSC "Request Indexing"** - 15 URLs pending manual submission

---

## IMMEDIATE ACTION PLAN

### PRIORITY 1: Get Pages Indexed (This Week)

#### 1. Manual GSC URL Inspection (Owner Action Required)
**Owner must sign into GSC and manually request indexing for these 15 priority URLs:**
```
/industries/cleaning-services-marketing/
/industries/furniture-interiors-marketing/
/industries/education-coaching-marketing/
/insights/social-media-management-cost-uk.html
/insights/digital-marketing-cost-australia.html
/insights/seo-vs-google-ads-small-business.html
/insights/local-seo-checklist-small-business.html
/branding-identity-design/
/web-development-design/
/social-media-marketing-agency/
/industries/real-estate-marketing/
/industries/ecommerce-brands-nz/
/industries/hospitality-local-services-nz/
/industries/furniture-interiors-marketing/
/industries/builders-trades-nz/
```
**Action:** Owner signs into GSC → URL Inspection → "Request Indexing" for each.

#### 2. Improve Internal Linking Structure
**Current Issue:** Deep pages may not have enough internal links from homepage.

**Actions:**
- Add contextual links from homepage to key service/industry pages
- Add "Related Services" / "Related Industries" sections on each page
- Create hub pages that link to all service/industry pages
- Add breadcrumb navigation (already present - good)
- Add "Related Articles" / "Related Services" widgets

#### 3. Submit Sitemap to Google (Alternative to deprecated ping)
Since `google.com/ping?sitemap=` returns 404:
- **Option A**: Manual GSC sitemap submission (owner action)
- **Option B**: Use IndexNow (already working for Bing/Yandex)
- **Option C**: Create a Google Cloud Function to ping IndexNow API (already set up in `.github/workflows/indexnow.yml`)

#### 4. Improve Content Depth on Key Pages
**Thin content pages** that may not get indexed:
- Industry pages (some may be thin)
- Service pages (some may be thin)
- Add more unique, valuable content to each page

---

## CONTENT OPTIMIZATION FOR QUERY RANKINGS

### Target Keywords (Based on Site Structure)
| Page | Primary Keywords | Search Intent |
|------|------------------|---------------|
| `/` | digital marketing agency, global digital agency | Commercial |
| `/services/seo-optimization.html` | SEO services, SEO agency, technical SEO | Commercial |
| `/services/google-ads-management.html` | Google Ads management, PPC agency | Commercial |
| `/services/meta-ads-management.html` | Meta ads, Facebook ads, Instagram ads | Commercial |
| `/services/seo-optimization.html` | SEO optimization, technical SEO audit | Commercial |
| `/industries/real-estate-marketing/` | real estate marketing, property marketing | Commercial |
| `/industries/cleaning-services-marketing/` | cleaning service marketing | Commercial |
| `/insights/seo-vs-google-ads-small-business.html` | SEO vs Google Ads | Informational |
| `/insights/local-seo-checklist-small-business.html` | local SEO checklist | Informational |

### On-Page Optimization Checklist (Per Page)
- [ ] **Title Tag**: Unique, includes primary keyword, <60 chars
- [ ] **Meta Description**: Compelling, includes keyword, 150-160 chars
- [ ] **H1**: Single H1, includes primary keyword
- [ ] **H2/H3 Structure**: Logical hierarchy with semantic keywords
- [ ] **Content Depth**: 1500+ words for service pages, 2000+ for guides
- [ ] **Internal Links**: 3-5 contextual internal links per page
- [ ] **External Links**: 1-2 authoritative external links
- [ ] **Images**: Alt text with keywords, WebP format, lazy loading
- [ ] **Schema Markup**: Service, Article, FAQ, Breadcrumb (already implemented)
- [ ] **Core Web Vitals**: LCP < 2.5s, INP < 200ms, CLS < 0.1

---

## TECHNICAL SEO FIXES

### 1. Improve Crawlability
- [ ] Add more internal links from homepage to deep pages
- [ ] Create HTML sitemap page (user-facing)
- [ ] Ensure all pages return 200 OK (no 404s in sitemap)
- [ ] Check for redirect chains (should be 0)

### 2. Improve Indexing Signals
- [ ] Add `lastmod` to sitemap (already done - dynamic)
- [ ] Use IndexNow for new/updated pages (workflow exists)
- [ ] Request indexing via GSC for priority pages (manual)
- [ ] Monitor crawl stats in GSC weekly

### 3. Content Quality Improvements
- [ ] Expand thin industry pages (add 500+ words each)
- [ ] Add FAQ schema to service/industry pages
- [ ] Add case study links from service pages
- [ ] Add author bios with E-E-A-T signals

---

## QUERY-SPECIFIC OPTIMIZATION

### Since we can't access GSC queries directly, here's the framework:

**When you get GSC query data, prioritize:**

1. **High Impressions, Low CTR** → Optimize title/meta description
2. **High Impressions, Low Position (11-20)** → Content expansion, internal links
3. **Low Impressions, High Position (1-3)** → Content expansion, more internal links
4. **Branded queries** → Ensure homepage/service pages dominate
5. **Long-tail informational** → Create supporting content, internal links

### Content Gaps to Fill (Based on Site Structure)
| Missing Topic | Target Page | Priority |
|---------------|-------------|----------|
| "SEO agency pricing" | `/services/seo-optimization.html` | High |
| "Google Ads agency pricing" | `/services/google-ads-management.html` | High |
| "Social media marketing cost" | `/insights/social-media-management-cost-uk.html` | Medium |
| "Local SEO for small business" | `/insights/local-seo-checklist-small-business.html` | Medium |
| "SEO vs PPC" | `/insights/seo-vs-google-ads-small-business.html` | Medium |

---

## MONITORING & REPORTING

### Weekly (Owner Actions)
- [ ] Check GSC Indexing report for new indexed pages
- [ ] Submit 8-10 URLs via GSC URL Inspection
- [ ] Check IndexNow workflow runs (GitHub Actions)

### Monthly (Automated + Manual)
- [ ] Run `node tests/seo-audit.mjs` - verify 0 issues
- [ ] Check IndexNow workflow runs (GitHub Actions)
- [ ] Review GSC Performance report (queries, CTR, position)
- [ ] Update sitemap `lastmod` dates (auto on build)
- [ ] Submit new/updated URLs via IndexNow (auto on push)

### Quarterly
- [ ] Full content audit (thin pages, outdated info)
- [ ] Competitor backlink gap analysis
- [ ] Core Web Vitals review (when data available)
- [ ] Schema markup validation

---

## TOOLS & RESOURCES

### Scripts Available
- `node scripts/build-pages.mjs` - Regenerates all pages, sitemap, robots.txt
- `node tests/seo-audit.mjs` - Validates all 61 HTML files
- `node tests/e2e.mjs` - Playwright E2E tests (visual, performance)
- `.github/workflows/indexnow.yml` - Auto IndexNow on push

### External Tools Needed
- **Google Search Console** (owner access required)
- **Bing Webmaster Tools** (needs setup)
- **Ahrefs/Semrush** (for competitor gap analysis - optional)
- **PageSpeed Insights** (Core Web Vitals monitoring)

---

## IMMEDIATE NEXT STEPS (Owner Action Required)

1. **Sign into GSC** → URL Inspection → Request Indexing for 15 priority URLs
2. **Set up Bing Webmaster Tools** → Import from GSC → Submit sitemap
3. **Grant `workflow` scope to `gh`** → Push IndexNow workflow
4. **Monitor** → Check GSC daily for indexing progress

---

*Generated: 2026-12-19*  
*Based on GSC data as of 2026-12-18*  
*Next Review: 2026-12-26*
