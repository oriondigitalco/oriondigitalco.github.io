# ORION.DIGITAL — Complete Site Audit & Page Inventory

**Total HTML Files:** `64` (`63` indexable URLs in `sitemap.xml` + `404.html`)
**SEO Audit Script (`tests/seo-audit.mjs`):** `0` issues across all `64` HTML files.

## 1. Architecture & Indexation Inventory
| Group | Count | Canonical Pattern | Language / Locale | Status |
| :--- | :--- | :--- | :--- | :--- |
| Global Core Pages (`index`, `about`, `services`, `portfolio`, `contact`, `privacy`, `terms`) | 7 | Self-referencing HTTPS | `en` / `en_GB` | Indexable, Verified |
| Utility (`404.html`) | 1 | Self-referencing HTTPS | `en` / `en_GB` | `noindex, follow` |
| Country Market Hubs (`/united-kingdom/`, `/usa/`, `/australia/`, `/new-zealand/`, `/uae/`, `/saudi-arabia/`, `/oman/`) | 7 | Self-referencing HTTPS | `en-GB`, `en-US`, `en-AU`, `en-NZ`, `en-AE`, `en-SA`, `en-OM` | Indexable, Verified |
| Service Pillar Hubs (4 global + 3 regional NZ) | 7 | Self-referencing HTTPS | `en` (global) / `en-NZ` (NZ hubs) | Indexable, Verified |
| Industry Hubs (`builders-trades-nz`, `real-estate-marketing`, `ecommerce-brands-nz`, `hospitality-local-services-nz`, `cleaning-services-marketing`, `furniture-interiors-marketing`, `education-coaching-marketing`) | 7 | Self-referencing HTTPS | `en` / `en_GB` | Indexable, Enriched |
| Topical Insights (`/insights/` + 13 guides) | 14 | Self-referencing HTTPS | `en` / `en-NZ` (regional guides) | Indexable, Verified |
| Individual Service Pages (`/services/*.html`) | 15 | Self-referencing HTTPS | `en` / `en_GB` | Indexable, Verified |
| Portfolio Case Studies (`/portfolio/*.html`) | 6 | Self-referencing HTTPS | `en` / `en_GB` | Indexable, Verified |

## 2. Technical & On-Page Checks Verified
- **Single `<h1>` per page:** Verified on all `61` files.
- **Heading Hierarchy:** Zero heading-level skips (`h1 -> h2 -> h3`) across all `61` files.
- **Unique `<title>` & `<meta name="description">`:** Zero duplicates across all `61` files.
- **Structured Data (`application/ld+json`):** Valid JSON-LD (`Organization`, `ProfessionalService`, `WebSite`, `WebPage`, `Service`, `OfferCatalog`, `FAQPage`, `HowTo`, `Article`, `BreadcrumbList`) with zero fabricated reviews or physical addresses.
- **Invisible Currency Detection:** `assets/js/currency.js` runs asynchronously with session Geo-IP caching (`sessionStorage`), 24-hour exchange-rate caching (`localStorage`), zero visible UI controls, and clean `USD` fallback.
- **Remaining Operational Gap:** `businessEmail` and `whatsappNumber` in `assets/js/config.js` remain empty pending owner confirmation.
