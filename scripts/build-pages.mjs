import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUILD_DATE = new Date().toISOString().slice(0, 10);
const SITE_URL = "https://oriondigitalco.github.io";
const OG_IMAGE = `${SITE_URL}/assets/images/og-cover.png`;

function loadGlobalScript(relPath) {
  const code = fs.readFileSync(path.join(rootDir, relPath), "utf8");
  const context = { window: {}, globalThis: {} };
  context.globalThis = context;
  context.window = context;
  vm.runInNewContext(code, context);
  return context;
}

const servicesCtx = loadGlobalScript("assets/js/services-data.js");
const portfolioCtx = loadGlobalScript("assets/js/portfolio-data.js");

const SERVICES = servicesCtx.ORION_SERVICES;
const PORTFOLIO = portfolioCtx.ORION_PORTFOLIO;

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layout({
  prefix = "./",
  pagePath = "",
  title,
  description,
  activeNav = "",
  robots = "index, follow",
  lang = "en",
  ogLocale = "en_GB",
  defaultCurrency = "",
  geoRegion = "",
  geoPlacename = "",
  schemaJson = null,
  bodyHtml,
  includeServicesScripts = false,
}) {
  const canonicalUrl = `${SITE_URL}/${pagePath}`;
  const navItems = [
    { id: "home", label: "HOME", href: `${prefix}` },
    { id: "portfolio", label: "WORK", href: `${prefix}portfolio.html` },
    { id: "services", label: "SERVICES", href: `${prefix}services.html` },
    { id: "about", label: "ABOUT", href: `${prefix}about.html` },
    { id: "contact", label: "CONTACT", href: `${prefix}contact.html` },
  ];

  const schemaTag = schemaJson
    ? `<script type="application/ld+json">${JSON.stringify(schemaJson)}</script>`
    : "";

  const geoTags = geoRegion
    ? `\n  <meta name="geo.region" content="${esc(geoRegion)}">${geoPlacename ? `\n  <meta name="geo.placename" content="${esc(geoPlacename)}">` : ""}`
    : "";

  const bodyCurrencyAttr = defaultCurrency ? ` data-default-currency="${esc(defaultCurrency)}"` : "";

  return `<!DOCTYPE html>
<html lang="${esc(lang)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${esc(robots)}">${geoTags}
  <meta name="google-site-verification" content="SXlWFpTgsWYyiMwQF1o4yowxIzICVfzBjNR3PacFa1w">
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-R1SB0ET3B0"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-R1SB0ET3B0');
  </script>
  <meta name="theme-color" content="#000000">
  <link rel="canonical" href="${esc(canonicalUrl)}">
  <link rel="apple-touch-icon" href="${prefix}assets/images/logo/orion-logo.jpg">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${esc(ogLocale)}">
  <meta property="og:site_name" content="ORION.DIGITAL">
  <meta property="og:url" content="${esc(canonicalUrl)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="ORION.DIGITAL — Global Digital Marketing &amp; Creative Agency">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${OG_IMAGE}">
  <meta name="twitter:image:alt" content="ORION.DIGITAL — Global Digital Marketing &amp; Creative Agency">
  <link rel="icon" type="image/svg+xml" href="${prefix}assets/icons/favicon.svg">
  <link rel="icon" type="image/png" sizes="256x256" href="${prefix}assets/icons/favicon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap">
  <link rel="stylesheet" href="${prefix}assets/css/style.css">
  <link rel="stylesheet" href="${prefix}assets/css/responsive.css">
  <link rel="stylesheet" href="${prefix}assets/css/animations.css">
  ${schemaTag}
</head>
<body data-root-prefix="${prefix}"${bodyCurrencyAttr}>
  <a class="skip-link" href="#main-content">Skip to content</a>

  <div id="orion-cursor" class="custom-cursor" aria-hidden="true">
    <div class="custom-cursor__ring">
      <span class="custom-cursor__label"></span>
    </div>
  </div>

  <header class="site-header">
    <div class="container nav-inner">
      <a class="brand-mark" href="${prefix}" data-brand-logo aria-label="ORION.DIGITAL Home">
        <img class="brand-logo-img" src="${prefix}assets/icons/favicon.png" alt="" width="38" height="38">
        <span>ORION.DIGITAL</span>
      </a>

      <nav class="nav-links" aria-label="Primary Navigation">
        ${navItems
          .map(
            (n) =>
              `<a class="nav-link" href="${n.href}"${
                n.id === activeNav ? ' aria-current="page"' : ""
              }>${n.label}</a>`
          )
          .join("\n        ")}
      </nav>

      <div class="nav-actions">
        <a class="btn btn--sm btn--primary-light btn-magnetic btn--desktop-only" href="${prefix}contact.html">BOOK A FREE CONSULTATION</a>
        <button id="nav-toggle" class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Open navigation menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>
  </header>

  <div id="mobile-drawer" class="mobile-drawer" hidden>
    <nav aria-label="Mobile Navigation">
      <ul class="mobile-drawer__list">
        ${navItems
          .map(
            (n) =>
              `<li><a class="mobile-drawer__link" href="${n.href}">${n.label}</a></li>`
          )
          .join("\n        ")}
      </ul>
    </nav>
    <div>
      <a class="btn btn--primary-light" style="width: 100%;" href="${prefix}contact.html">BOOK A FREE CONSULTATION</a>
    </div>
  </div>

  <main id="main-content">
    ${bodyHtml}
  </main>

  <div id="package-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="package-modal-title" hidden>
    <div class="modal-dialog">
      <div class="modal-header">
        <div>
          <span class="eyebrow">Service Packages</span>
          <h2 id="package-modal-title" style="margin-top: 0.35rem;">Packages</h2>
        </div>
        <button id="package-modal-close" class="modal-close" type="button" aria-label="Close packages dialog">&times;</button>
      </div>
      <div id="package-modal-body"></div>
    </div>
  </div>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-hero">
        <span class="eyebrow">NEXT STEP</span>
        <h2 class="footer-hero__title" style="margin-top: 0.75rem;">YOU&rsquo;VE SEEN OUR WORK.<br>NOW LET&rsquo;S BUILD YOURS.</h2>
        <a class="btn btn--primary-light btn-magnetic" href="${prefix}contact.html">LET&rsquo;S MAKE SOMETHING GREAT.</a>
      </div>

      <div class="footer-bar">
        <div class="footer-inline-links">
          <a href="${prefix}">Home</a>
          <a href="${prefix}portfolio.html">Work</a>
          <a href="${prefix}services.html">Services</a>
          <a href="${prefix}about.html">About</a>
          <a href="${prefix}contact.html">Contact</a>
          <a href="${prefix}privacy.html">Privacy</a>
          <a href="${prefix}terms.html">Terms</a>
        </div>
        <div class="footer-inline-links" data-social-links></div>
      </div>

      <p style="font-size: 0.8125rem; color: var(--fg-muted); margin-bottom: 1.5rem;">
        ORION.DIGITAL &mdash; Independent Creative &amp; Digital Studio. Available for projects worldwide. &copy; <span data-current-year>2026</span>
      </p>
    </div>

    <div class="footer-wordmark" aria-hidden="true">ORION.DIGITAL</div>
  </footer>

  <script defer src="https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/ScrollTrigger.min.js"></script>
  <script defer src="${prefix}assets/js/config.js"></script>
  <script defer src="${prefix}assets/js/services-data.js"></script>
  <script defer src="${prefix}assets/js/currency.js"></script>
  ${includeServicesScripts ? `<script defer src="${prefix}assets/js/services.js"></script>` : ""}
  <script defer src="${prefix}assets/js/main.js"></script>
  <script defer src="${prefix}assets/js/animations.js"></script>
</body>
</html>
`;
}

// 1. about.html
fs.writeFileSync(
  path.join(rootDir, "about.html"),
  layout({
    pagePath: "about.html",
    title: "About ORION.DIGITAL | Global Digital Studio",
    description: "Learn about ORION.DIGITAL, an independent global digital marketing and creative studio with 5+ years experience serving ambitious businesses worldwide.",
    activeNav: "about",
    schemaJson: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "AboutPage",
          "name": "About ORION.DIGITAL",
          "url": `${SITE_URL}/about.html`,
          "inLanguage": "en",
          "mainEntity": {
            "@type": "ProfessionalService",
            "name": "ORION.DIGITAL",
            "url": `${SITE_URL}/`,
            "logo": OG_IMAGE,
            "sameAs": ["https://www.instagram.com/oriondigital.co/", "https://www.pinterest.com/oriondigitalco/", "https://www.linkedin.com/in/orion-digital/", "https://www.behance.net/oriondigital6", "https://medium.com/@connectwithoriondigital", "https://www.reddit.com/user/oriondigitalco/", "https://www.tumblr.com/oriondigitalco", "https://github.com/oriondigitalco", "https://www.sortlist.com/agency/orion-digital-5", "https://www.facebook.com/profile.php?id=61597814048600", "https://www.linkedin.com/company/oriondigitalco/"],
            "email": "connectwithoriondigital@gmail.com",
            "areaServed": [
              { "@type": "Country", "name": "United Kingdom" },
              { "@type": "Country", "name": "United States" },
              { "@type": "Country", "name": "Australia" },
              { "@type": "Country", "name": "New Zealand" },
              { "@type": "Country", "name": "United Arab Emirates" },
              { "@type": "Country", "name": "Saudi Arabia" },
              { "@type": "Country", "name": "Oman" },
              { "@type": "Country", "name": "Singapore" },
              { "@type": "Place", "name": "Worldwide" }
            ],
            "description": "Independent global creative and digital marketing studio with over 5 years of experience serving ambitious businesses worldwide with SEO, social media management, paid advertising, branding, and web development."
          }
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE_URL}/` },
            { "@type": "ListItem", "position": 2, "name": "About", "item": `${SITE_URL}/about.html` }
          ]
        }
      ]
    },
    bodyHtml: `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="./">Home</a> <span aria-hidden="true">/</span> <span>About</span>
        </nav>
        <span class="eyebrow">ABOUT THE STUDIO</span>
        <h1 class="section-title" style="margin-top: 0.75rem;">NOT JUST AN AGENCY.<br>YOUR DIGITAL GROWTH PARTNER.</h1>
        <p class="section-lead" style="margin-top: 1rem;">
          ORION.DIGITAL is an independent creative and digital marketing studio helping businesses build stronger identities, reach the right audiences and achieve meaningful growth.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container editorial-split">
        <div>
          <span class="eyebrow">OUR PHILOSOPHY</span>
          <h2 class="section-title" style="margin-top: 0.75rem; margin-bottom: 1.25rem;">Strategy, design, content and technology.</h2>
          <p style="margin-bottom: 1rem; color: var(--fg-muted);">
            We combine strategy, design, content and technology to deliver premium digital experiences without unnecessary agency costs.
          </p>
          <p style="color: var(--fg-muted);">
            With over five years of professional experience across social media management, content creation, digital marketing and creative design, we collaborate remotely with ambitious startups and businesses worldwide.
          </p>
        </div>
        <div class="pillar-grid">
          <div class="pillar-card">
            <h3>Core Expertise</h3>
            <p style="color: var(--fg-muted);">Social media management, SEO optimisation, paid campaigns, branding, video editing, and web development for ambitious brands worldwide.</p>
          </div>
          <div class="pillar-card">
            <h3>100% Client Ownership</h3>
            <p style="color: var(--fg-muted);">Clients retain full administrative ownership of all ad accounts, domains, hosting, and final design source files.</p>
          </div>
          <div class="pillar-card">
            <h3>Transparent Reporting</h3>
            <p style="color: var(--fg-muted);">Clear scope boundaries, honest metric reporting grounded in real analytics, and direct collaboration.</p>
          </div>
          <div class="pillar-card">
            <h3>Modular Packages</h3>
            <p style="color: var(--fg-muted);">Basic, Standard, and Premium tiers with transparent USD base pricing and automatic local currency conversion.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container editorial-split">
        <div>
          <span class="eyebrow">FOUNDER &amp; EDITORIAL STANDARDS (E-E-A-T)</span>
          <h2 class="section-title" style="margin-top: 0.75rem; margin-bottom: 1.25rem;">Led by Strategy, Built Without Agency Bloat.</h2>
          <p style="margin-bottom: 1rem; color: var(--fg-muted);">
            Founded and led by <strong>Saqlain</strong> (Founder &amp; Digital Strategist), ORION.DIGITAL brings over five years of hands-on execution across organic social growth, technical SEO, paid search, and brand design.
          </p>
          <p style="color: var(--fg-muted);">
            Every strategy, case study, and cost guide published on ORION.DIGITAL follows strict editorial standards: verified portfolio metrics only, zero fabricated testimonials, and written scope confirmation prior to kickoff.
          </p>
        </div>
        <div class="pillar-grid">
          <div class="pillar-card">
            <h3>Proven Case Studies</h3>
            <p style="color: var(--fg-muted); margin-bottom: 0.75rem;">Scaled DataWithDeepankar (60 &rarr; 7,000+ followers, 2.5M+ reach) and Workingment (18,000+ followers, 2M+ reach).</p>
            <a class="btn btn--sm btn--outline-light" href="./portfolio.html">Explore Case Studies</a>
          </div>
          <div class="pillar-card">
            <h3>International Delivery</h3>
            <p style="color: var(--fg-muted); margin-bottom: 0.75rem;">Serving clients remotely across the <a href="./united-kingdom/">UK</a>, <a href="./usa/">USA</a>, <a href="./australia/">Australia</a>, <a href="./new-zealand/">New Zealand</a>, <a href="./singapore/">Singapore</a>, <a href="./uae/">UAE</a>, <a href="./saudi-arabia/">Saudi Arabia</a>, and <a href="./oman/">Oman</a>.</p>
            <a class="btn btn--sm btn--primary-light" href="./contact.html">Book Free Consultation</a>
          </div>
        </div>
      </div>
    </section>
    `,
  })
);

// 2. services.html
fs.writeFileSync(
  path.join(rootDir, "services.html"),
  layout({
    pagePath: "services.html",
    title: "Digital Marketing Agency Pricing & 15 Packages | ORION",
    description: "Transparent digital marketing agency pricing, SEO fees, Google & Meta Ads packages, and web design rates from $10 USD (auto-converted to local currency).",
    activeNav: "services",
    includeServicesScripts: true,
    schemaJson: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "name": "ORION.DIGITAL Services & Packages",
          "url": `${SITE_URL}/services.html`,
          "inLanguage": "en",
          "description": "15 modular digital marketing, SEO optimisation, branding, video editing, and web development services for international businesses."
        },
        {
          "@type": "OfferCatalog",
          "name": "ORION.DIGITAL Service Catalogue",
          "itemListElement": SERVICES.map((s) => ({
            "@type": "Offer",
            "priceCurrency": "USD",
            "price": String(s.startingPrice),
            "itemOffered": { "@type": "Service", "name": s.title, "url": `${SITE_URL}/services/${s.slug}.html` }
          }))
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE_URL}/` },
            { "@type": "ListItem", "position": 2, "name": "Services", "item": `${SITE_URL}/services.html` }
          ]
        }
      ]
    },
    bodyHtml: `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="./">Home</a> <span aria-hidden="true">/</span> <span>Services</span>
        </nav>
        <span class="eyebrow">SERVICE CATALOGUE</span>
        <h1 class="section-title" style="margin-top: 0.75rem;">EVERYTHING YOUR BRAND<br>NEEDS TO GROW.</h1>
        <p class="section-lead" style="margin-top: 1rem;">
          Search and filter across all 15 services. Every service includes Basic, Standard, and Premium tiers with multi-currency display.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="marketplace-controls">
          <div class="search-row">
            <div class="search-box">
              <svg class="search-box__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <label class="sr-only" for="service-search">Search services</label>
              <input id="service-search" class="search-box__input" type="search" placeholder="Search services (e.g., SEO, Reels, Logo, Ads)...">
            </div>
            <p id="services-count" class="eyebrow" aria-live="polite">Showing 15 of 15 services</p>
          </div>
          <div id="service-filters" class="filter-pills" role="group" aria-label="Filter services by category"></div>
        </div>

        <h2 class="sr-only">All 15 Digital Marketing &amp; Creative Services</h2>
        <div id="services-grid" class="services-grid">
          ${SERVICES.map(
            (s) => `
          <article class="service-card">
            <div class="service-card__media"><img src="./${s.thumbnail}" alt="${esc(s.title)} — ORION.DIGITAL Service" width="800" height="500" loading="lazy"></div>
            <div class="service-card__body">
              <div class="service-card__meta"><span>${esc(s.category)}</span><span>${esc(s.deliveryTime)}</span></div>
              <h3 class="service-card__title">${esc(s.title)}</h3>
              <p class="service-card__desc">${esc(s.shortDescription)}</p>
              <div class="service-card__price-row"><span class="eyebrow">Starting at</span><span class="service-card__price" data-price-usd="${s.startingPrice}" data-price-suffix="*">$${s.startingPrice}*</span></div>
              <div class="service-card__actions">
                <a class="btn btn--sm btn--outline-light" href="./services/${s.slug}.html">View Details</a>
                <button class="btn btn--sm btn--outline-light" type="button" data-open-packages="${esc(s.slug)}">View Packages</button>
                <a class="btn btn--sm btn--primary-light btn--full" href="./contact.html?service=${encodeURIComponent(s.title)}">Order / Enquire</a>
              </div>
            </div>
          </article>`
          ).join("")}
        </div>
        <div id="services-empty" class="empty-state" hidden>No services match your current search or category filter.</div>
        <p class="metrics-footnote" data-pricing-footnote>
          Prices are displayed in your selected currency for convenience. Final pricing depends on project scope, requirements and agreed deliverables. Advertising budgets, hosting, domains and third-party tools are billed separately.
        </p>
      </div>
    </section>
    `,
  })
);

// 3. portfolio.html
fs.writeFileSync(
  path.join(rootDir, "portfolio.html"),
  layout({
    pagePath: "portfolio.html",
    title: "Selected Work & Case Studies | ORION.DIGITAL",
    description: "Explore ORION.DIGITAL case studies across education, tech, retail, and creative brands—showcasing SEO, social media growth, and high-impact design.",
    activeNav: "portfolio",
    schemaJson: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "name": "Selected Work & Case Studies | ORION.DIGITAL",
          "url": `${SITE_URL}/portfolio.html`,
          "inLanguage": "en"
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE_URL}/` },
            { "@type": "ListItem", "position": 2, "name": "Work", "item": `${SITE_URL}/portfolio.html` }
          ]
        }
      ]
    },
    bodyHtml: `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="./">Home</a> <span aria-hidden="true">/</span> <span>Work</span>
        </nav>
        <span class="eyebrow">SELECTED WORK</span>
        <h1 class="section-title" style="margin-top: 0.75rem;">GOOD WORK.<br>REAL IMPACT.</h1>
        <p class="section-lead" style="margin-top: 1rem;">
          A closer look at our strategy, creative production, and social media execution across industries.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="portfolio-grid">
          ${PORTFOLIO.map(
            (p) => `
          <article class="portfolio-card">
            <div class="portfolio-card__media">
              <img src="./${p.thumbnail}" alt="${esc(p.title)} case study" width="960" height="600" loading="lazy">
            </div>
            <div class="portfolio-card__body">
              <span class="portfolio-card__industry">${esc(p.industry)}</span>
              <h2 class="portfolio-card__title">${esc(p.title)}</h2>
              <p style="color: var(--fg-muted);">${esc(p.summary)}</p>
              <div class="tag-list">
                ${p.services.map((sv) => `<span class="tag">${esc(sv)}</span>`).join("")}
              </div>
              ${
                p.hasSuppliedResults
                  ? `<div class="portfolio-card__results">${p.results
                      .map((r) => `<span>${esc(r.value)}</span>`)
                      .join("")}</div>`
                  : ""
              }
              <a class="btn btn--sm btn--primary-light" href="./portfolio/${p.slug}.html">View Case Study</a>
            </div>
          </article>`
          ).join("")}
        </div>
        <p class="metrics-footnote">
          * Metrics reflect client-reported campaign results for the active engagement period. Outcomes vary by industry, budget, and market conditions.
        </p>
      </div>
    </section>
    `,
  })
);

// 4. contact.html
fs.writeFileSync(
  path.join(rootDir, "contact.html"),
  layout({
    pagePath: "contact.html",
    title: "Book a Free Marketing Consultation | ORION.DIGITAL",
    description: "Book a free strategy consultation with ORION.DIGITAL. Serving ambitious businesses worldwide with SEO, Google & Meta Ads, social media, and web design.",
    activeNav: "contact",
    schemaJson: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "ContactPage",
          "name": "Contact ORION.DIGITAL",
          "url": `${SITE_URL}/contact.html`,
          "inLanguage": "en"
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE_URL}/` },
            { "@type": "ListItem", "position": 2, "name": "Contact", "item": `${SITE_URL}/contact.html` }
          ]
        }
      ]
    },
    bodyHtml: `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="./">Home</a> <span aria-hidden="true">/</span> <span>Contact</span>
        </nav>
        <span class="eyebrow">ENQUIRIES &amp; CONSULTATIONS &middot; GLOBAL REMOTE STUDIO</span>
        <h1 class="section-title" style="margin-top: 0.75rem;">BOOK A FREE CONSULTATION.</h1>
        <p class="section-lead" style="margin-top: 1rem;">
          Complete the project brief below to prepare a structured consultation request for our team.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container contact-layout">
        <div>
          <span class="eyebrow">DIRECT ENQUIRY WORKFLOW</span>
          <h2 class="section-title" style="margin-top: 0.75rem; margin-bottom: 1.25rem;">Send a project brief.</h2>
          <p class="section-lead" style="margin-bottom: 1.5rem;">
            Partnering with ambitious businesses across the UK, USA, Australia, New Zealand, Singapore, UAE, Saudi Arabia, Oman, and worldwide.
          </p>
          <div class="pillar-card" style="margin-top: 1.5rem;">
            <h3>Transparent Billing &amp; Ownership</h3>
            <p style="color: var(--fg-muted);">Paid advertising budgets, domain registration, web hosting, and paid third-party software subscriptions are billed separately so you retain 100% direct ownership. Display prices adjust to your selected currency (USD base).</p>
          </div>
        </div>

        <form id="enquiry-form" class="contact-form" novalidate>
          <div class="form-field">
            <label class="form-label" for="enquiry-name">Full Name *</label>
            <input id="enquiry-name" class="form-control" type="text" name="name" required autocomplete="name" aria-describedby="enquiry-name-error">
            <span id="enquiry-name-error" class="form-error" role="alert"></span>
          </div>

          <div class="form-field">
            <label class="form-label" for="enquiry-email">Email Address *</label>
            <input id="enquiry-email" class="form-control" type="email" name="email" required autocomplete="email" aria-describedby="enquiry-email-error">
            <span id="enquiry-email-error" class="form-error" role="alert"></span>
          </div>

          <div class="form-field">
            <label class="form-label" for="enquiry-business">Business Name</label>
            <input id="enquiry-business" class="form-control" type="text" name="business" autocomplete="organization">
          </div>

          <div class="form-field">
            <label class="form-label" for="enquiry-website">Business Website URL</label>
            <input id="enquiry-website" class="form-control" type="url" name="website" placeholder="https://yourbusiness.com" autocomplete="url">
          </div>

          <div hidden aria-hidden="true">
            <label for="enquiry-honeypot">Leave this empty</label>
            <input id="enquiry-honeypot" type="text" name="company_url" tabindex="-1" autocomplete="off">
          </div>

          <div class="form-field">
            <label class="form-label" for="enquiry-country">City / Country *</label>
            <input id="enquiry-country" class="form-control" type="text" name="country" placeholder="e.g., London, UK / Dubai, UAE / Sydney, Australia" required aria-describedby="enquiry-country-error">
            <span id="enquiry-country-error" class="form-error" role="alert"></span>
          </div>

          <div class="form-field">
            <label class="form-label" for="enquiry-service">Required Service *</label>
            <select id="enquiry-service" class="form-control" name="service" required aria-describedby="enquiry-service-error">
              <option value="">Select a service...</option>
            </select>
            <span id="enquiry-service-error" class="form-error" role="alert"></span>
          </div>

          <div class="form-field">
            <label class="form-label" for="enquiry-package">Selected Package</label>
            <select id="enquiry-package" class="form-control" name="package">
              <option value="Undecided">Undecided / Recommend for me</option>
              <option value="BASIC">BASIC &mdash; Essential Solution</option>
              <option value="STANDARD">STANDARD &mdash; Growth Solution</option>
              <option value="PREMIUM">PREMIUM &mdash; Complete Solution</option>
            </select>
          </div>

          <div class="form-field form-field--full">
            <label class="form-label" for="enquiry-budget">Estimated Project Budget</label>
            <select id="enquiry-budget" class="form-control" name="budget">
              <option value="Under $100">Under $100</option>
              <option value="$100 - $300">$100 &ndash; $300</option>
              <option value="$300 - $800">$300 &ndash; $800</option>
              <option value="$800+">$800+</option>
            </select>
          </div>

          <div class="form-field form-field--full">
            <label class="form-label" for="enquiry-description">Project Description *</label>
            <textarea id="enquiry-description" class="form-control" name="description" required placeholder="Tell us about your brand, goals, timeline, and links..." aria-describedby="enquiry-description-error"></textarea>
            <span id="enquiry-description-error" class="form-error" role="alert"></span>
          </div>

          <div class="form-field form-field--full">
            <button class="btn btn--primary-light btn-magnetic" type="submit">Send Project Enquiry</button>
            <p id="enquiry-send-status" class="form-status" role="status" aria-live="polite" hidden></p>
          </div>

          <div id="enquiry-output" class="enquiry-output" hidden>
            <p id="dispatch-status-note" class="config-notice"></p>
            <pre id="enquiry-preview" class="enquiry-preview"></pre>
            <div class="enquiry-dispatch-actions">
              <a id="dispatch-email" class="btn btn--sm btn--primary-light" href="#">Send via Email</a>
              <a id="dispatch-whatsapp" class="btn btn--sm btn--outline-light" href="#">Send via WhatsApp</a>
              <button id="copy-enquiry" class="btn btn--sm btn--outline-light" type="button">Copy Formatted Enquiry</button>
            </div>
          </div>
        </form>
      </div>
    </section>
    `,
  })
);

// 5. privacy.html
fs.writeFileSync(
  path.join(rootDir, "privacy.html"),
  layout({
    pagePath: "privacy.html",
    title: "Privacy Policy & Client Data Protection | ORION.DIGITAL",
    description: "Privacy policy explaining how ORION.DIGITAL handles website visits, consultation briefs, analytics, and client data protection worldwide.",
    bodyHtml: `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="./">Home</a> <span>/</span> <span>Privacy Policy</span></nav>
        <h1 class="section-title">Privacy Policy</h1>
        <p class="section-lead" style="margin-top: 0.75rem;">Effective Date: December 2026 &middot; ORION.DIGITAL</p>
      </div>
    </section>
    <section class="section">
      <div class="container" style="max-width: 76ch;">
        <h2 style="margin-bottom: 0.75rem;">1. Privacy-First Architecture</h2>
        <p style="margin-bottom: 1.5rem; color: var(--fg-muted);">ORION.DIGITAL operates a privacy-first website. We do not collect payment card details on this site, do not sell visitor data, and do not deploy invasive third-party behavioural trackers.</p>
        <h2 style="margin-bottom: 0.75rem;">2. Enquiry Brief Processing</h2>
        <p style="margin-bottom: 1.5rem; color: var(--fg-muted);">Information entered into the consultation brief form is processed directly in your browser to format a structured message that you choose to copy or send to our studio.</p>
        <h2 style="margin-bottom: 0.75rem;">3. Client Confidentiality</h2>
        <p style="color: var(--fg-muted);">Project briefs, brand assets, analytics access, and campaign strategies shared during active client engagements are treated as confidential and used solely to deliver agreed services.</p>
      </div>
    </section>
    `,
  })
);

// 6. terms.html
fs.writeFileSync(
  path.join(rootDir, "terms.html"),
  layout({
    pagePath: "terms.html",
    title: "Terms of Service & Client Ownership Policy | ORION.DIGITAL",
    description: "Service terms, written scope confirmation, transparent multi-currency pricing, third-party ad spend billing, and 100% client asset ownership at ORION.DIGITAL.",
    bodyHtml: `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="./">Home</a> <span>/</span> <span>Terms of Service</span></nav>
        <h1 class="section-title">Terms of Service</h1>
        <p class="section-lead" style="margin-top: 0.75rem;">Effective Date: December 2026 &middot; ORION.DIGITAL</p>
      </div>
    </section>
    <section class="section">
      <div class="container" style="max-width: 76ch;">
        <h2 style="margin-bottom: 0.75rem;">1. Pricing &amp; Written Scope</h2>
        <p style="margin-bottom: 1.5rem; color: var(--fg-muted);">Listed package prices represent starting rates in US Dollars ($) with indicative local currency conversion available for convenience. Exact deliverables, timelines, and milestones are confirmed in writing prior to project kickoff.</p>
        <h2 style="margin-bottom: 0.75rem;">2. Third-Party Expenses &amp; Client Ownership</h2>
        <p style="margin-bottom: 1.5rem; color: var(--fg-muted);">Paid advertising budgets, domain registrations, web hosting, and third-party software subscriptions are billed directly to the client so you retain 100% ownership of your accounts and assets.</p>
        <h2 style="margin-bottom: 0.75rem;">3. Performance &amp; Revisions</h2>
        <p style="color: var(--fg-muted);">Each package includes structured revision rounds as specified. Because digital growth depends on market dynamics, platform algorithms, and ad budgets, ORION.DIGITAL reports real analytics transparently without guaranteeing specific follower counts, rankings, or ROAS.</p>
      </div>
    </section>
    `,
  })
);

// 7. 404.html
fs.writeFileSync(
  path.join(rootDir, "404.html"),
  layout({
    pagePath: "404.html",
    robots: "noindex, follow",
    title: "Page Not Found (404) | ORION.DIGITAL",
    description: "The page you requested could not be found on ORION.DIGITAL. Return to the homepage or explore our digital marketing and creative services.",
    bodyHtml: `
    <section class="section" style="min-height: 60vh; display: flex; align-items: center;">
      <div class="container">
        <span class="eyebrow">ERROR 404</span>
        <h1 class="hero__title" style="margin-top: 0.75rem;">Page Not Found.</h1>
        <p class="hero__sub" style="margin-inline: 0;">The page you requested may have moved or does not exist.</p>
        <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 2rem;">
          <a class="btn btn--primary-light" href="./">Back to Home</a>
          <a class="btn btn--outline-light" href="./services.html">Browse Services</a>
        </div>
      </div>
    </section>
    `,
  })
);

// 8. Individual Service Pages
const servicesOutDir = path.join(rootDir, "services");
fs.mkdirSync(servicesOutDir, { recursive: true });

for (const s of SERVICES) {
  const related = SERVICES.filter((other) => s.relatedSlugs.includes(other.slug));
  const svcPagePath = `services/${s.slug}.html`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: s.title,
        description: s.shortDescription,
        url: `${SITE_URL}/${svcPagePath}`,
        inLanguage: "en",
        provider: { "@type": "ProfessionalService", name: "ORION.DIGITAL", url: `${SITE_URL}/` },
        areaServed: [
          { "@type": "Country", name: "United Kingdom" },
          { "@type": "Country", name: "United States" },
          { "@type": "Country", name: "Australia" },
          { "@type": "Country", name: "New Zealand" },
          { "@type": "Country", name: "United Arab Emirates" },
          { "@type": "Country", name: "Saudi Arabia" },
          { "@type": "Country", name: "Oman" },
          { "@type": "Place", name: "Worldwide" }
        ],
        offers: {
          "@type": "Offer",
          priceCurrency: "USD",
          price: String(s.startingPrice),
          availability: "https://schema.org/InStock"
        }
      },
      ...(Array.isArray(s.faqs) && s.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: s.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a }
              }))
            }
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services.html` },
          { "@type": "ListItem", position: 3, name: s.title, item: `${SITE_URL}/${svcPagePath}` }
        ]
      }
    ]
  };
  const pkgs = ["basic", "standard", "premium"].map((k) => s.packages[k]);

  fs.writeFileSync(
    path.join(servicesOutDir, `${s.slug}.html`),
    layout({
      prefix: "../",
      pagePath: svcPagePath,
      title: s.metaTitle,
      description: s.metaDescription,
      activeNav: "services",
      includeServicesScripts: true,
      schemaJson: schema,
      bodyHtml: `
      <section class="page-hero">
        <div class="container editorial-split" style="align-items: center;">
          <div>
            <nav class="breadcrumb" aria-label="Breadcrumb">
              <a href="../">Home</a> <span>/</span> <a href="../services.html">Services</a> <span>/</span> <span>${esc(s.title)}</span>
            </nav>
            <span class="eyebrow">${esc(s.category)} &middot; <span data-price-usd="${s.startingPrice}" data-price-prefix="Starting at " data-price-suffix="*">Starting at $${s.startingPrice}*</span></span>
            <h1 class="section-title" style="margin-top: 0.75rem;">${esc(s.title)}</h1>
            <p class="section-lead" style="margin-top: 1rem;">${esc(s.overview)}</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.75rem;">
              <a class="btn btn--primary-light" href="../contact.html?service=${encodeURIComponent(s.title)}">Book a Free Consultation</a>
              <a class="btn btn--outline-light" href="#packages">Compare Packages</a>
            </div>
          </div>
          <div>
            <img src="../${s.thumbnail}" alt="${esc(s.title)} liquid glass visual" width="800" height="500" style="border: 1px solid var(--border);">
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container editorial-split">
          <div>
            <h2 style="font-size: 1.65rem; margin-bottom: 1rem;">Key Benefits</h2>
            <ul style="display: flex; flex-direction: column; gap: 0.65rem; margin-bottom: 2rem; color: var(--fg-muted);">
              ${s.benefits.map((b) => `<li>&mdash; ${esc(b)}</li>`).join("")}
            </ul>
            <h2 style="font-size: 1.65rem; margin-bottom: 1rem;">Detailed Deliverables</h2>
            <ul style="display: flex; flex-direction: column; gap: 0.65rem; color: var(--fg-muted);">
              ${s.deliverables.map((d) => `<li>&mdash; ${esc(d)}</li>`).join("")}
            </ul>
          </div>
          <div class="pillar-grid" style="grid-template-columns: 1fr;">
            <div class="pillar-card">
              <h3>Who This Service Is For</h3>
              <ul style="margin-top: 0.5rem; display: flex; flex-direction: column; gap: 0.4rem; color: var(--fg-muted);">
                ${s.whoItIsFor.map((w) => `<li>&bull; ${esc(w)}</li>`).join("")}
              </ul>
            </div>
            <div class="pillar-card">
              <h3>Work Process &amp; Delivery</h3>
              <p style="color: var(--fg-muted);"><strong>Typical Turnaround:</strong> ${esc(s.deliveryTime)}</p>
              <p style="margin-top: 0.5rem; color: var(--fg-muted);">Discover &rarr; Strategise &rarr; Create &rarr; Launch &rarr; Optimise</p>
            </div>
            <div class="pillar-card">
              <h3>Revision Policy</h3>
              <p style="color: var(--fg-muted);">${esc(s.revisionPolicy)}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="packages" class="section">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">PACKAGES &amp; PRICING</span>
            <h2 class="section-title">Choose your ${esc(s.title)} tier.</h2>
          </div>

          <div class="package-switcher" role="tablist" aria-label="Highlight package tier" data-pkg-switcher>
            <button class="package-tab" type="button" role="tab" aria-selected="false" data-pkg-tab="basic">Basic</button>
            <button class="package-tab is-active" type="button" role="tab" aria-selected="true" data-pkg-tab="standard">Standard</button>
            <button class="package-tab" type="button" role="tab" aria-selected="false" data-pkg-tab="premium">Premium</button>
          </div>

          <div class="packages-grid">
            ${pkgs
              .map(
                (pkg, idx) => `
            <div class="package-card${idx === 1 ? " package-card--featured" : ""}" data-pkg-panel="${pkg.tier.toLowerCase()}">
              <div class="package-card__tier">${esc(pkg.tier)} &mdash; ${esc(pkg.name)}</div>
              <div class="package-card__price" data-price-usd="${pkg.price}" data-price-suffix="*">$${pkg.price}*</div>
              <div class="package-card__meta">${esc(pkg.deliveryTime)} &middot; ${esc(pkg.revisions)}</div>
              <p style="font-size: 0.9375rem; font-weight: 500;">${esc(pkg.deliverables)}</p>
              <ul class="package-card__list" style="color: var(--fg-muted);">
                ${pkg.features.map((f) => `<li>&mdash; ${esc(f)}</li>`).join("")}
              </ul>
              <a class="btn ${idx === 1 ? "btn--primary-light" : "btn--outline-light"}" href="../contact.html?service=${encodeURIComponent(s.title)}&package=${encodeURIComponent(pkg.tier)}">Order / Enquire ${esc(pkg.tier)}</a>
            </div>`
              )
              .join("")}
          </div>

          <div class="table-wrap" style="margin-top: 2.5rem;">
            <table class="comparison-table">
              <thead>
                <tr>
                  <th>Comparison</th>
                  <th>BASIC (<span data-price-usd="${s.packages.basic.price}" data-price-suffix="*">$${s.packages.basic.price}*</span>)</th>
                  <th>STANDARD (<span data-price-usd="${s.packages.standard.price}" data-price-suffix="*">$${s.packages.standard.price}*</span>)</th>
                  <th>PREMIUM (<span data-price-usd="${s.packages.premium.price}" data-price-suffix="*">$${s.packages.premium.price}*</span>)</th>
                </tr>
              </thead>
              <tbody>
                <tr><td><strong>Scope</strong></td><td>${esc(s.packages.basic.deliverables)}</td><td>${esc(s.packages.standard.deliverables)}</td><td>${esc(s.packages.premium.deliverables)}</td></tr>
                <tr><td><strong>Delivery</strong></td><td>${esc(s.packages.basic.deliveryTime)}</td><td>${esc(s.packages.standard.deliveryTime)}</td><td>${esc(s.packages.premium.deliveryTime)}</td></tr>
                <tr><td><strong>Revisions</strong></td><td>${esc(s.packages.basic.revisions)}</td><td>${esc(s.packages.standard.revisions)}</td><td>${esc(s.packages.premium.revisions)}</td></tr>
              </tbody>
            </table>
          </div>
          <p class="metrics-footnote" data-pricing-footnote>Prices are displayed in your selected currency for convenience. Final pricing depends on project scope, requirements and agreed deliverables. ${esc(s.expenseNote)}</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <h2 style="font-size: 1.75rem; margin-bottom: 1.5rem;">Service FAQs</h2>
          <div class="faq-list">
            ${s.faqs
              .map(
                (f, i) => `
            <div class="faq-item">
              <button class="faq-trigger" type="button" aria-expanded="false" aria-controls="sfaq-${i}">
                <span>${esc(f.q)}</span><span class="faq-icon" aria-hidden="true">+</span>
              </button>
              <div id="sfaq-${i}" class="faq-panel" hidden>${esc(f.a)}</div>
            </div>`
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header section-header--split">
            <div><span class="eyebrow">RELATED SERVICES</span><h2 style="font-size: 2rem;">Complementary solutions.</h2></div>
            <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
              <a class="btn btn--outline-light" href="../portfolio.html">Case Studies</a>
              <a class="btn btn--outline-light" href="../services.html">All 15 Services</a>
            </div>
          </div>
          <div class="services-grid">
            ${related
              .map(
                (r) => `
            <article class="service-card">
              <div class="service-card__media"><img src="../${r.thumbnail}" alt="${esc(r.title)}" width="800" height="500" loading="lazy"></div>
              <div class="service-card__body">
                <div class="service-card__meta"><span>${esc(r.category)}</span><span data-price-usd="${r.startingPrice}" data-price-prefix="From " data-price-suffix="*">From $${r.startingPrice}*</span></div>
                <h3 class="service-card__title">${esc(r.title)}</h3>
                <p class="service-card__desc">${esc(r.shortDescription)}</p>
                <a class="btn btn--sm btn--primary-light" href="./${r.slug}.html">View Details</a>
              </div>
            </article>`
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <span class="eyebrow">GLOBAL DELIVERY &amp; INSIGHTS</span>
          <h2 style="font-size: 1.5rem; margin: 0.5rem 0 1rem;">Remote execution across primary markets.</h2>
          <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
            <a class="btn btn--sm btn--outline-light" href="../united-kingdom/">United Kingdom</a>
            <a class="btn btn--sm btn--outline-light" href="../usa/">United States</a>
            <a class="btn btn--sm btn--outline-light" href="../australia/">Australia</a>
            <a class="btn btn--sm btn--outline-light" href="../new-zealand/">New Zealand</a>
            <a class="btn btn--sm btn--outline-light" href="../singapore/">Singapore</a>
            <a class="btn btn--sm btn--outline-light" href="../uae/">UAE</a>
            <a class="btn btn--sm btn--outline-light" href="../saudi-arabia/">Saudi Arabia</a>
            <a class="btn btn--sm btn--outline-light" href="../oman/">Oman</a>
            <a class="btn btn--sm btn--outline-light" href="../insights/">Marketing Insights</a>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container editorial-split">
          <div>
            <span class="eyebrow">EXECUTION METHODOLOGY</span>
            <h2 style="font-size: 1.65rem; margin: 0.5rem 0 1rem;">How we turn industry demand into pipeline.</h2>
            <p style="color: var(--fg-muted); margin-bottom: 1rem;">
              We align high-intent search capture, clean landing architecture, and disciplined creative production so your budget targets buyers actively looking for your service—while you retain 100% ownership of your ad accounts, website code, and domains.
            </p>
            <p style="color: var(--fg-muted);">
              Supported across our remote delivery markets: <a href="../../united-kingdom/">United Kingdom</a>, <a href="../../usa/">United States</a>, <a href="../../australia/">Australia</a>, <a href="../../new-zealand/">New Zealand</a>, <a href="../../singapore/">Singapore</a>, <a href="../../uae/">UAE</a>, <a href="../../saudi-arabia/">Saudi Arabia</a>, and <a href="../../oman/">Oman</a>.
            </p>
          </div>
          <div class="pillar-card">
            <h3>Start With a Tailored Growth Strategy</h3>
            <p style="color: var(--fg-muted); margin: 0.5rem 0 1.25rem;">Share your target city or country, current website, and monthly goals to receive a structured scope and package recommendation.</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
              <a class="btn btn--sm btn--primary-light" href="../../contact.html">Book Free Consultation</a>
              <a class="btn btn--sm btn--outline-light" href="../../services.html">Compare All 15 Services</a>
            </div>
          </div>
        </div>
      </section>
      `,
    })
  );
}

// 9. Individual Portfolio Pages
const portfolioOutDir = path.join(rootDir, "portfolio");
fs.mkdirSync(portfolioOutDir, { recursive: true });

for (const p of PORTFOLIO) {
  const portPagePath = `portfolio/${p.slug}.html`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: p.title,
        description: p.summary,
        genre: p.industry,
        inLanguage: "en",
        url: `${SITE_URL}/${portPagePath}`,
        creator: { "@type": "ProfessionalService", name: "ORION.DIGITAL", url: `${SITE_URL}/` }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/portfolio.html` },
          { "@type": "ListItem", position: 3, name: p.title, item: `${SITE_URL}/${portPagePath}` }
        ]
      }
    ]
  };

  fs.writeFileSync(
    path.join(portfolioOutDir, `${p.slug}.html`),
    layout({
      prefix: "../",
      pagePath: portPagePath,
      title: p.metaTitle,
      description: p.metaDescription,
      activeNav: "portfolio",
      schemaJson: schema,
      bodyHtml: `
      <section class="page-hero">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="../">Home</a> <span>/</span> <a href="../portfolio.html">Work</a> <span>/</span> <span>${esc(p.title)}</span>
          </nav>
          <span class="eyebrow">${esc(p.industry)}</span>
          <h1 class="section-title" style="margin-top: 0.75rem;">${esc(p.title)}</h1>
          <p class="section-lead" style="margin-top: 1rem;">${esc(p.summary)}</p>
          <div class="tag-list" style="margin-top: 1.5rem;">
            ${p.services.map((sv) => `<span class="tag">${esc(sv)}</span>`).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <img src="../${p.thumbnail}" alt="${esc(p.title)} case study" width="960" height="600" style="width: 100%; max-height: 480px; object-fit: cover; border: 1px solid var(--border); margin-bottom: 3rem;">
          <div class="editorial-split">
            <div>
              <h2 style="font-size: 1.5rem; margin-bottom: 0.75rem;">Project Overview</h2>
              <p style="margin-bottom: 1.75rem; color: var(--fg-muted);">${esc(p.overview)}</p>
              <h2 style="font-size: 1.5rem; margin-bottom: 0.75rem;">Client Objective</h2>
              <p style="margin-bottom: 1.75rem; color: var(--fg-muted);">${esc(p.objective)}</p>
              <h2 style="font-size: 1.5rem; margin-bottom: 0.75rem;">Strategy</h2>
              <p style="color: var(--fg-muted);">${esc(p.strategy)}</p>
            </div>
            <div class="pillar-grid" style="grid-template-columns: 1fr;">
              <div class="pillar-card">
                <h3>Work Delivered</h3>
                <ul style="margin-top: 0.75rem; display: flex; flex-direction: column; gap: 0.5rem; color: var(--fg-muted);">
                  ${p.workDelivered.map((w) => `<li>&mdash; ${esc(w)}</li>`).join("")}
                </ul>
              </div>
              <div class="pillar-card">
                <h3>Available Results</h3>
                ${
                  p.hasSuppliedResults
                    ? `<ul style="margin-top: 0.75rem; display: flex; flex-direction: column; gap: 0.75rem;">
                        ${p.results.map((r) => `<li><strong style="font-size: 1.5rem; font-family: var(--font-display); display: block;">${esc(r.value)}</strong><span style="color: var(--fg-muted);">${esc(r.label)}</span></li>`).join("")}
                      </ul>`
                    : `<p style="margin-top: 0.5rem; color: var(--fg-muted);">Performance metrics are not publicly disclosed for this project.</p>`
                }
              </div>
              <div class="pillar-card">
                <h3>Project Gallery</h3>
                <p style="margin-top: 0.5rem; color: var(--fg-muted);">${esc(p.galleryNote)}</p>
              </div>${
                p.clientUrl
                  ? `
              <div class="pillar-card">
                <h3>Client</h3>
                <p style="margin-top: 0.5rem; margin-bottom: 1rem; color: var(--fg-muted);">Visit ${esc(p.title)} directly to see the live brand and platform this engagement supports.</p>
                <a class="btn btn--sm btn--outline-light" href="${esc(p.clientUrl)}" target="_blank" rel="noopener noreferrer">${esc(p.clientUrlLabel || "Visit Client Site")} &nearr;</a>
              </div>`
                  : ""
              }
              <div class="pillar-card">
                <h3>Start a Similar Project</h3>
                <p style="margin-top: 0.5rem; margin-bottom: 1rem; color: var(--fg-muted);">Looking for similar results for your business? Explore our full service catalogue or book a free consultation.</p>
                <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
                  <a class="btn btn--sm btn--primary-light" href="../contact.html">Book Free Consultation</a>
                  <a class="btn btn--sm btn--outline-light" href="../services/social-media-management.html">Social Media Management</a>
                  <a class="btn btn--sm btn--outline-light" href="../services/content-marketing.html">Content Marketing</a>
                  <a class="btn btn--sm btn--outline-light" href="../services/reels-short-video-editing.html">Reels Editing</a>
                  <a class="btn btn--sm btn--outline-light" href="../services.html">All Services</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container editorial-split">
          <div>
            <span class="eyebrow">EXECUTION METHODOLOGY</span>
            <h2 style="font-size: 1.65rem; margin: 0.5rem 0 1rem;">How we turn industry demand into pipeline.</h2>
            <p style="color: var(--fg-muted); margin-bottom: 1rem;">
              We align high-intent search capture, clean landing architecture, and disciplined creative production so your budget targets buyers actively looking for your service—while you retain 100% ownership of your ad accounts, website code, and domains.
            </p>
            <p style="color: var(--fg-muted);">
              Supported across our remote delivery markets: <a href="../../united-kingdom/">United Kingdom</a>, <a href="../../usa/">United States</a>, <a href="../../australia/">Australia</a>, <a href="../../new-zealand/">New Zealand</a>, <a href="../../singapore/">Singapore</a>, <a href="../../uae/">UAE</a>, <a href="../../saudi-arabia/">Saudi Arabia</a>, and <a href="../../oman/">Oman</a>.
            </p>
          </div>
          <div class="pillar-card">
            <h3>Start With a Tailored Growth Strategy</h3>
            <p style="color: var(--fg-muted); margin: 0.5rem 0 1.25rem;">Share your target city or country, current website, and monthly goals to receive a structured scope and package recommendation.</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
              <a class="btn btn--sm btn--primary-light" href="../../contact.html">Book Free Consultation</a>
              <a class="btn btn--sm btn--outline-light" href="../../services.html">Compare All 15 Services</a>
            </div>
          </div>
        </div>
      </section>
      `,
    })
  );
}

// 9B. Topical Authority Silo Hub Pages (5 Zero-Cannibalization Hubs)
const SILO_HUBS = [
  {
    slug: "seo-services-new-zealand",
    eyebrow: "SILO 01 // TECHNICAL & LOCAL SEO NEW ZEALAND",
    title: "SEO Services New Zealand | ORION.DIGITAL",
    h1: "Technical SEO &amp; Local Search Growth in New Zealand.",
    description: "Rank higher across Auckland, Wellington, Christchurch & NZ with technical SEO audits, schema engineering, Google Business Profile optimisation, and content.",
    lead: "ORION.DIGITAL engineers crawlable, entity-verified websites and local search profiles built to win high-intent organic traffic across New Zealand.",
    serviceSlugs: ["seo-optimization", "google-business-profile-optimization", "content-writing"],
    siblings: [
      { slug: "web-development-design", label: "Web Development & Design" },
      { slug: "google-meta-ads-management", label: "Google & Meta Ads Management" },
    ],
    triples: [
      "ORION.DIGITAL audits technical crawlability, Core Web Vitals, and internal link equity across New Zealand websites.",
      "Our Google Business Profile structuring aligns Auckland, Wellington, and Christchurch listings for Google Maps pack visibility.",
      "Every SEO deliverable pairs structured JSON-LD entity markup with clear, search-intent-aligned copywriting."
    ],
    faqs: [
      { q: "How long does technical SEO take to impact New Zealand search rankings?", a: "Technical fixes and schema indexing typically reflect within 2 to 6 weeks, while competitive NZ keyword authority compounds over 3 to 6 months." },
      { q: "Do you optimise Google Business Profiles for Auckland, Wellington, and Christchurch?", a: "Yes. We structure primary categories, local service descriptions, and Q&As for New Zealand service-area and brick-and-mortar businesses." }
    ]
  },
  {
    slug: "google-meta-ads-management",
    eyebrow: "SILO 02 // PAID ACQUISITION & ROAS SCALING",
    title: "Google & Meta Ads Management | ORION.DIGITAL",
    h1: "High-Intent Google Ads &amp; Meta Ads Management.",
    description: "Scale qualified leads worldwide with intent-driven Google Search campaigns, Meta prospecting funnels, conversion tracking & 100% account ownership.",
    lead: "Capture active search demand on Google and scale social demand on Facebook & Instagram—with zero agency ad-account lock-in.",
    serviceSlugs: ["google-ads-management", "meta-ads-management"],
    siblings: [
      { slug: "seo-services-new-zealand", label: "SEO Services New Zealand" },
      { slug: "social-media-marketing-agency", label: "Social Media Marketing Agency" },
    ],
    triples: [
      "ORION.DIGITAL structures tightly themed Google Search ad groups with proactive negative keyword exclusions.",
      "Our Meta Ads funnels separate prospecting and retargeting audiences to lower cost per acquisition.",
      "Clients retain 100% administrative ownership of Google Ads and Meta Business Manager billing."
    ],
    faqs: [
      { q: "Is ad spend included in ORION.DIGITAL management packages?", a: "No. Your Google and Meta advertising budgets are paid directly through your own billing account for full transparency." },
      { q: "Can I preview projected ROAS before launching campaigns?", a: "Yes. Use our interactive ROI & Ad-Spend Calculator on the ORION.DIGITAL homepage to model clicks, leads, and projected revenue." }
    ]
  },
  {
    slug: "social-media-marketing-agency",
    eyebrow: "SILO 03 // SOCIAL SYSTEMS & SHORT-FORM VIDEO",
    title: "Social Media Marketing Agency | ORION.DIGITAL",
    h1: "Social Media Management, Reels &amp; Brand Growth.",
    description: "Consistent content calendars, short-form Reels & Shorts editing, profile optimisation, and social strategy for ambitious international brands.",
    lead: "Turn social channels into reliable discovery and trust engines through editorial carousels, crisp vertical video, and structured publishing.",
    serviceSlugs: ["social-media-management", "social-media-optimization", "social-media-marketing-strategy", "reels-short-video-editing", "content-marketing"],
    siblings: [
      { slug: "google-meta-ads-management", label: "Google & Meta Ads Management" },
      { slug: "branding-identity-design", label: "Branding & Identity Design" },
    ],
    triples: [
      "ORION.DIGITAL combines monthly content calendars, branded carousels, and synced Reels editing into one cohesive workflow.",
      "Our portfolio includes scaling DataWithDeepankar to 2.5M+ reach and managing Workingment's 18,000+ community.",
      "Every social strategy maps content pillars directly to awareness, authority, and consultation enquiries."
    ],
    faqs: [
      { q: "Which social platforms does ORION.DIGITAL manage?", a: "We manage Instagram, LinkedIn, Facebook, X, and YouTube Shorts depending on where your target buyers are active." },
      { q: "Do you edit short-form vertical Reels and TikToks?", a: "Yes. We deliver 1080x1920 vertical edits with synced kinetic captions, pacing cuts, and balanced audio." }
    ]
  },
  {
    slug: "web-development-design",
    eyebrow: "SILO 04 // SUB-SECOND WEB ENGINEERING",
    title: "Web Development & Design Studio | ORION.DIGITAL",
    h1: "Fast, SEO-Engineered Websites Built for Conversion.",
    description: "Custom responsive website design and semantic HTML5 development for global businesses. Sub-second Core Web Vitals, accessibility & SEO architecture.",
    lead: "We build lightweight, zero-bloat websites engineered to load in under a second, pass Core Web Vitals, and convert visitors across desktop, tablet, and mobile.",
    serviceSlugs: ["website-design-development", "seo-optimization"],
    siblings: [
      { slug: "seo-services-new-zealand", label: "SEO Services New Zealand" },
      { slug: "branding-identity-design", label: "Branding & Identity Design" },
    ],
    triples: [
      "ORION.DIGITAL writes clean semantic HTML5 and deferred JavaScript without bloated page builders.",
      "Every website ships with mobile-first responsive grids, canonicals, schema markup, and conversion-focused enquiry flows.",
      "Clients receive 100% ownership of domains, hosting, and clean source code upon handover."
    ],
    faqs: [
      { q: "Why build static/semantic websites instead of heavy templates?", a: "Clean semantic architecture delivers superior Core Web Vitals, stronger crawl efficiency, lower hosting costs, and zero plugin vulnerabilities." },
      { q: "Are mobile and tablet layouts included?", a: "Yes. Every build is verified across 320px mobile, 768px tablet, and 1440px–1920px desktop viewports." }
    ]
  },
  {
    slug: "branding-identity-design",
    eyebrow: "SILO 05 // BRAND IDENTITY & VISUAL SYSTEMS",
    title: "Branding & Identity Design Studio | ORION.DIGITAL",
    h1: "Minimalist Logo Systems &amp; Brand Identity Design.",
    description: "Distinctive logo design, monochrome & colour brand guidelines, social creatives, posters, and YouTube thumbnails for modern global brands.",
    lead: "Stand out with sharp, editorial brand identities, scalable vector marks, and cohesive campaign visuals built to endure across print and digital.",
    serviceSlugs: ["logo-brand-identity", "graphic-design", "poster-banner-design", "youtube-thumbnail-design"],
    siblings: [
      { slug: "web-development-design", label: "Web Development & Design" },
      { slug: "social-media-marketing-agency", label: "Social Media Marketing Agency" },
    ],
    triples: [
      "ORION.DIGITAL crafts scalable SVG and PDF vector logos alongside clear typography and colour systems.",
      "Every visual deliverable is formatted across social, web, and print dimensions for immediate deployment.",
      "Standard and Premium brand tiers include reusable templates and comprehensive Brand Style Guides."
    ],
    faqs: [
      { q: "Do I receive editable vector source files?", a: "Yes. Every logo package includes clean SVG vector exports alongside high-resolution transparent PNGs." },
      { q: "Can branding be paired with website development?", a: "Yes. Many New Zealand startups bundle Logo & Brand Identity with Website Design & Development for a cohesive launch." }
    ]
  },
  {
    slug: "local-seo-new-zealand",
    eyebrow: "SILO 06 // LOCAL SEARCH & GOOGLE MAPS NZ",
    title: "Local SEO Services New Zealand | ORION.DIGITAL",
    h1: "Local SEO Services &amp; Google Business Profile Optimisation for NZ Businesses.",
    description: "Local SEO services for New Zealand businesses: Google Business Profile setup, local schema, city service pages and better Google Maps visibility. From NZ$79.",
    lead: "Help nearby New Zealand customers find and trust your business on Google Search and Google Maps—without fake addresses or spammy citations.",
    serviceSlugs: ["google-business-profile-optimization", "seo-optimization", "website-design-development"],
    siblings: [
      { slug: "seo-services-new-zealand", label: "SEO Services New Zealand" },
      { slug: "digital-marketing-small-business-nz", label: "Digital Marketing for Small Businesses NZ" },
    ],
    triples: [
      "ORION.DIGITAL structures your Google Business Profile categories, service descriptions, and Q&As for New Zealand local search.",
      "We pair local landing-page metadata and schema markup with fast mobile pages that convert Maps visitors into phone calls and enquiries.",
      "All local SEO work follows strict Google Business Profile compliance—business verification always remains in the client's control."
    ],
    faqs: [
      { q: "Can a remote studio help with New Zealand Local SEO?", a: "Yes. We optimise your website's local schema, city-targeted service copy, and Google Business Profile structure remotely while you retain full ownership and verification." },
      { q: "How much does Local SEO setup cost?", a: "Google Business Profile Optimisation starts at NZ$79 and Technical/Local On-Page SEO starts at NZ$149." },
      { q: "What do local SEO services include?", a: "A local SEO service includes Google Business Profile optimisation, local keyword research, city and service page copy, local business schema, citation checks, review guidance and clear ranking reports." },
      { q: "How long do local SEO services take to work?", a: "Profile and website fixes can improve Google Maps visibility within four to eight weeks. Competitive suburbs and city-centre keywords usually take three to six months of consistent work." },
      { q: "Which New Zealand cities do you cover?", a: "We work with businesses in Auckland, Wellington, Christchurch, Hamilton, Tauranga, Dunedin and regional New Zealand. All work is delivered remotely and your Google Business Profile verification stays in your control." }
    ]
  },
  {
    slug: "digital-marketing-small-business-nz",
    eyebrow: "SILO 07 // NZ SMALL BUSINESS PACKAGES",
    title: "Digital Marketing for Small Businesses NZ | ORION.DIGITAL",
    h1: "Affordable Digital Marketing for New Zealand Small Businesses.",
    description: "Flexible, transparent digital marketing packages for New Zealand SMEs. SEO, Google & Meta Ads, social media, and websites without bloated retainers.",
    lead: "Get agency-calibre SEO, paid ads, content, and web development sized for New Zealand small business budgets—starting from NZ$45 with zero lock-in.",
    serviceSlugs: ["social-media-management", "seo-optimization", "google-ads-management", "website-design-development"],
    siblings: [
      { slug: "local-seo-new-zealand", label: "Local SEO New Zealand" },
      { slug: "seo-services-new-zealand", label: "SEO Services New Zealand" },
    ],
    triples: [
      "ORION.DIGITAL eliminates bloated agency account-management overheads so NZ small businesses pay for execution, not layers of meetings.",
      "Every package offers clear Basic, Standard, and Premium deliverables in NZD with automatic local currency conversion.",
      "Small businesses keep 100% ownership of ad accounts, websites, domains, and creative source files."
    ],
    faqs: [
      { q: "Are there long-term lock-in contracts for NZ small businesses?", a: "No. You can start with a fixed-scope package or monthly cycle with clear deliverables confirmed in writing upfront." },
      { q: "Which service should a small NZ business start with?", a: "If you have active search demand, start with Technical/Local SEO or Google Ads; if your website is slow or outdated, start with Website Design & Development." }
    ]
  }
];

for (const hub of SILO_HUBS) {
  const hubDir = path.join(rootDir, hub.slug);
  fs.mkdirSync(hubDir, { recursive: true });
  const hubServices = SERVICES.filter((s) => hub.serviceSlugs.includes(s.slug));
  const hubUrl = `${SITE_URL}/${hub.slug}/`;
  const isNzHub = hub.slug.endsWith("-nz") || hub.slug.endsWith("-new-zealand");
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: hub.title.replace(" | ORION.DIGITAL", ""),
        description: hub.description,
        url: hubUrl,
        inLanguage: isNzHub ? "en-NZ" : "en",
        provider: { "@type": "ProfessionalService", name: "ORION.DIGITAL", url: `${SITE_URL}/` },
        areaServed: isNzHub
          ? [
              { "@type": "Country", name: "New Zealand" },
              { "@type": "City", name: "Auckland" },
              { "@type": "City", name: "Wellington" },
              { "@type": "City", name: "Christchurch" }
            ]
          : [
              { "@type": "Country", name: "United Kingdom" },
              { "@type": "Country", name: "United States" },
              { "@type": "Country", name: "Australia" },
              { "@type": "Country", name: "New Zealand" },
              { "@type": "Country", name: "United Arab Emirates" },
              { "@type": "Country", name: "Saudi Arabia" },
              { "@type": "Country", name: "Oman" },
              { "@type": "Place", name: "Worldwide" }
            ]
      },
      {
        "@type": "FAQPage",
        mainEntity: hub.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a }
        }))
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: hub.title.replace(" | ORION.DIGITAL", ""), item: hubUrl }
        ]
      }
    ]
  };

  fs.writeFileSync(
    path.join(hubDir, "index.html"),
    layout({
      prefix: "../",
      pagePath: `${hub.slug}/`,
      title: hub.title,
      description: hub.description,
      activeNav: "services",
      lang: isNzHub ? "en-NZ" : "en",
      ogLocale: isNzHub ? "en_NZ" : "en_GB",
      defaultCurrency: isNzHub ? "NZD" : "",
      geoRegion: isNzHub ? "NZ" : "",
      geoPlacename: isNzHub ? "New Zealand" : "",
      schemaJson: schema,
      bodyHtml: `
      <section class="page-hero">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="../">ORION.DIGITAL Growth Hub</a> <span aria-hidden="true">/</span> <span>${esc(hub.title.replace(" | ORION.DIGITAL", ""))}</span>
          </nav>
          <span class="eyebrow">${esc(hub.eyebrow)}</span>
          <h1 class="section-title" style="margin-top: 0.75rem;">${hub.h1}</h1>
          <p class="section-lead" style="margin-top: 1rem;">${esc(hub.lead)}</p>
          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.75rem;">
            <a class="btn btn--primary-light" href="../contact.html">${isNzHub ? "Book a Free NZ Consultation" : "Book a Free Consultation"}</a>
            <a class="btn btn--outline-light" href="../">Back to Main Studio Hub</a>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="pillar-grid">
            ${hub.triples.map((t, i) => `
            <div class="pillar-card">
              <span class="eyebrow">0${i + 1} // KEY CAPABILITY</span>
              <p style="margin-top: 0.5rem; color: var(--fg-muted);">${esc(t)}</p>
            </div>`).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header section-header--split">
            <div><span class="eyebrow">INCLUDED SERVICES &amp; PRICING</span><h2 class="section-title" style="margin-top: 0.5rem;">Modular packages in this pillar.</h2></div>
            <a class="btn btn--outline-light" href="../services.html">Browse All 15 Services</a>
          </div>
          <div class="services-grid">
            ${hubServices.map((s) => `
            <article class="service-card">
              <div class="service-card__media"><img src="../${s.thumbnail}" alt="${esc(s.title)} — ORION.DIGITAL" width="800" height="500" loading="lazy"></div>
              <div class="service-card__body">
                <div class="service-card__meta"><span>${esc(s.category)}</span><span data-price-usd="${s.startingPrice}" data-price-prefix="From " data-price-suffix="*">From $${s.startingPrice}*</span></div>
                <h3 class="service-card__title">${esc(s.title)}</h3>
                <p class="service-card__desc">${esc(s.shortDescription)}</p>
                <div class="service-card__actions">
                  <a class="btn btn--sm btn--primary-light" href="../services/${s.slug}.html">View Service</a>
                  <button class="btn btn--sm btn--outline-light" type="button" data-open-packages="${esc(s.slug)}">Packages</button>
                </div>
              </div>
            </article>`).join("")}
          </div>
          <p class="metrics-footnote" data-pricing-footnote>
            Prices are displayed in your selected currency for convenience. Final pricing depends on project scope, requirements and agreed deliverables. Advertising budgets, hosting, domains and third-party tools are billed separately.
          </p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <h2 style="font-size: 1.75rem; margin-bottom: 1.5rem;">Frequently Asked Questions</h2>
          <div class="faq-list">
            ${hub.faqs.map((f, i) => `
            <div class="faq-item">
              <button class="faq-trigger" type="button" aria-expanded="false" aria-controls="hub-faq-${i}">
                <span>${esc(f.q)}</span><span class="faq-icon" aria-hidden="true">+</span>
              </button>
              <div id="hub-faq-${i}" class="faq-panel" hidden>${esc(f.a)}</div>
            </div>`).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <span class="eyebrow">RELATED GROWTH PILLARS</span>
          <h2 style="font-size: 1.75rem; margin: 0.5rem 0 1.25rem;">Explore complementary studio capabilities.</h2>
          <div class="silo-links-grid">
            <a class="silo-link-card" href="../">
              <span class="eyebrow">MAIN HUB</span>
              <h3>ORION.DIGITAL Full-Stack Growth Agency</h3>
            </a>
            ${hub.siblings.map((sib) => `
            <a class="silo-link-card" href="../${sib.slug}/">
              <span class="eyebrow">SIBLING PILLAR</span>
              <h3>${esc(sib.label)}</h3>
            </a>`).join("")}
            <a class="silo-link-card" href="../portfolio.html">
              <span class="eyebrow">PROVEN WORK</span>
              <h3>Client Case Studies</h3>
            </a>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container editorial-split">
          <div>
            <span class="eyebrow">EXECUTION METHODOLOGY</span>
            <h2 style="font-size: 1.65rem; margin: 0.5rem 0 1rem;">How we turn industry demand into pipeline.</h2>
            <p style="color: var(--fg-muted); margin-bottom: 1rem;">
              We align high-intent search capture, clean landing architecture, and disciplined creative production so your budget targets buyers actively looking for your service—while you retain 100% ownership of your ad accounts, website code, and domains.
            </p>
            <p style="color: var(--fg-muted);">
              Supported across our remote delivery markets: <a href="../../united-kingdom/">United Kingdom</a>, <a href="../../usa/">United States</a>, <a href="../../australia/">Australia</a>, <a href="../../new-zealand/">New Zealand</a>, <a href="../../singapore/">Singapore</a>, <a href="../../uae/">UAE</a>, <a href="../../saudi-arabia/">Saudi Arabia</a>, and <a href="../../oman/">Oman</a>.
            </p>
          </div>
          <div class="pillar-card">
            <h3>Start With a Tailored Growth Strategy</h3>
            <p style="color: var(--fg-muted); margin: 0.5rem 0 1.25rem;">Share your target city or country, current website, and monthly goals to receive a structured scope and package recommendation.</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
              <a class="btn btn--sm btn--primary-light" href="../../contact.html">Book Free Consultation</a>
              <a class="btn btn--sm btn--outline-light" href="../../services.html">Compare All 15 Services</a>
            </div>
          </div>
        </div>
      </section>
      `,
    })
  );
}

// 9C. Industry-Specific Client Acquisition Pages (Global)
const INDUSTRIES = [
  {
    slug: "builders-trades-nz",
    eyebrow: "INDUSTRY 01 // CONSTRUCTION, TRADES & HOME SERVICES",
    title: "Trades & Home Services Marketing | ORION.DIGITAL",
    h1: "Lead Generation &amp; Websites for Builders, Plumbers &amp; Trade Businesses.",
    description: "Get consistent local job enquiries with trade SEO, high-intent Google Ads, and fast mobile-first websites built for construction and home service firms.",
    lead: "Homeowners and commercial clients search Google first when hiring builders, carpenters, plumbers, and electricians. We structure your search presence so qualified local jobs land directly in your inbox.",
    problems: [
      "Relying 100% on word-of-mouth or expensive lead-reseller platforms that send the same quote to 5 competitors.",
      "Outdated or slow websites that fail to showcase finished workmanship on mobile phones.",
      "Incomplete Google Business Profiles missing service areas, categories, and clear quote CTAs."
    ],
    recommended: [
      { slug: "google-business-profile-optimization", reason: "Capture local suburb and city searches on Google Maps." },
      { slug: "google-ads-management", reason: "Appear immediately when homeowners search emergency or renovation terms." },
      { slug: "website-design-development", reason: "Fast, mobile-first project showcase with instant quote request forms." }
    ],
    guideLink: { href: "../../insights/digital-marketing-builders-trades-nz.html", label: "Read: Digital Marketing Guide for Builders & Tradespeople" }
  },
  {
    slug: "real-estate-marketing",
    eyebrow: "INDUSTRY 02 // REAL ESTATE & PROPERTY",
    title: "Real Estate & Property Marketing Agency | ORION.DIGITAL",
    h1: "Qualified Buyer &amp; Off-Plan Leads for Real Estate Brokerages.",
    description: "High-intent Google & Meta Ads, 9:16 property walkthrough Reels, and SEO landing pages for real estate agencies across the UK, Dubai & worldwide.",
    lead: "Stand out in competitive property markets with high-converting off-plan project funnels, short-form video property tours, and investor-focused search campaigns.",
    problems: [
      "High cost-per-lead on generic property portal ads with low buyer qualification.",
      "Raw listing walkthrough videos lacking crisp pacing, hooks, and burned-in captions.",
      "Slow developer landing pages losing international investor traffic on mobile."
    ],
    recommended: [
      { slug: "meta-ads-management", reason: "Prospecting & retargeting funnels tailored for investor and luxury buyer segments." },
      { slug: "reels-short-video-editing", reason: "Turn raw property walkthroughs into scroll-stopping 9:16 Reels & Shorts." },
      { slug: "google-ads-management", reason: "Capture active search intent for off-plan launches and community names." }
    ],
    guideLink: { href: "../../insights/b2b-lead-generation-uae-uk-usa.html", label: "Read: High-Intent Lead Generation for Real Estate & B2B" }
  },
  {
    slug: "ecommerce-brands-nz",
    eyebrow: "INDUSTRY 03 // E-COMMERCE & RETAIL BRANDS",
    title: "E-Commerce & Retail Digital Marketing | ORION.DIGITAL",
    h1: "Scale Online Store Sales Without Bloated Agency Retainers.",
    description: "Product SEO, Meta Ads retargeting funnels, and conversion-focused creative assets for international e-commerce and retail brands.",
    lead: "Turn browsers into repeat buyers with cohesive product creatives, structured category SEO, and disciplined paid acquisition.",
    problems: [
      "Rising Meta CPMs paired with unoptimised static product ads and weak hooks.",
      "Category and product pages missing semantic metadata, alt text, and search intent alignment.",
      "Inconsistent visual identity across storefront banners, emails, and Instagram feeds."
    ],
    recommended: [
      { slug: "meta-ads-management", reason: "Structured prospecting + dynamic retargeting funnels with creative testing." },
      { slug: "seo-optimization", reason: "Technical & category-page SEO to capture non-branded organic buyer demand." },
      { slug: "graphic-design", reason: "Clean promotional carousels, product comparison graphics & storefront banners." }
    ],
    guideLink: { href: "../../insights/international-digital-marketing-guide.html", label: "Read: International Growth & Multi-Market Digital Strategy" }
  },
  {
    slug: "hospitality-local-services-nz",
    eyebrow: "INDUSTRY 04 // HOSPITALITY & LOCAL BUSINESSES",
    title: "Hospitality & Local Business Marketing | ORION.DIGITAL",
    h1: "More Bookings &amp; Foot Traffic for Hospitality &amp; Local Businesses.",
    description: "Google Maps visibility, short-form Reels storytelling, and clean websites for restaurants, cafés, clinics & local service brands worldwide.",
    lead: "Ensure locals and travellers searching nearby find your menu, services, and booking link first—backed by cohesive social visuals.",
    problems: [
      "Invisible on Google Maps 'near me' searches due to unoptimised categories and sparse listings.",
      "Irregular social posting without a repeatable content calendar or Reels format.",
      "Outdated PDF menus or slow mobile pages hurting direct table/service bookings."
    ],
    recommended: [
      { slug: "google-business-profile-optimization", reason: "Compliant local profile structuring for Google Search & Maps." },
      { slug: "social-media-management", reason: "Consistent monthly calendar, posts, and local engagement." },
      { slug: "website-design-development", reason: "Fast mobile-first site built for direct bookings and enquiries." }
    ],
    guideLink: { href: "../../insights/international-digital-marketing-guide.html", label: "Read: International Growth & Local Visibility Playbook" }
  },
  {
    slug: "cleaning-services-marketing",
    eyebrow: "INDUSTRY 05 // CLEANING & FACILITY SERVICES",
    title: "Cleaning Company Digital Marketing | ORION.DIGITAL",
    h1: "Consistent Residential &amp; Commercial Leads for Cleaning Businesses.",
    description: "Capture high-intent local cleaning enquiries with Google Business Profile SEO, Google Search Ads, and fast booking-focused websites.",
    lead: "Commercial facility managers and homeowners search locally when hiring recurring office, end-of-lease, and residential cleaners. We structure your search and Maps presence to convert nearby searches into recurring contracts.",
    problems: [
      "Competing strictly on price inside crowded local classifieds and lead-reseller platforms.",
      "Weak local Google Maps visibility across target commercial and residential suburbs.",
      "Slow or cluttered websites lacking instant quote request forms and service checklists."
    ],
    recommended: [
      { slug: "google-business-profile-optimization", reason: "Rank in local map packs for commercial and domestic cleaning queries." },
      { slug: "google-ads-management", reason: "Target urgent end-of-lease, office, and deep-clean searches with negative keyword filtering." },
      { slug: "website-design-development", reason: "Clean service breakdown pages with fast mobile quote forms." }
    ],
    guideLink: { href: "../../insights/local-seo-checklist-small-business.html", label: "Read: Local SEO Checklist for Small Businesses" }
  },
  {
    slug: "furniture-interiors-marketing",
    eyebrow: "INDUSTRY 06 // FURNITURE, JOINERY & INTERIORS",
    title: "Furniture Digital Marketing & Interior SEO | ORION.DIGITAL",
    h1: "Furniture Digital Marketing for Showrooms, Makers &amp; Joinery Studios.",
    description: "Furniture digital marketing for makers, showrooms and joinery studios: product SEO, Meta Ads, editorial creatives and websites that win enquiries.",
    lead: "High-consideration furniture and bespoke joinery buyers research craftsmanship online weeks before visiting a showroom or requesting a quote. Visual authority and search visibility turn browsers into qualified orders.",
    problems: [
      "Low-contrast smartphone photos failing to communicate timber quality, joinery, and craftsmanship.",
      "Missing category SEO metadata for high-intent terms like custom dining tables, cabinetry, or commercial fitouts.",
      "No retargeting funnel to bring showroom researchers back to complete enquiries."
    ],
    recommended: [
      { slug: "meta-ads-management", reason: "Visual prospecting and showroom/catalogue retargeting across Instagram and Facebook." },
      { slug: "graphic-design", reason: "Editorial lookbook carousels, dimension cards, and campaign creatives." },
      { slug: "seo-optimization", reason: "Structure collection and service pages for high-intent buyer searches." }
    ],
    faqs: [
      { q: "What is furniture digital marketing?", a: "Furniture digital marketing covers the SEO, paid ads, social content and website work that help furniture makers, showrooms and joinery studios attract buyers and win quote requests online." },
      { q: "How do furniture brands get more enquiries online?", a: "Publish clear product and service pages for each collection, show real craftsmanship photos and Reels, optimise your Google Business Profile for showroom visits, and retarget lookbook visitors with Meta Ads." },
      { q: "Do you work with custom joinery and fit-out companies?", a: "Yes. We build campaigns for bespoke furniture makers, cabinetry workshops and commercial fit-out studios targeting homeowners, interior designers and developers." },
      { q: "How long does furniture SEO take to show results?", a: "Collection and service pages usually start ranking within three to six months. Paid search and Meta campaigns can generate showroom and catalogue enquiries within the first month." }
    ],
    guideLink: { href: "../../insights/seo-vs-google-ads-small-business.html", label: "Read: SEO vs Google Ads for Small Businesses" }
  },
  {
    slug: "education-coaching-marketing",
    eyebrow: "INDUSTRY 07 // EDUCATION, EDTECH & COACHING",
    title: "Digital Marketing for Education & EdTech | ORION.DIGITAL",
    h1: "Audience Growth &amp; Student Enrolments for Education Brands.",
    description: "Proven social media management, educational Reels, SEO, and content systems for educators, academies, and career platforms.",
    lead: "Backed by verified portfolio growth—including scaling DataWithDeepankar from 60 to 7,000+ followers (2.5M+ reach) and managing Workingment's 18,000+ community (2M+ reach)—we build trust-led content engines for educators.",
    problems: [
      "Posting educational tips inconsistently without a structured hook, carousel, or short-form Reels format.",
      "High ad spend with low student/course conversion because organic trust hasn't been built first.",
      "Disconnected website landing pages that fail to turn viewers into enrolled leads."
    ],
    recommended: [
      { slug: "social-media-management", reason: "Consistent weekly calendars, carousels, and community engagement." },
      { slug: "reels-short-video-editing", reason: "Crisp 9:16 educational Reels with synced captions and visual callouts." },
      { slug: "content-marketing", reason: "Topic-cluster articles and multi-platform distribution systems." }
    ],
    guideLink: { href: "../../portfolio/datawithdeepankar.html", label: "View Case Study: DataWithDeepankar (2.5M+ Reach)" }
  }
];

for (const ind of INDUSTRIES) {
  const indDir = path.join(rootDir, "industries", ind.slug);
  fs.mkdirSync(indDir, { recursive: true });
  const indPagePath = `industries/${ind.slug}/`;
  const indServices = SERVICES.filter((s) => ind.recommended.some((r) => r.slug === s.slug));
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: ind.title.replace(" | ORION.DIGITAL", ""),
        description: ind.description,
        url: `${SITE_URL}/${indPagePath}`,
        inLanguage: "en",
        provider: { "@type": "ProfessionalService", name: "ORION.DIGITAL", url: `${SITE_URL}/` }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: ind.title.replace(" | ORION.DIGITAL", ""), item: `${SITE_URL}/${indPagePath}` }
        ]
      }
    ]
  };
  if (Array.isArray(ind.faqs) && ind.faqs.length > 0) {
    schema["@graph"].push({
      "@type": "FAQPage",
      mainEntity: ind.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a }
      }))
    });
  }

  fs.writeFileSync(
    path.join(indDir, "index.html"),
    layout({
      prefix: "../../",
      pagePath: indPagePath,
      title: ind.title,
      description: ind.description,
      activeNav: "services",
      schemaJson: schema,
      bodyHtml: `
      <section class="page-hero">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="../../">Home</a> <span aria-hidden="true">/</span> <span>${esc(ind.title.replace(" | ORION.DIGITAL", ""))}</span>
          </nav>
          <span class="eyebrow">${esc(ind.eyebrow)}</span>
          <h1 class="section-title" style="margin-top: 0.75rem;">${ind.h1}</h1>
          <p class="section-lead" style="margin-top: 1rem;">${esc(ind.lead)}</p>
          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.75rem;">
            <a class="btn btn--primary-light" href="../../contact.html">Get a Free Growth Strategy</a>
            <a class="btn btn--outline-light" href="${ind.guideLink.href}">${esc(ind.guideLink.label)}</a>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <span class="eyebrow">CHALLENGES WE SOLVE</span>
          <h2 class="section-title" style="margin-top: 0.5rem; margin-bottom: 1.5rem;">Common growth bottlenecks in this sector.</h2>
          <div class="pillar-grid">
            ${ind.problems.map((pr, i) => `
            <div class="pillar-card">
              <span class="eyebrow">0${i + 1} // CHALLENGE</span>
              <p style="margin-top: 0.5rem; color: var(--fg-muted);">${esc(pr)}</p>
            </div>`).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <span class="eyebrow">RECOMMENDED SERVICES</span>
          <h2 class="section-title" style="margin-top: 0.5rem; margin-bottom: 1.5rem;">High-ROI deliverables for your industry.</h2>
          <div class="services-grid">
            ${indServices.map((s) => {
              const rec = ind.recommended.find((r) => r.slug === s.slug);
              return `
            <article class="service-card">
              <div class="service-card__media"><img src="../../${s.thumbnail}" alt="${esc(s.title)} — ORION.DIGITAL" width="800" height="500" loading="lazy"></div>
              <div class="service-card__body">
                <div class="service-card__meta"><span>${esc(s.category)}</span><span data-price-usd="${s.startingPrice}" data-price-prefix="From " data-price-suffix="*">From $${s.startingPrice}*</span></div>
                <h3 class="service-card__title">${esc(s.title)}</h3>
                <p class="service-card__desc">${esc(rec ? rec.reason : s.shortDescription)}</p>
                <div class="service-card__actions">
                  <a class="btn btn--sm btn--primary-light" href="../../services/${s.slug}.html">View Service</a>
                  <a class="btn btn--sm btn--outline-light" href="../../contact.html?service=${encodeURIComponent(s.title)}">Enquire</a>
                </div>
              </div>
            </article>`;
            }).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container editorial-split">
          <div>
            <span class="eyebrow">EXECUTION METHODOLOGY</span>
            <h2 style="font-size: 1.65rem; margin: 0.5rem 0 1rem;">How we turn industry demand into pipeline.</h2>
            <p style="color: var(--fg-muted); margin-bottom: 1rem;">
              We align high-intent search capture, clean landing architecture, and disciplined creative production so your budget targets buyers actively looking for your service—while you retain 100% ownership of your ad accounts, website code, and domains.
            </p>
            <p style="color: var(--fg-muted);">
              Supported across our remote delivery markets: <a href="../../united-kingdom/">United Kingdom</a>, <a href="../../usa/">United States</a>, <a href="../../australia/">Australia</a>, <a href="../../new-zealand/">New Zealand</a>, <a href="../../singapore/">Singapore</a>, <a href="../../uae/">UAE</a>, <a href="../../saudi-arabia/">Saudi Arabia</a>, and <a href="../../oman/">Oman</a>.
            </p>
          </div>
          <div class="pillar-card">
            <h3>Start With a Tailored Growth Strategy</h3>
            <p style="color: var(--fg-muted); margin: 0.5rem 0 1.25rem;">Share your target city or country, current website, and monthly goals to receive a structured scope and package recommendation.</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
              <a class="btn btn--sm btn--primary-light" href="../../contact.html">Book Free Consultation</a>
              <a class="btn btn--sm btn--outline-light" href="../../services.html">Compare All 15 Services</a>
            </div>
          </div>
        </div>
      </section>

      ${Array.isArray(ind.faqs) && ind.faqs.length > 0
        ? `<section class="section">
        <div class="container">
          <h2 style="font-size: 1.75rem; margin-bottom: 1.5rem;">Frequently Asked Questions</h2>
          <div class="faq-list">
            ${ind.faqs.map((f, i) => `
            <div class="faq-item">
              <button class="faq-trigger" type="button" aria-expanded="false" aria-controls="ind-faq-${i}">
                <span>${esc(f.q)}</span><span class="faq-icon" aria-hidden="true">+</span>
              </button>
              <div id="ind-faq-${i}" class="faq-panel" hidden>${esc(f.a)}</div>
            </div>`).join("")}
          </div>
        </div>
      </section>`
        : ""}
      `,
    })
  );
}

// 9D. Topical Authority Content Hub (/insights/)
const INSIGHTS = [
  {
    slug: "seo-cost-new-zealand",
    title: "SEO Pricing NZ: How Much Does SEO Cost in New Zealand?",
    metaTitle: "SEO Cost NZ: How Much Does SEO Cost in New Zealand?",
    description: "SEO pricing NZ explained: what SEO costs per month in NZD, freelance vs agency rates, one-off audits, and ORION.DIGITAL packages from NZ$149.",
    date: "2026-12-15",
    readTime: "7 min read",
    ctaService: "SEO Optimisation",
    ctaHref: "../seo-services-new-zealand/",
    ctaLabel: "Explore NZ SEO Services",
    sections: [
      { h2: "Typical New Zealand SEO Pricing Benchmarks (NZD)", p: "Across New Zealand, ongoing monthly SEO retainers from Auckland, Wellington, and Christchurch agencies typically range from NZ$750 to NZ$1,000+ per month (+ GST) for entry-level local plans, and NZ$1,200 to NZ$2,500+ per month (+ GST) for competitive national growth campaigns. One-off technical SEO setups and audits commonly range between NZ$1,000 and NZ$2,500." },
      { h2: "How Much Does SEO Cost Per Month in New Zealand?", p: "Most New Zealand businesses pay between NZ$500 and NZ$2,500 + GST per month for ongoing SEO. Small local businesses usually spend NZ$500 to NZ$1,000 per month for one location or service area. Growing businesses that target several cities or national keywords usually spend NZ$1,000 to NZ$2,500 per month. E-commerce stores and competitive national campaigns often go above NZ$2,500 per month." },
      { h2: "SEO Pricing NZ by Provider Type", p: "Freelancers in New Zealand typically charge NZ$60 to NZ$150 per hour or NZ$400 to NZ$1,200 per month. Boutique agencies charge NZ$750 to NZ$2,500 per month. Larger agencies commonly charge NZ$2,500 to NZ$6,000+ per month because of account managers and office overheads. A lean remote studio like ORION.DIGITAL sits lower because you pay for execution, not layers of management." },
      { h2: "One-Off SEO Audits and Setup Costs", p: "Not every business needs a monthly retainer. A one-off technical SEO audit, keyword map and on-page fix list usually costs NZ$1,000 to NZ$2,500 with a New Zealand agency. Project work such as a site migration, schema markup or a set of new landing pages is often quoted as a fixed fee, so you know the cost before work starts. ORION.DIGITAL offers fixed-scope audits from NZ$149." },
      { h2: "SEO Costs by Business Size", p: "A new local business needs a Google Business Profile, a fast website and a few service pages. A multi-location business needs city pages, internal links and local schema for each area. An online store needs category optimisation, product schema and technical fixes at scale. Scope grows with the number of pages, locations and keywords you target, not with a fixed package." },
      { h2: "Why Agency Retainers Often Feel Expensive for SMEs", p: "Traditional brick-and-mortar agencies carry city-centre office leases and layered account management costs. When you work with a lean remote digital studio like ORION.DIGITAL, your budget goes directly into technical audits, schema engineering, keyword mapping, and on-page execution—with modular starting packages from NZ$149." },
      { h2: "What Should Be Included Before You Pay", p: "Before committing to any SEO provider, verify four essentials: 1) Full ownership of Google Search Console and GA4, 2) Clear keyword mapping per landing page without cannibalisation, 3) Valid JSON-LD structured data and Core Web Vitals checks, and 4) Honest reporting with zero fake '#1 ranking guarantees'." },
      { h2: "Cheap SEO vs Proper SEO: What You Actually Pay For", p: "Low-cost SEO offers often deliver auto-generated articles, spammy directory links or no work at all. Proper SEO includes keyword research, clean site architecture, valid structured data, honest reporting and owner access to Search Console and Analytics. Ask every provider what they will change in the first 30 days and how they will report it." }
    ],
    faqs: [
      { q: "How much does SEO cost per month in New Zealand?", a: "Most New Zealand small businesses pay NZ$500 to NZ$2,500 per month plus GST for ongoing SEO. Local single-area plans sit at the lower end; national and e-commerce campaigns sit at the higher end." },
      { q: "How much does an SEO audit cost in NZ?", a: "A one-off technical SEO audit with a keyword map and action list typically costs NZ$1,000 to NZ$2,500 in New Zealand. ORION.DIGITAL offers fixed-scope audits from NZ$149 so you can see the priorities first." },
      { q: "Is SEO cheaper with a remote studio?", a: "Yes. A remote studio has no city-centre office or account-management layers, so more of your budget goes into technical work, content and links. You keep full ownership of your accounts and website." },
      { q: "How long does SEO take to show results?", a: "Local SEO fixes such as Google Business Profile updates can show in weeks. New content and competitive keywords usually take three to six months to gain stable rankings." },
      { q: "Do your prices include GST or ad spend?", a: "No. Package prices exclude GST and paid advertising budgets. Google and Meta ad spend is paid directly by you from your own account." }
    ],
    relatedLinks: [
      { href: "../seo-services-new-zealand/", label: "SEO Services New Zealand: packages and prices" },
      { href: "../local-seo-new-zealand/", label: "Local SEO Services New Zealand" },
      { href: "./website-design-cost-nz.html", label: "How Much Does Website Design Cost in NZ?" },
      { href: "./seo-vs-google-ads-small-business.html", label: "SEO vs Google Ads for Small Businesses" },
      { href: "./choose-digital-marketing-agency.html", label: "How to Choose a Digital Marketing Agency" }
    ]
  },
  {
    slug: "website-design-cost-nz",
    title: "How Much Does Website Design Cost in New Zealand?",
    metaTitle: "Website Design Cost NZ & Pricing Guide | ORION.DIGITAL",
    description: "Compare NZ website design cost & agency fees (NZ$1,500–NZ$10,000+) vs fast semantic HTML5 builds with 100% domain ownership.",
    date: "2026-12-15",
    readTime: "4 min read",
    ctaService: "Website Design and Development",
    ctaHref: "../web-development-design/",
    ctaLabel: "Explore Web Design & Dev",
    sections: [
      { h2: "New Zealand Website Design Price Ranges", p: "In New Zealand, a custom 5-to-10 page small business website typically costs NZ$1,500 to NZ$5,000 + GST with an independent designer, or NZ$3,000 to NZ$10,000 + GST with a mid-sized agency. Entry-level single-page landing sites start lower when built with clean, modular code." },
      { h2: "Hidden Costs to Watch Out For", p: "Many low-upfront website offers lock you into proprietary monthly hosting fees or withhold domain ownership. At ORION.DIGITAL, domains and hosting are always registered in your own name, and packages start transparently from NZ$299 for a fast landing page up to NZ$1,299 for a full multi-page business site." },
      { h2: "Speed & SEO Architecture Built In From Day One", p: "A website only pays for itself if Google can crawl it and visitors do not bounce. Every ORION.DIGITAL build includes semantic HTML5, responsive mobile-first layouts across 320px–1920px, metadata, schema markup, and fast load performance." }
    ]
  },
  {
    slug: "google-ads-vs-meta-ads-nz",
    title: "Google Ads vs Meta Ads for New Zealand Businesses",
    metaTitle: "Google Ads vs Meta Ads for NZ Businesses | ORION.DIGITAL",
    description: "Should your NZ business invest in Google Search Ads or Facebook & Instagram Meta Ads? Compare buyer intent, CPL, and funnel fit.",
    date: "2026-12-15",
    readTime: "5 min read",
    ctaService: "Google Ads Management",
    ctaHref: "../google-meta-ads-management/",
    ctaLabel: "Explore Google & Meta Ads",
    sections: [
      { h2: "When Google Search Ads Win in New Zealand", p: "Google Ads captures active, high-intent buyers searching right now—such as 'Auckland plumber', 'SEO services NZ', or 'office fitout Wellington'. If people already search for your service when they have an urgent need, Google Search delivers the fastest path to qualified enquiries." },
      { h2: "When Meta Ads (Facebook & Instagram) Win", p: "Meta Ads excels at visual discovery, lifestyle products, e-commerce, hospitality, and high-ticket real estate retargeting. Even when buyers aren't searching yet, strong creative hooks and 9:16 Reels build demand and bring visitors back via retargeting." },
      { h2: "Budgeting & Ownership Rule", p: "Whichever channel you choose, always pay Google and Meta directly from your own billing account so you retain 100% ownership of your pixel data and campaign history. Use our homepage ROI & Ad-Spend Calculator to model expected clicks and ROAS before launching." }
    ]
  },
  {
    slug: "digital-marketing-builders-trades-nz",
    title: "Digital Marketing for Builders and Tradespeople in NZ",
    metaTitle: "Builders & Trades Digital Marketing Guide NZ | ORION.DIGITAL",
    description: "A practical lead-generation playbook for New Zealand builders, plumbers, electricians & carpenters: Google Business Profile, local SEO & fast websites.",
    date: "2026-12-15",
    readTime: "5 min read",
    ctaService: "Google Business Profile Optimisation",
    ctaHref: "../industries/builders-trades-nz/",
    ctaLabel: "View Trades Marketing Solutions",
    sections: [
      { h2: "Step 1: Own Local Suburb Searches on Google Maps", p: "Before spending heavily on ads, ensure your Google Business Profile lists accurate primary and secondary trade categories, service suburbs (e.g., North Shore, East Auckland, Lower Hutt, Riccarton), and real photos of completed jobs." },
      { h2: "Step 2: Replace Slow Brochure Sites with Fast Quote Funnels", p: "Homeowners browsing on mobile decide in seconds whether a builder looks trustworthy. Show real project photos, clear areas served, licensing/credentials, and a short 4-field quote request form." },
      { h2: "Step 3: Layer High-Intent Search Ads During Quiet Months", p: "Combine organic local SEO with targeted Google Search campaigns focused strictly on high-margin jobs (renovations, extensions, new builds) while excluding irrelevant DIY search terms via negative keywords." }
    ]
  },
  {
    slug: "international-digital-marketing-guide",
    lang: "en",
    title: "How Growing Brands Scale Across International Markets Remotely",
    metaTitle: "International Digital Marketing & SEO Guide | ORION.DIGITAL",
    description: "A structured guide to multi-market SEO, currency-localised landing pages, and remote creative production across the UK, US, Australia, NZ & Middle East.",
    date: "2026-12-15",
    readTime: "5 min read",
    ctaService: "SEO Optimisation",
    ctaHref: "../services/seo-optimization.html",
    ctaLabel: "Explore Global SEO Services",
    sections: [
      { h2: "1. Separate Global Brand Pages from Localised Market Pages", p: "A frequent technical SEO mistake is forcing one country's terminology and currency across your entire homepage. Keep core product and service pages geographically neutral while building genuinely differentiated country pages with local cities, pricing context, and sector examples." },
      { h2: "2. Align Pricing & Currency With Buyer Expectations", p: "International buyers evaluate agencies faster when starting packages translate cleanly into GBP, USD, AUD, NZD, AED, SAR, or OMR without inflating underlying scope costs." },
      { h2: "3. Asynchronous Remote Delivery Across Time Zones", p: "With structured weekly sprints, clear revision scopes, and shared cloud deliverables, an independent remote studio delivers senior execution without brick-and-mortar agency markups." }
    ]
  },
  {
    slug: "b2b-lead-generation-uae-uk-usa",
    lang: "en",
    title: "Google Ads vs Meta Ads for High-Ticket B2B & Real Estate Leads",
    metaTitle: "B2B & Property Lead Gen: UK, UAE & USA | ORION",
    description: "Compare Search intent and Meta retargeting funnels for real estate brokerages, SaaS firms, and B2B services across Dubai, London, and New York.",
    date: "2026-12-15",
    readTime: "5 min read",
    ctaService: "Meta Ads Management",
    ctaHref: "../google-meta-ads-management/",
    ctaLabel: "Explore Paid Acquisition",
    sections: [
      { h2: "High-Intent Search for Urgent Service & Property Demand", p: "In competitive hubs like London, Dubai, and New York, CPCs are steep. Disciplined negative keyword hygiene, tight ad group themes, and fast single-focus landing pages prevent wasted spend." },
      { h2: "Short-Form Video & Retargeting for Longer Sales Cycles", p: "For off-plan developments, B2B consulting, and high-ticket retainers, pairing 9:16 vertical video walkthroughs on Meta with retargeting keeps your brand top-of-mind across 14-to-45 day decision windows." },
      { h2: "Own Your Pixel and Ad Account Data", p: "Always run campaigns through your own Google Ads and Meta Business Manager accounts so historical conversion data stays an asset your business owns." }
    ]
  },
  {
    slug: "social-media-management-cost-uk",
    lang: "en",
    title: "How Much Does Social Media Management Cost in the UK?",
    metaTitle: "Social Media Management Cost in the UK | ORION.DIGITAL",
    description: "Compare UK social media management retainers (£250–£3,000+/month) vs lean modular packages—what drives pricing, Reels costs & deliverables.",
    date: "2026-12-15",
    readTime: "5 min read",
    ctaService: "Social Media Management",
    ctaHref: "../united-kingdom/",
    ctaLabel: "Explore UK Marketing Services",
    sections: [
      { h2: "Typical UK Social Media Retainer Ranges (GBP)", p: "Across the United Kingdom, entry-level social media support for 1–2 platforms typically starts around £250–£500 per month, mid-tier multi-platform management with custom graphics and light Reels ranges from £500–£1,500 per month, and full-service creative + daily community management ranges from £1,500–£3,000+ per month." },
      { h2: "What Drives Agency Retainers Higher", p: "Short-form vertical video (Reels, TikToks, Shorts), the number of managed channels, daily DM/comment management, and city-centre London agency overheads account for the biggest cost differences. Paid Meta ad spend is always billed separately from management fees." },
      { h2: "Modular Remote Delivery Without Long Lock-Ins", p: "ORION.DIGITAL structures social media management, Reels editing, and graphic design into clear Basic, Standard, and Premium tiers converted cleanly into GBP (£) for UK clients—with 100% ownership of all creative assets." }
    ]
  },
  {
    slug: "digital-marketing-cost-australia",
    lang: "en",
    title: "Digital Marketing Costs for Australian Small Businesses",
    metaTitle: "Digital Marketing Cost Australia (AUD Pricing) | ORION",
    description: "Compare Australian digital marketing agency pricing & fees in AUD (A$1,000–A$6,000+/mo) across SEO, Google Ads & Meta Ads for SMEs.",
    date: "2026-12-15",
    readTime: "5 min read",
    ctaService: "SEO Optimisation",
    ctaHref: "../australia/",
    ctaLabel: "Explore Australian Services",
    sections: [
      { h2: "Australian Digital Marketing Retainer Benchmarks (AUD)", p: "In competitive Australian metro markets like Sydney, Melbourne, and Brisbane, single-channel SME packages typically start around A$1,000–A$1,500 per month, while multi-channel growth retainers covering SEO, Google Ads, Meta Ads, and creative production commonly range from A$3,000 to A$6,000+ per month." },
      { h2: "Separating Management Fees From Media Budgets", p: "Transparent partners separate management fees from your Google and Meta ad spend. Your media budget should flow directly from your own billing profile so you retain full pixel history and ad-account control." },
      { h2: "Lean Remote Alternatives for Growing Brands", p: "By pairing modular technical SEO, negative-keyword Search hygiene, and crisp creative production without physical office overheads, growing Australian brands can launch faster and scale channels based on real conversion data." }
    ]
  },
  {
    slug: "seo-vs-google-ads-small-business",
    lang: "en",
    title: "SEO vs Google Ads for Small Businesses: Which Comes First?",
    metaTitle: "SEO vs Google Ads for Small Businesses | ORION.DIGITAL",
    description: "Compare SEO and Google Search Ads for small business lead generation—speed to pipeline, CPC economics, compounding ROI & when to combine both.",
    date: "2026-12-15",
    readTime: "5 min read",
    ctaService: "Google Ads Management",
    ctaHref: "../services/seo-optimization.html",
    ctaLabel: "Compare SEO & Ads Packages",
    sections: [
      { h2: "When Google Ads Delivers Faster Enquiries", p: "If your business needs immediate enquiries this month—for example, emergency trades, local services, or a new product launch—Google Search Ads puts your offer in front of active buyers within days, provided negative keywords and landing pages are structured tightly." },
      { h2: "Why SEO Builds Compounding Lower-Cost Pipeline", p: "Unlike paid clicks that stop the moment you pause ad spend, technical SEO, structured service pages, and Google Business Profile authority continue generating non-branded organic traffic month after month." },
      { h2: "The Practical Small-Business Split", p: "Start with a clean, fast website and Google Business Profile foundation, use Google Search Ads for immediate high-intent demand where unit economics work, and build out topical SEO pages so organic leads steadily reduce reliance on paid CPCs." }
    ]
  },
  {
    slug: "local-seo-checklist-small-business",
    lang: "en",
    title: "Local SEO Checklist for Small Businesses",
    metaTitle: "Local SEO Checklist for Small Businesses | ORION.DIGITAL",
    description: "A practical local SEO checklist covering Google Business Profile categories, suburb pages, mobile speed, schema & conversion CTAs.",
    date: "2026-12-15",
    readTime: "4 min read",
    ctaService: "Google Business Profile Optimisation",
    ctaHref: "../services/google-business-profile-optimization.html",
    ctaLabel: "Explore Local SEO Services",
    sections: [
      { h2: "1. Google Business Profile Hygiene", p: "Select the most accurate primary category, add secondary categories matching real services, define genuine service areas without creating fake addresses, and keep hours, phone numbers, and website URLs consistent." },
      { h2: "2. Dedicated Service + Location Clarity", p: "Ensure your website clearly states what you do, which cities or suburbs you serve, and how visitors can request a quote on mobile in under two taps." },
      { h2: "3. Clean Technical Foundations", p: "Verify HTTPS, fast mobile LCP, descriptive image alt text, valid Breadcrumb and Service structured data, and a clean XML sitemap submitted to Google Search Console." }
    ]
  },
  {
    slug: "small-business-website-cost",
    lang: "en",
    title: "How Much Does a Small Business Website Cost?",
    metaTitle: "Small Business Website Cost Guide | ORION.DIGITAL",
    description: "A clear breakdown of small business website costs: freelancer vs agency pricing, page counts, hidden fees, and what a fast static build includes.",
    date: "2026-12-18",
    readTime: "6 min read",
    ctaService: "Website Design and Development",
    ctaHref: "../services/website-design-development.html",
    ctaLabel: "Explore Website Design Packages",
    sections: [
      { h2: "Typical Small Business Website Price Ranges", p: "Pricing for a business website spans a wide range. A simple template build with a freelancer often sits at the lower end, a custom 5-to-10 page site with an independent studio sits in the middle, and a multi-page agency project with copywriting and integrations sits at the top. The right budget depends on how many pages you need, how much custom design is required, and who writes the content." },
      { h2: "What Actually Drives the Price", p: "Page count matters, but five factors move the price more: custom design versus a premium template, original copywriting, technical SEO setup (metadata, schema, sitemaps, redirects), integrations such as booking forms or payment tools, and migration of existing content. Ask every provider to price these items separately so you can compare quotes fairly." },
      { h2: "Hidden Costs That Hurt Small Businesses", p: "Watch for hosting lock-in, domain names registered in the agency's name, paid plugin or theme renewals, and maintenance plans that charge extra for security updates. A low build price with a high monthly lock-in often costs more over three years than a clean, well-built static website." },
      { h2: "Why Fast Static Websites Cost Less to Own", p: "Clean semantic HTML5 websites load quickly, need no plugin updates, and carry low hosting costs. They also pass Core Web Vitals more easily, which helps both search visibility and conversion. ORION.DIGITAL publishes website design packages starting from US$99, with domains and hosting held in your own name." },
      { h2: "A Practical Checklist Before You Hire", p: "Before you pay a deposit, confirm five points: 1) you own the domain, hosting and source files, 2) the page list and deliverables are in writing, 3) the build includes metadata, schema and mobile checks, 4) revisions are defined, and 5) the handover includes analytics and Search Console access." }
    ],
    relatedLinks: [
      { href: "../services/website-design-development.html", label: "Website Design and Development Packages" },
      { href: "../insights/website-design-cost-nz.html", label: "Website Design Cost in New Zealand (NZD Guide)" },
      { href: "../insights/seo-vs-google-ads-small-business.html", label: "SEO vs Google Ads for Small Businesses" },
      { href: "../united-kingdom/", label: "Digital Marketing for UK Businesses" },
      { href: "../australia/", label: "Digital Marketing for Australian Businesses" },
      { href: "../usa/", label: "Digital Marketing for US Businesses" }
    ]
  },
  {
    slug: "builders-generate-leads-online",
    lang: "en",
    title: "How Builders Can Generate More Leads Online",
    metaTitle: "How Builders Generate More Leads Online | ORION.DIGITAL",
    description: "A practical lead-generation guide for builders, plumbers and trade businesses: Google Business Profile, local SEO, quote forms and high-intent ads.",
    date: "2026-12-18",
    readTime: "6 min read",
    ctaService: "Google Business Profile Optimisation",
    ctaHref: "../industries/builders-trades-nz/",
    ctaLabel: "View Trades Marketing Solutions",
    sections: [
      { h2: "Step 1: Win the Local Map Pack First", p: "Most homeowners start with a Google search such as 'builder near me' or 'plumber Auckland'. Before you spend on ads, claim and structure your Google Business Profile: accurate primary and secondary categories, genuine service areas, real project photos, and clear hours. Verification and ownership stay in your name." },
      { h2: "Step 2: Turn Your Website Into a Quote Funnel", p: "A trade website should answer three questions in seconds: what you build, where you work, and how to get a quote. Show large photos of finished projects, list the suburbs or cities you cover, mention licensing and insurance, and keep the quote form to four fields. Fast mobile pages matter because most visitors arrive from a phone." },
      { h2: "Step 3: Prove Your Work With Project Pages", p: "Each completed renovation, extension or new build can become a short case study: the brief, three or four photos, the timeline and a client quote. These pages rank for specific searches such as 'kitchen renovation North Shore' and give buyers confidence before they call." },
      { h2: "Step 4: Use Search Ads for Urgent and High-Value Jobs", p: "When your calendar has gaps, Google Search Ads put your business in front of active buyers within days. Target high-margin jobs such as extensions, re-roofing or commercial fitouts, add negative keywords for DIY and job-seeker searches, and send every ad to a focused landing page with a quote form." },
      { h2: "Step 5: Track Enquiries, Not Clicks", p: "Measure how many calls and quote requests each channel produces each month. Keep ad budgets in your own Google Ads account, ask new customers how they found you, and review your search terms report every fortnight so budget moves toward jobs that actually convert." }
    ],
    relatedLinks: [
      { href: "../industries/builders-trades-nz/", label: "Trades & Home Services Marketing" },
      { href: "../insights/digital-marketing-builders-trades-nz.html", label: "Digital Marketing for Builders and Tradespeople in NZ" },
      { href: "../services/google-ads-management.html", label: "Google Ads Management" },
      { href: "../services/website-design-development.html", label: "Website Design and Development" },
      { href: "../new-zealand/", label: "Digital Marketing for New Zealand Businesses" },
      { href: "../australia/", label: "Digital Marketing for Australian Businesses" },
      { href: "../united-kingdom/", label: "Digital Marketing for UK Businesses" }
    ]
  },
  {
    slug: "choose-digital-marketing-agency",
    lang: "en",
    title: "How to Choose a Digital Marketing Agency Without Lock-In",
    metaTitle: "How to Choose a Marketing Agency Without Lock-In | ORION.DIGITAL",
    description: "A buyer's checklist for choosing a digital marketing agency: ownership of accounts and data, clear scope, honest reporting, pricing and exit terms.",
    date: "2026-12-22",
    readTime: "6 min read",
    ctaService: "SEO Optimisation",
    ctaHref: "../about.html",
    ctaLabel: "Learn About ORION.DIGITAL",
    sections: [
      { h2: "1. Who Owns the Accounts, Data and Files?", p: "Before any contract, ask who owns the Google Ads account, Meta Business Manager, Google Analytics, Search Console, domain, hosting and design source files. The safest answer is simple: you own everything, and the agency works inside your accounts with agreed access. If an agency insists on holding accounts in its own name, negotiating leverage disappears at renewal time." },
      { h2: "2. Is the Scope Written Down Before You Pay?", p: "A clear proposal lists deliverables, number of pages or posts, revision rounds, delivery dates and what is excluded. Avoid open-ended monthly retainers with vague promises. Fixed-scope packages or monthly cycles with defined outputs make it easy to compare providers and to stop or scale work when priorities change." },
      { h2: "3. Are the Reporting Metrics Real and Transparent?", p: "Ask for a sample report. Look for enquiries, phone calls, form submissions, keyword positions and cost per lead, not vanity metrics such as impressions alone. Treat guaranteed top-ranking claims or fixed lead counts with caution: nobody controls Google's algorithm. Honest partners explain what they measure and how." },
      { h2: "4. What Do the Exit Terms Look Like?", p: "Check notice periods, handover rules and whether you keep campaign history when you leave. A fair agreement lets you cancel with reasonable notice and gives you admin access at the end. If exit terms are unclear, ask for them in writing before signing." },
      { h2: "5. Questions to Ask Before You Sign", p: "Use this short list: Who will do the actual work? How do you measure success? Which tools or licenses are billed separately? What happens to my accounts if we part ways? Can I speak to a reference client? Compare two or three answers side by side and choose the partner that gives clear, direct answers." },
      { h2: "6. Red Flags That Signal Agency Lock-In", p: "Watch out for three common traps: bundled ad-spend markups where media bills are hidden inside one invoice, proprietary CMS or landing page builders that break if you stop paying a monthly fee, and 6-to-12 month lock-in contracts before any initial deliverables are proven. Transparent partners separate management fees from ad spend and build on portable open standards." },
      { h2: "7. Modular Remote Studios vs. Traditional Retainers", p: "Traditional brick-and-mortar agencies often bundle office overheads and account-manager layers into high minimum retainers. Lean remote studios like ORION.DIGITAL offer modular Basic, Standard, and Premium tiers with published starting rates, direct strategist communication, and 100% client ownership of domains, ad accounts, and source files." }
    ],
    relatedLinks: [
      { href: "../about.html", label: "About ORION.DIGITAL" },
      { href: "../services.html", label: "Compare All 15 Services" },
      { href: "../portfolio.html", label: "Client Case Studies" },
      { href: "../contact.html", label: "Book a Free Consultation" },
      { href: "../united-kingdom/", label: "Digital Marketing for UK Businesses" },
      { href: "../usa/", label: "Digital Marketing for US Businesses" },
      { href: "../singapore/", label: "Digital Marketing for Singapore Businesses" },
      { href: "../uae/", label: "Digital Marketing for Dubai & UAE Businesses" },
      { href: "../saudi-arabia/", label: "Digital Marketing for Saudi Businesses" },
      { href: "../oman/", label: "Digital Marketing for Omani Businesses" }
    ]
  }
];

const insightsDir = path.join(rootDir, "insights");
fs.mkdirSync(insightsDir, { recursive: true });

fs.writeFileSync(
  path.join(insightsDir, "index.html"),
  layout({
    prefix: "../",
    pagePath: "insights/",
    title: "Digital Marketing & SEO Insights | ORION.DIGITAL",
    description: "Practical, research-backed guides on international SEO, website pricing, Google Ads vs Meta Ads, B2B lead generation, and regional New Zealand benchmarks.",
    activeNav: "services",
    schemaJson: {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "CollectionPage", name: "ORION.DIGITAL Insights", url: `${SITE_URL}/insights/`, inLanguage: "en" },
        { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` }, { "@type": "ListItem", position: 2, name: "Insights", item: `${SITE_URL}/insights/` }] }
      ]
    },
    bodyHtml: `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="../">Home</a> <span aria-hidden="true">/</span> <span>Insights</span>
        </nav>
        <span class="eyebrow">TOPICAL AUTHORITY HUB // GLOBAL &amp; REGIONAL</span>
        <h1 class="section-title" style="margin-top: 0.75rem;">Digital Marketing &amp; SEO Insights.</h1>
        <p class="section-lead" style="margin-top: 1rem;">
          Transparent cost breakdowns, international growth playbooks, and regional market guides written for founders and marketing teams.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="silo-links-grid">
          ${INSIGHTS.map((a) => `
          <article class="silo-link-card">
            <span class="eyebrow">${esc(a.date)} &middot; ${esc(a.readTime)}</span>
            <h2 style="font-size: 1.25rem; margin-top: 0.35rem;"><a href="./${a.slug}.html">${esc(a.title)}</a></h2>
            <p style="color: var(--fg-muted); font-size: 0.9rem;">${esc(a.description)}</p>
            <a class="btn btn--sm btn--outline-light" style="margin-top: auto; align-self: flex-start;" href="./${a.slug}.html">Read Guide</a>
          </article>`).join("")}
        </div>
      </div>
    </section>
    `,
  })
);

for (const art of INSIGHTS) {
  const artPath = `insights/${art.slug}.html`;
  const artSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: art.title,
        description: art.description,
        datePublished: art.date,
        dateModified: art.date,
        inLanguage: art.lang || "en-NZ",
        mainEntityOfPage: `${SITE_URL}/${artPath}`,
        author: { "@type": "Person", name: "Saqlain", jobTitle: "Founder & Digital Strategist", worksFor: { "@type": "Organization", name: "ORION.DIGITAL", url: `${SITE_URL}/` } },
        publisher: { "@type": "Organization", name: "ORION.DIGITAL", url: `${SITE_URL}/`, logo: { "@type": "ImageObject", url: `${SITE_URL}/assets/images/logo/orion-logo.jpg` } }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Insights", item: `${SITE_URL}/insights/` },
          { "@type": "ListItem", position: 3, name: art.title, item: `${SITE_URL}/${artPath}` }
        ]
      }
    ]
  };
  if (Array.isArray(art.faqs) && art.faqs.length > 0) {
    artSchema["@graph"].push({
      "@type": "FAQPage",
      mainEntity: art.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a }
      }))
    });
  }

  fs.writeFileSync(
    path.join(insightsDir, `${art.slug}.html`),
    layout({
      prefix: "../",
      pagePath: artPath,
      title: art.metaTitle,
      description: art.description,
      activeNav: "services",
      lang: art.lang || "en-NZ",
      ogLocale: art.lang === "en" ? "en_GB" : "en_NZ",
      defaultCurrency: art.lang === "en" ? "" : "NZD",
      schemaJson: artSchema,
      bodyHtml: `
      <section class="page-hero">
        <div class="container" style="max-width: 76ch;">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="../">Home</a> <span>/</span> <a href="./">Insights</a> <span>/</span> <span>Guide</span>
          </nav>
          <span class="eyebrow">PUBLISHED ${esc(art.date)} &middot; BY SAQLAIN (FOUNDER, ORION.DIGITAL) &middot; ${esc(art.readTime)}</span>
          <h1 class="section-title" style="margin-top: 0.75rem;">${esc(art.title)}</h1>
          <p class="section-lead" style="margin-top: 1rem;">${esc(art.description)}</p>
        </div>
      </section>

      <article class="section">
        <div class="container" style="max-width: 76ch;">
          ${art.sections.map((sec) => `
          <h2 style="font-size: 1.5rem; margin-bottom: 0.75rem;">${esc(sec.h2)}</h2>
          <p style="margin-bottom: 1.75rem; color: var(--fg-muted);">${esc(sec.p)}</p>`).join("")}

          ${Array.isArray(art.faqs) && art.faqs.length > 0
            ? `<h2 style="font-size: 1.5rem; margin: 2.25rem 0 1rem;">Frequently Asked Questions</h2>
          <div class="faq-list" style="margin-bottom: 2rem;">
            ${art.faqs.map((f, i) => `
            <div class="faq-item">
              <button class="faq-trigger" type="button" aria-expanded="false" aria-controls="art-faq-${i}">
                <span>${esc(f.q)}</span><span class="faq-icon" aria-hidden="true">+</span>
              </button>
              <div id="art-faq-${i}" class="faq-panel" hidden>${esc(f.a)}</div>
            </div>`).join("")}
          </div>`
            : ""}

          ${Array.isArray(art.relatedLinks) && art.relatedLinks.length > 0
            ? `<h2 style="font-size: 1.5rem; margin: 2.25rem 0 0.75rem;">Related services and country guides</h2>
          <ul style="display: flex; flex-direction: column; gap: 0.55rem; margin-bottom: 2rem; color: var(--fg-muted);">
            ${art.relatedLinks.map((rl) => `<li>&mdash; <a href="${rl.href}">${esc(rl.label)}</a></li>`).join("")}
          </ul>`
            : ""}

          <div class="pillar-card" style="margin-top: 2rem;">
            <span class="eyebrow">NEXT STEP</span>
            <h3 style="margin-top: 0.4rem;">Ready to apply this for your business?</h3>
            <p style="margin: 0.5rem 0 1.25rem; color: var(--fg-muted);">Explore our transparent packages or request a free digital growth consultation tailored to your goals.</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
              <a class="btn btn--sm btn--primary-light" href="../contact.html?service=${encodeURIComponent(art.ctaService)}">Book a Free Consultation</a>
              <a class="btn btn--sm btn--outline-light" href="${art.ctaHref}">${esc(art.ctaLabel)}</a>
              <a class="btn btn--sm btn--outline-light" href="./">All Insights</a>
            </div>
          </div>
        </div>
      </article>
      `,
    })
  );
}

// 9E. Country-Specific Landing Pages (7 Primary & Secondary Markets)
const MARKETS = [
  {
    slug: "new-zealand",
    country: "New Zealand",
    lang: "en-NZ",
    ogLocale: "en_NZ",
    currency: "NZD",
    geoRegion: "NZ",
    cities: ["Auckland", "Wellington", "Christchurch", "Hamilton", "Tauranga"],
    title: "Digital Marketing Agency New Zealand | SEO & Google Ads",
    h1: "Digital Marketing, SEO &amp; Web Design for New Zealand Businesses.",
    description: "Remote-first SEO, Google & Meta Ads, social media and fast websites for Auckland, Wellington & Christchurch businesses. Transparent NZD pricing.",
    lead: "Partner with an independent creative and digital marketing studio delivering senior execution for Aotearoa businesses—without city-centre agency overheads.",
    challenges: [
      { h: "High Agency Retainers vs. SME Budgets", p: "Many New Zealand SMEs face NZ$1,500–$3,000+ monthly minimums before seeing measurable results. Our modular NZ packages let you start focused and scale." },
      { h: "Auckland, Wellington & Christchurch Map Visibility", p: "From Auckland suburbs to Wellington CBD and Christchurch trade corridors, structured Google Business Profiles and clean local SEO capture high-intent searches." },
      { h: "Full Asset & Ad Account Ownership", p: "Your domain, website code, Google Ads account, and Meta Pixel remain 100% in your business name." }
    ],
    regionalLinks: [
      { href: "../seo-services-new-zealand/", label: "SEO Services New Zealand" },
      { href: "../local-seo-new-zealand/", label: "Local SEO New Zealand" },
      { href: "../digital-marketing-small-business-nz/", label: "NZ Small Business Marketing" },
      { href: "../industries/builders-trades-nz/", label: "Builders & Trades" },
      { href: "../industries/cleaning-services-marketing/", label: "Cleaning Services" },
      { href: "../insights/seo-cost-new-zealand.html", label: "NZ SEO Cost Guide" },
      { href: "../insights/website-design-cost-nz.html", label: "NZ Website Cost Guide" }
    ],
    localLinks: [
      { href: "../industries/builders-trades-nz/", label: "Builders & Trades", note: "Suburb-level search, quote forms and Google Maps visibility for NZ construction and home service firms." },
      { href: "../industries/hospitality-local-services-nz/", label: "Hospitality & Local Services", note: "Map pack visibility, Reels storytelling and fast booking pages for NZ cafés, restaurants and clinics." },
      { href: "../insights/digital-marketing-builders-trades-nz.html", label: "NZ Builders Marketing Guide", note: "Step-by-step local SEO, website and Google Ads playbook for New Zealand trades." },
      { href: "../insights/google-ads-vs-meta-ads-nz.html", label: "Google Ads vs Meta Ads NZ", note: "Which paid channel fits New Zealand buyer intent and budgets." }
    ],
    faqs: [
      { q: "Do you have a physical office in New Zealand?", a: "No. ORION.DIGITAL operates as a 100% remote digital studio serving businesses across New Zealand and internationally via structured online collaboration." },
      { q: "Are prices available in New Zealand Dollars (NZD)?", a: "Yes. This page defaults to NZD display pricing converted from our transparent USD base rates, with final scope and deliverables confirmed in writing before kickoff." },
      { q: "Which New Zealand industries do you work with?", a: "We support NZ builders and trades, cleaning companies, hospitality venues, e-commerce stores and education brands, supported by dedicated industry guides." },
      { q: "How quickly can a New Zealand project start?", a: "Most NZ packages start within 2 to 5 business days of written scope approval, with delivery windows from 2 to 21 days depending on the service." }
    ]
  },
  {
    slug: "australia",
    country: "Australia",
    lang: "en-AU",
    ogLocale: "en_AU",
    currency: "AUD",
    geoRegion: "AU",
    cities: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Gold Coast"],
    title: "Digital Marketing Agency Australia | SEO & Google Ads",
    h1: "Performance SEO, Paid Ads &amp; Creative Systems for Australian Brands.",
    description: "Remote digital marketing, technical SEO, Google & Meta Ads and fast websites for Sydney, Melbourne, Brisbane & Perth businesses. AUD pricing.",
    lead: "From competitive metro search markets in Sydney and Melbourne to fast-growing regional brands in Brisbane and Perth, we build lean acquisition and creative systems for commercial ROI.",
    challenges: [
      { h: "Rising CPCs in Sydney & Melbourne Search", p: "Competitive clicks in Sydney and Melbourne demand disciplined negative keyword lists, tightly themed ad groups, and fast conversion landing pages." },
      { h: "Short-Form Social Consistency", p: "Australian consumer and B2B brands need regular vertical video and sharp carousel design to stay visible across Instagram, LinkedIn, and TikTok." },
      { h: "Transparent Scope Without Lock-In", p: "Clear Basic, Standard, and Premium deliverables in AUD without locked-in 12-month agency retainers." }
    ],
    regionalLinks: [
      { href: "../services/seo-optimization.html", label: "Technical & On-Page SEO" },
      { href: "../services/google-ads-management.html", label: "Google Ads Management" },
      { href: "../google-meta-ads-management/", label: "Google & Meta Ads" },
      { href: "../industries/ecommerce-brands-nz/", label: "E-Commerce & Retail" },
      { href: "../industries/furniture-interiors-marketing/", label: "Furniture & Joinery" },
      { href: "../insights/digital-marketing-cost-australia.html", label: "Australian Marketing Costs" }
    ],
    localLinks: [
      { href: "../industries/furniture-interiors-marketing/", label: "Furniture & Interiors", note: "Lookbook creatives, product SEO and showroom funnels for Australian furniture makers and joinery studios." },
      { href: "../industries/builders-trades-nz/", label: "Builders & Trades", note: "Local SEO and quote funnels for Australian construction, renovation and home service businesses." },
      { href: "../industries/cleaning-services-marketing/", label: "Cleaning Services", note: "Map pack visibility and booking-focused websites for Australian commercial and domestic cleaners." },
      { href: "../insights/local-seo-checklist-small-business.html", label: "Local SEO Checklist", note: "A practical checklist covering Maps categories, service pages, schema and mobile speed." }
    ],
    faqs: [
      { q: "How does ORION.DIGITAL collaborate with Australian businesses?", a: "We work remotely with teams in Sydney, Melbourne, Brisbane, and Perth using structured briefs, scheduled check-ins, and direct Email or WhatsApp communication." },
      { q: "Can we view package pricing in Australian Dollars (AUD)?", a: "Yes. This page defaults to AUD display pricing converted from our transparent USD base rates, with final scope confirmed in writing before kickoff." },
      { q: "Which services suit Australian small businesses best?", a: "Most Australian SMEs start with technical SEO, Google Ads, or a fast website build, then add Meta Ads and social content once enquiries are consistent." },
      { q: "Do you work with Australian trades, retail and furniture brands?", a: "Yes. We support builders, furniture and joinery studios, e-commerce stores, cleaning companies and professional service firms across Australia." }
    ]
  },
  {
    slug: "united-kingdom",
    country: "United Kingdom",
    lang: "en-GB",
    ogLocale: "en_GB",
    currency: "GBP",
    geoRegion: "GB",
    cities: ["London", "Manchester", "Birmingham", "Edinburgh", "Bristol"],
    title: "Digital Marketing Agency UK | SEO, Ads & Web Design",
    h1: "Editorial Brand Design, SEO &amp; Paid Growth for UK Businesses.",
    description: "Remote UK digital marketing studio: technical SEO, Google & Meta Ads, branding and fast websites for London, Manchester & Birmingham firms. GBP pricing.",
    lead: "Built with British English editorial precision and lean remote delivery—helping UK startups, service firms, and e-commerce brands stand out without London agency overheads.",
    challenges: [
      { h: "Standing Out in Saturated UK Sectors", p: "Generic templates fail in competitive London, Manchester and Birmingham markets. Monochrome editorial craft paired with technical SEO creates immediate authority." },
      { h: "Paid Search Efficiency in GBP", p: "Structured campaign architecture and negative keyword hygiene reduce wasted ad spend across UK regional and national campaigns." },
      { h: "Core Web Vitals & Accessibility", p: "Clean semantic HTML5 websites engineered for mobile speed and clear user journeys." }
    ],
    regionalLinks: [
      { href: "../branding-identity-design/", label: "Branding & Visual Identity" },
      { href: "../services/seo-optimization.html", label: "Search Engine Optimisation" },
      { href: "../services/google-ads-management.html", label: "Google Ads Management" },
      { href: "../industries/education-coaching-marketing/", label: "Education & Coaching" },
      { href: "../industries/furniture-interiors-marketing/", label: "Furniture & Interiors" },
      { href: "../insights/social-media-management-cost-uk.html", label: "UK Social Media Cost Guide" }
    ],
    localLinks: [
      { href: "../industries/education-coaching-marketing/", label: "Education & Coaching", note: "Trust-led content and enrolment funnels for UK educators, academies and course providers." },
      { href: "../industries/furniture-interiors-marketing/", label: "Furniture & Interiors", note: "Editorial lookbooks and product SEO for UK furniture makers, joinery workshops and showrooms." },
      { href: "../industries/cleaning-services-marketing/", label: "Cleaning Companies", note: "Map pack visibility and quote forms for commercial and domestic cleaning firms." },
      { href: "../insights/social-media-management-cost-uk.html", label: "UK Social Media Cost Guide", note: "What UK agencies charge in GBP and what drives the monthly retainer." }
    ],
    faqs: [
      { q: "Do you write copy and metadata in British English?", a: "Yes. Our global and UK editorial copy follows British English conventions across websites, SEO metadata, and social campaigns." },
      { q: "How are UK projects billed?", a: "This page defaults to GBP display pricing; USD is our base billing currency with final scope confirmed in writing before work begins." },
      { q: "Which UK industries do you work with most?", a: "We work with UK education and coaching brands, furniture and interiors studios, cleaning companies and professional service firms, plus e-commerce brands selling nationwide." },
      { q: "Can you work alongside an in-house UK marketing team?", a: "Yes. We provide clear deliverables and shared documentation so in-house teams can run campaigns, content and reporting without duplication." }
    ]
  },
  {
    slug: "usa",
    country: "United States",
    lang: "en-US",
    ogLocale: "en_US",
    currency: "USD",
    geoRegion: "US",
    cities: ["New York", "Austin", "Los Angeles", "Chicago", "Miami"],
    title: "Digital Marketing Agency USA | SEO, Google & Meta Ads",
    h1: "High-Velocity SEO, Paid Acquisition &amp; Web Design for US Brands.",
    description: "Independent US digital marketing studio for startups, SaaS and service firms: technical SEO, paid ads, short-form video and fast web builds. USD pricing.",
    lead: "Senior creative and growth execution priced transparently in USD—helping US founders, SaaS products, and service businesses ship faster without bloated agency layers.",
    challenges: [
      { h: "High Cost-Per-Click in US Niches", p: "Intent-segmented Search campaigns and dedicated landing pages improve Quality Score and lower acquisition costs in New York, Austin and Chicago auctions." },
      { h: "Omnichannel Creative Velocity", p: "Pair static ad variations, 9:16 Reels edits, and LinkedIn carousels in a single cohesive sprint." },
      { h: "Fast Turnaround Without Lock-In", p: "Modular 2-to-21 day delivery cycles with full source-file and ad-account ownership." }
    ],
    regionalLinks: [
      { href: "../google-meta-ads-management/", label: "Google & Meta Ads" },
      { href: "../social-media-marketing-agency/", label: "Social Media Marketing" },
      { href: "../web-development-design/", label: "Web Engineering" },
      { href: "../services/seo-optimization.html", label: "SEO Optimisation" },
      { href: "../industries/ecommerce-brands-nz/", label: "E-Commerce & Retail" },
      { href: "../insights/seo-vs-google-ads-small-business.html", label: "SEO vs Google Ads" }
    ],
    localLinks: [
      { href: "../industries/ecommerce-brands-nz/", label: "E-Commerce & Retail", note: "Product SEO, Meta retargeting and promotional creatives for US direct-to-consumer brands." },
      { href: "../industries/real-estate-marketing/", label: "Real Estate Marketing", note: "Buyer and seller lead funnels, property Reels and local search for US brokerages." },
      { href: "../insights/seo-vs-google-ads-small-business.html", label: "SEO vs Google Ads Guide", note: "Compare speed to pipeline, CPC economics and the practical small-business budget split." },
      { href: "../insights/small-business-website-cost.html", label: "Website Cost Guide", note: "What a small business website costs in USD and which hidden fees to avoid." }
    ],
    faqs: [
      { q: "How do time-zone handoffs work for US clients?", a: "We run structured asynchronous updates alongside scheduled consultation calls aligned to US Eastern and Pacific mornings." },
      { q: "Do US clients keep full ownership of Google Ads and Meta assets?", a: "Yes. Media spend goes directly to Google or Meta from your billing profile, and all creative source files belong to you." },
      { q: "Which US industries see the fastest return from your packages?", a: "B2B and SaaS teams, professional services, e-commerce brands and real estate marketers typically see the fastest early return from focused SEO, paid ads and web builds." },
      { q: "How are US projects priced?", a: "Our base currency is USD, so US clients see exact published package rates. Every scope is confirmed in writing before work begins." }
    ]
  },
  {
    slug: "uae",
    country: "United Arab Emirates",
    lang: "en-AE",
    ogLocale: "en_GB",
    currency: "AED",
    geoRegion: "AE",
    cities: ["Dubai", "Abu Dhabi", "Sharjah"],
    title: "Digital Marketing Agency Dubai & UAE | SEO, Ads, Reels",
    h1: "Performance Marketing, Real Estate Funnels &amp; Branding for UAE.",
    description: "Remote marketing studio for Dubai, Abu Dhabi & Sharjah brokerages and B2B firms: Meta & Google Ads, property Reels, SEO and brand identity. AED pricing.",
    lead: "Supporting fast-moving UAE real estate brokerages, hospitality venues, and B2B enterprises with sharp visual identity, investor lead funnels, and search visibility.",
    challenges: [
      { h: "Lead Quality in Dubai Property & B2B Ads", p: "Broad targeting drains Dubai and Abu Dhabi budgets quickly. We structure qualifying landing copy, retargeting loops, and intent-focused Search terms." },
      { h: "Luxury Visual Positioning", p: "High-contrast editorial design, 9:16 property walkthrough Reels, and cohesive brand identity systems that build instant trust." },
      { h: "Multi-Market Investor Reach", p: "Reach local UAE buyers alongside UK, European, and GCC investors from one unified campaign strategy." }
    ],
    regionalLinks: [
      { href: "../industries/real-estate-marketing/", label: "Real Estate & Property Marketing" },
      { href: "../services/meta-ads-management.html", label: "Meta Ads Management" },
      { href: "../services/reels-short-video-editing.html", label: "Property & Brand Reels Editing" },
      { href: "../services/seo-optimization.html", label: "SEO Optimisation" },
      { href: "../insights/b2b-lead-generation-uae-uk-usa.html", label: "Dubai & UK Lead Generation Guide" },
      { href: "../insights/international-digital-marketing-guide.html", label: "International Growth Guide" }
    ],
    localLinks: [
      { href: "../industries/real-estate-marketing/", label: "Real Estate & Property", note: "Off-plan launch funnels, investor qualification and 9:16 walkthrough Reels for Dubai and Abu Dhabi brokerages." },
      { href: "../industries/furniture-interiors-marketing/", label: "Furniture & Interiors", note: "Showroom lookbooks, fitout enquiries and Meta retargeting for UAE furniture and joinery brands." },
      { href: "../services/logo-brand-identity.html", label: "Brand Identity Design", note: "Monochrome editorial identity systems for premium UAE service and property brands." },
      { href: "../insights/b2b-lead-generation-uae-uk-usa.html", label: "UAE, UK & USA Lead Gen Guide", note: "Compare search intent and Meta retargeting for high-ticket property and B2B leads." }
    ],
    faqs: [
      { q: "Do you work with Dubai real estate brokerages and SMEs remotely?", a: "Yes. We collaborate remotely with UAE brokerages, hospitality brands, and service firms—handling creative production, ad architecture, and web builds." },
      { q: "Are prices displayed in UAE Dirhams (AED)?", a: "Yes. Package pricing on this page converts automatically to AED from our transparent USD base rates, with scope confirmed in writing before kickoff." },
      { q: "Which UAE industries do you specialise in?", a: "Our UAE work focuses on real estate brokerages and developers, hospitality venues, furniture and interiors showrooms, and B2B firms targeting regional and international buyers." },
      { q: "Can you adapt campaigns for Arabic-speaking audiences?", a: "We deliver English-first brand systems and structured design files that your team can adapt for Arabic, alongside bilingual-ready web layouts." }
    ]
  },
  {
    slug: "saudi-arabia",
    country: "Saudi Arabia",
    lang: "en-SA",
    ogLocale: "en_GB",
    currency: "SAR",
    geoRegion: "SA",
    cities: ["Riyadh", "Jeddah", "Dammam", "Khobar"],
    title: "Digital Marketing Agency Saudi Arabia | SEO & Ads",
    h1: "Modern Brand Identity, SEO &amp; Paid Media for Saudi Businesses.",
    description: "Remote creative and digital marketing partner for Saudi businesses in Riyadh, Jeddah & Dammam: brand identity, SEO, paid ads and fast websites. SAR pricing.",
    lead: "As Saudi Arabia's commercial landscape accelerates across Riyadh and Jeddah, ambitious companies need fast websites, crisp brand systems, and measurable paid acquisition.",
    challenges: [
      { h: "Enterprise-Grade Visual Credibility", p: "Clean typography, structured vector identity systems, and responsive web interfaces tailored for modern B2B and consumer brands." },
      { h: "Search & Social Visibility", p: "Technical SEO architecture alongside Meta and Google Ads campaigns designed for commercial lead capture in Riyadh, Jeddah and the Eastern Province." },
      { h: "Agile Remote Execution", p: "Modular deliverables shipped in days with transparent SAR indicative pricing." }
    ],
    regionalLinks: [
      { href: "../branding-identity-design/", label: "Brand Identity Design" },
      { href: "../web-development-design/", label: "Website Design & Development" },
      { href: "../services/logo-brand-identity.html", label: "Logo & Brand Identity" },
      { href: "../google-meta-ads-management/", label: "Paid Acquisition" },
      { href: "../industries/real-estate-marketing/", label: "Real Estate Marketing" },
      { href: "../insights/international-digital-marketing-guide.html", label: "International Growth Guide" }
    ],
    localLinks: [
      { href: "../services/logo-brand-identity.html", label: "Logo & Brand Identity", note: "Vector logo systems and brand guidelines for Saudi enterprises and new ventures." },
      { href: "../services/website-design-development.html", label: "Website Design & Development", note: "Fast, semantic websites with bilingual-ready layouts for KSA audiences." },
      { href: "../industries/real-estate-marketing/", label: "Real Estate Marketing", note: "Project launch funnels and property Reels for Riyadh and Jeddah developers and brokerages." },
      { href: "../insights/international-digital-marketing-guide.html", label: "International Growth Guide", note: "How to structure market pages, currency context and remote delivery across regions." }
    ],
    faqs: [
      { q: "Can ORION.DIGITAL support English-language and bilingual-ready web builds?", a: "Yes. We build clean semantic web foundations and creative systems for KSA businesses targeting domestic and international partners." },
      { q: "Do you maintain a physical office in Riyadh?", a: "No—we operate strictly as a remote digital studio serving clients in Saudi Arabia and worldwide." },
      { q: "Which services do Saudi enterprises start with?", a: "Most KSA clients start with a fast website and brand identity refresh, then add technical SEO and Google or Meta Ads to capture commercial demand." },
      { q: "Are prices shown in Saudi Riyals (SAR)?", a: "Yes. This page defaults to SAR display pricing converted from our transparent USD base rates, with the final scope confirmed in writing before kickoff." }
    ]
  },
  {
    slug: "oman",
    country: "Oman",
    lang: "en-OM",
    ogLocale: "en_GB",
    currency: "OMR",
    geoRegion: "OM",
    cities: ["Muscat", "Salalah", "Sohar"],
    title: "Digital Marketing Agency Oman | SEO & Web Design",
    h1: "SEO, Web Design &amp; Social Growth for Businesses in Oman.",
    description: "Remote marketing studio for Muscat, Salalah & Sohar: website design, Google Business Profile SEO, social media and brand design. OMR pricing.",
    lead: "Helping Omani hospitality brands, service firms, and emerging ventures establish a standout digital presence, rank on Google, and convert online enquiries.",
    challenges: [
      { h: "Google Maps & Local Search Presence", p: "Structured Google Business Profile setup and technical SEO help customers in Muscat, Salalah and Sohar find your business first." },
      { h: "Consistent Social Storytelling", p: "Cohesive graphic design, Reels editing, and monthly content calendars that turn followers into direct enquiries." },
      { h: "Transparent OMR Pricing Context", p: "Indicative rates display clearly in Omani Rial (OMR) across every service package." }
    ],
    regionalLinks: [
      { href: "../services/google-business-profile-optimization.html", label: "Google Business Profile SEO" },
      { href: "../services/social-media-management.html", label: "Social Media Management" },
      { href: "../services/website-design-development.html", label: "Website Design & Development" },
      { href: "../industries/hospitality-local-services-nz/", label: "Hospitality & Local Business Marketing" },
      { href: "../industries/cleaning-services-marketing/", label: "Cleaning Services Marketing" },
      { href: "../insights/local-seo-checklist-small-business.html", label: "Local SEO Checklist" }
    ],
    localLinks: [
      { href: "../industries/hospitality-local-services-nz/", label: "Hospitality & Local Services", note: "Google Maps visibility, booking pages and Reels storytelling for Muscat and Salalah venues." },
      { href: "../services/google-business-profile-optimization.html", label: "Google Business Profile SEO", note: "Category, service and Q&A structuring for Omani local businesses—without fake addresses." },
      { href: "../industries/furniture-interiors-marketing/", label: "Furniture & Interiors", note: "Showroom enquiries and lookbook creatives for Omani furniture makers and joinery workshops." },
      { href: "../insights/local-seo-checklist-small-business.html", label: "Local SEO Checklist", note: "A practical checklist covering Maps categories, service pages, schema and mobile speed." }
    ],
    faqs: [
      { q: "How do businesses in Muscat start a project with ORION.DIGITAL?", a: "Submit a brief on our Contact page with your goals and timeline; we respond with a written scope and milestone plan." },
      { q: "Are prices shown in Omani Rials (OMR)?", a: "Yes. This page defaults to OMR display pricing converted from our transparent USD base rates, with the final scope confirmed in writing." },
      { q: "Which Omani industries do you support most?", a: "We support hospitality venues, local service firms, cleaning companies, furniture and joinery businesses, and education brands across Oman." },
      { q: "Can you set up our Google Business Profile for Muscat or Salalah?", a: "Yes. We structure categories, service descriptions, and Q&As for your profile while you keep ownership and verification of the listing." }
    ]
  },
  {
    slug: "singapore",
    country: "Singapore",
    lang: "en-SG",
    ogLocale: "en_SG",
    currency: "SGD",
    geoRegion: "SG",
    cities: ["Singapore"],
    focusHeading: "Built for Singapore SMEs, startups and local service brands.",
    title: "Digital Marketing Agency Singapore | SEO & Google Ads",
    h1: "Affordable SEO, Paid Ads &amp; Website Design for Singapore SMEs.",
    description: "Remote digital marketing studio for Singapore SMEs: SEO, Google and Meta Ads, social media and fast websites. Transparent SGD pricing.",
    lead: "A remote-first studio for Singapore restaurants, tuition centres, property agencies, renovation firms, clinics, salons and tech startups—senior execution, clear scope and no long retainers.",
    challenges: [
      { h: "Retainer Costs vs. SME Budgets", p: "Many Singapore agencies quote a monthly retainer before any measurable result. Our modular packages start focused, then scale only when enquiries justify it." },
      { h: "Crowded Search and Paid Auctions", p: "Property, finance, F&B and tuition keywords in Singapore are expensive. Intent-segmented Search campaigns, negative keyword hygiene and focused landing pages protect your budget." },
      { h: "Mobile-First, WhatsApp-First Buyers", p: "Most Singapore enquiries start on a phone. Fast pages, clear click-to-call and WhatsApp paths, and short forms reduce lost leads." }
    ],
    guide: [
      { h2: "Digital marketing agency Singapore: what local buyers compare", p: "Singapore buyers usually compare three things: a fixed deliverable list, the speed of the first reply, and proof of past work. Ask every shortlisted agency for the exact monthly outputs, who does the work, and whether you keep the ad accounts. A written scope is more useful than a long pitch deck." },
      { h2: "SEO services Singapore: affordable scope, no wasted spend", p: "Affordable SEO in Singapore rarely means the cheapest quote. It means a narrow scope: fix crawl and indexation, write one clear service page per offer, structure your Google Business Profile, and track calls and forms. Small and medium businesses often see map and local search movement before broad national rankings." },
      { h2: "Social media management Singapore: English first, Chinese ready", p: "Instagram, TikTok and LinkedIn carry most commercial social traffic in Singapore. Plan a monthly calendar with a clear English voice, then adapt key posts for Chinese-speaking customers where your audience needs it. Short vertical video and useful carousels usually outperform static posters." },
      { h2: "Website design services Singapore: speed on a 4G phone", p: "A Singapore website is judged on a phone, often on mobile data. That means compressed images, no heavy sliders, readable type and a form or WhatsApp button above the fold. Test Core Web Vitals before launch, not after, and keep the design system in your own code." },
      { h2: "Google Ads agency Singapore: control the auction", p: "Singapore Search auctions reward tight structure. Separate brand, competitor and generic terms; add negatives for jobs and free-template searches; and send each ad group to a page that matches the query. For clinics, property and renovation services, call tracking shows which keywords create real enquiries." },
      { h2: "Meta Ads agency Singapore: lead forms and WhatsApp", p: "Meta works well for Singapore F&B, beauty, tuition and renovation offers. Use one clear offer per campaign, a short instant form or WhatsApp click-to-chat, and a follow-up sequence. Collect consent for marketing messages at the point of capture so your list stays usable under Singapore data rules." },
      { h2: "Digital marketing for Singapore SMEs: start with one channel", p: "Choose the channel closest to your buyer's decision. Urgent services usually start with Google Search and a Google Business Profile. Visual products and impulse offers usually start with Meta and short video. Add the second channel only when the first produces consistent enquiries." },
      { h2: "Lead generation services Singapore: quality over volume", p: "A cheap lead list is not lead generation. Qualify with three or four form fields, state your service area and price range, and reply fast: response time decides many Singapore deals. Some SMEs use Enterprise Singapore grant schemes for capability projects; we share documentation on request but do not promise grant approval." },
      { h2: "Digital marketing packages Singapore: what sits inside", p: "Every package lists the number of pages, posts, ad builds or edits, the revision rounds and the delivery window. Prices on this page are indicative and shown in SGD for convenience; final scope, taxes and third-party ad budgets are confirmed in writing before work starts." }
    ],
    regionalLinks: [
      { href: "../services/seo-optimization.html", label: "SEO Optimisation" },
      { href: "../services/google-ads-management.html", label: "Google Ads Management" },
      { href: "../services/meta-ads-management.html", label: "Meta Ads Management" },
      { href: "../services/social-media-management.html", label: "Social Media Management" },
      { href: "../services/website-design-development.html", label: "Website Design & Development" },
      { href: "../web-development-design/", label: "Web Engineering Hub" },
      { href: "../insights/international-digital-marketing-guide.html", label: "International Growth Guide" }
    ],
    localLinks: [
      { href: "../industries/real-estate-marketing/", label: "Real Estate & Property", note: "Buyer and seller lead funnels, listing Reels and local search for Singapore property agencies." },
      { href: "../industries/furniture-interiors-marketing/", label: "Interiors & Renovation", note: "Project lookbooks, quotation enquiries and Meta retargeting for renovation contractors and interior studios." },
      { href: "../industries/education-coaching-marketing/", label: "Tuition & Education", note: "Enrolment funnels, class pages and trust content for tuition centres and course providers." },
      { href: "../industries/hospitality-local-services-nz/", label: "F&B and Local Services", note: "Google Maps visibility, menu pages and Reels storytelling for cafés, restaurants, salons and clinics." }
    ],
    faqs: [
      { q: "Do you have a physical office in Singapore?", a: "No. ORION.DIGITAL is a remote digital studio with no physical Singapore office. We work with Singapore businesses through scheduled calls, written briefs and shared documents." },
      { q: "Are prices shown in Singapore Dollars (SGD)?", a: "Yes. This page defaults to SGD display pricing converted from our transparent USD base rates. Final scope, deliverables and any applicable taxes are confirmed in writing before kickoff." },
      { q: "Which Singapore industries do you work with?", a: "We support F&B outlets, tuition centres, property agencies, renovation contractors and interior studios, dental and beauty clinics, e-commerce brands, technology startups and professional service firms." },
      { q: "How do you handle Singapore data and marketing rules?", a: "We collect marketing consent at the point of capture, keep opt-out records, and check the Do Not Call Registry before any outbound call or message, in line with the PDPA and the DNC provisions." },
      { q: "How quickly can a Singapore project start?", a: "Most projects start within 2 to 5 business days of written scope approval, with delivery windows from 2 to 21 days depending on the service." }
    ]
  }
];

for (const m of MARKETS) {
  const mDir = path.join(rootDir, m.slug);
  fs.mkdirSync(mDir, { recursive: true });
  const mPath = `${m.slug}/`;
  const mUrl = `${SITE_URL}/${mPath}`;
  const mSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `Digital Marketing Services — ${m.country}`,
        description: m.description,
        url: mUrl,
        inLanguage: m.lang,
        provider: { "@type": "ProfessionalService", name: "ORION.DIGITAL", url: `${SITE_URL}/` },
        areaServed: [
          { "@type": "Country", name: m.country },
          ...m.cities.map((c) => ({ "@type": "City", name: c }))
        ]
      },
      {
        "@type": "FAQPage",
        mainEntity: m.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a }
        }))
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: m.country, item: mUrl }
        ]
      }
    ]
  };

  fs.writeFileSync(
    path.join(mDir, "index.html"),
    layout({
      prefix: "../",
      pagePath: mPath,
      title: m.title,
      description: m.description,
      activeNav: "services",
      lang: m.lang,
      ogLocale: m.ogLocale,
      defaultCurrency: m.currency,
      geoRegion: m.geoRegion,
      geoPlacename: m.country,
      schemaJson: mSchema,
      bodyHtml: `
      <section class="page-hero">
        <div class="container">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="../">Home</a> <span aria-hidden="true">/</span> <span>${esc(m.country)}</span>
          </nav>
          <span class="eyebrow">REGIONAL MARKET // ${esc(m.country.toUpperCase())} &middot; ${esc(m.cities.join(" · "))}</span>
          <h1 class="section-title" style="margin-top: 0.75rem;">${m.h1}</h1>
          <p class="section-lead" style="margin-top: 1rem;">${esc(m.lead)}</p>
          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.75rem;">
            <a class="btn btn--primary-light" href="../contact.html?country=${encodeURIComponent(m.country)}">Get a Free ${esc(m.country)} Growth Strategy</a>
            <a class="btn btn--outline-light" href="../services.html">Explore All 15 Services</a>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <span class="eyebrow">MARKET FOCUS // ${esc(m.country.toUpperCase())}</span>
          <h2 class="section-title" style="margin-top: 0.5rem; margin-bottom: 1.5rem;">${m.focusHeading || `Built for businesses in ${esc(m.cities.slice(0, 3).join(", "))} &amp; nationwide.`}</h2>
          <div class="pillar-grid">
            ${m.challenges.map((ch) => `
            <div class="pillar-card">
              <h3>${esc(ch.h)}</h3>
              <p style="margin-top: 0.5rem; color: var(--fg-muted);">${esc(ch.p)}</p>
            </div>`).join("")}
          </div>
        </div>
      </section>

      ${Array.isArray(m.guide) && m.guide.length > 0
        ? `<section class="section">
        <div class="container" style="max-width: 82ch;">
          <span class="eyebrow">LOCAL MARKET NOTES // ${esc(m.country.toUpperCase())}</span>
          <h2 class="section-title" style="margin-top: 0.5rem; margin-bottom: 1rem;">What ${esc(m.country)} buyers actually compare.</h2>
          ${m.guide
            .map(
              (g) => `<h3 style="font-size: 1.2rem; margin: 1.65rem 0 0.5rem;">${esc(g.h2)}</h3>
          <p style="color: var(--fg-muted);">${esc(g.p)}</p>`
            )
            .join("")}
        </div>
      </section>`
        : ""}

      <section class="section">
        <div class="container">
          <div class="section-header section-header--split">
            <div>
              <span class="eyebrow">INDICATIVE PACKAGES (${esc(m.currency)} VIEW)</span>
              <h2 class="section-title" style="margin-top: 0.5rem;">Core Growth Solutions.</h2>
            </div>
            <a class="btn btn--outline-light" href="../portfolio.html">View Case Studies</a>
          </div>
          <div class="services-grid">
            ${SERVICES.slice(0, 6).map((s) => `
            <article class="service-card">
              <div class="service-card__media"><img src="../${s.thumbnail}" alt="${esc(s.title)} for ${esc(m.country)} businesses" width="800" height="500" loading="lazy"></div>
              <div class="service-card__body">
                <div class="service-card__meta"><span>${esc(s.category)}</span><span data-price-usd="${s.startingPrice}" data-price-prefix="From " data-price-suffix="*">From $${s.startingPrice}*</span></div>
                <h3 class="service-card__title">${esc(s.title)}</h3>
                <p class="service-card__desc">${esc(s.shortDescription)}</p>
                <div class="service-card__actions">
                  <a class="btn btn--sm btn--primary-light" href="../services/${s.slug}.html">View Details</a>
                  <a class="btn btn--sm btn--outline-light" href="../contact.html?service=${encodeURIComponent(s.title)}">Enquire</a>
                </div>
              </div>
            </article>`).join("")}
          </div>
          <p class="metrics-footnote" data-pricing-footnote>
            Prices are displayed in your selected currency for convenience. Final pricing depends on project scope, requirements and agreed deliverables. Advertising budgets, hosting, domains and third-party tools are billed separately.
          </p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <span class="eyebrow">LOCAL INDUSTRIES &amp; MARKET GUIDES // ${esc(m.country.toUpperCase())}</span>
          <h2 class="section-title" style="margin-top: 0.5rem; margin-bottom: 1.5rem;">Sector expertise and guides for ${esc(m.country)} businesses.</h2>
          <div class="silo-links-grid">
            ${m.localLinks.map((ll) => `
            <a class="silo-link-card" href="${ll.href}">
              <span class="eyebrow">LOCAL FOCUS</span>
              <h3>${esc(ll.label)}</h3>
              <p style="color: var(--fg-muted); font-size: 0.9rem;">${esc(ll.note)}</p>
            </a>`).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <span class="eyebrow">FREQUENTLY ASKED QUESTIONS // ${esc(m.country.toUpperCase())}</span>
          <h2 class="section-title" style="margin-top: 0.5rem; margin-bottom: 1.5rem;">Remote Collaboration, Pricing &amp; Local Support.</h2>
          <div class="faq-list">
            ${m.faqs.map((f, i) => `
            <div class="faq-item">
              <button class="faq-trigger" type="button" aria-expanded="false" aria-controls="mkt-faq-${i}">
                <span>${esc(f.q)}</span><span class="faq-icon" aria-hidden="true">+</span>
              </button>
              <div id="mkt-faq-${i}" class="faq-panel" hidden>${esc(f.a)}</div>
            </div>`).join("")}
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem;">
            ${m.regionalLinks.map((rl) => `<a class="btn btn--sm btn--outline-light" href="${rl.href}">${esc(rl.label)}</a>`).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container editorial-split">
          <div>
            <span class="eyebrow">EXECUTION METHODOLOGY</span>
            <h2 style="font-size: 1.65rem; margin: 0.5rem 0 1rem;">How we turn industry demand into pipeline.</h2>
            <p style="color: var(--fg-muted); margin-bottom: 1rem;">
              We align high-intent search capture, clean landing architecture, and disciplined creative production so your budget targets buyers actively looking for your service—while you retain 100% ownership of your ad accounts, website code, and domains.
            </p>
            <p style="color: var(--fg-muted);">
              Supported across our remote delivery markets: <a href="../../united-kingdom/">United Kingdom</a>, <a href="../../usa/">United States</a>, <a href="../../australia/">Australia</a>, <a href="../../new-zealand/">New Zealand</a>, <a href="../../singapore/">Singapore</a>, <a href="../../uae/">UAE</a>, <a href="../../saudi-arabia/">Saudi Arabia</a>, and <a href="../../oman/">Oman</a>.
            </p>
          </div>
          <div class="pillar-card">
            <h3>Start With a Tailored Growth Strategy</h3>
            <p style="color: var(--fg-muted); margin: 0.5rem 0 1.25rem;">Share your target city or country, current website, and monthly goals to receive a structured scope and package recommendation.</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
              <a class="btn btn--sm btn--primary-light" href="../../contact.html">Book Free Consultation</a>
              <a class="btn btn--sm btn--outline-light" href="../../services.html">Compare All 15 Services</a>
            </div>
          </div>
        </div>
      </section>
      `,
    })
  );
}

// 10. robots.txt & sitemap.xml
fs.writeFileSync(
  path.join(rootDir, "robots.txt"),
  `User-agent: *\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\nSitemap: ${SITE_URL}/sitemap-index.xml\n`,
  "utf8"
);

const allPages = [
  { path: "", changefreq: "weekly", priority: "1.0" },
  ...MARKETS.map((m) => ({ path: `${m.slug}/`, changefreq: "weekly", priority: "0.95" })),
  ...SILO_HUBS.map((h) => ({ path: `${h.slug}/`, changefreq: "weekly", priority: "0.95" })),
  ...INDUSTRIES.map((i) => ({ path: `industries/${i.slug}/`, changefreq: "monthly", priority: "0.9" })),
  { path: "insights/", changefreq: "weekly", priority: "0.9" },
  ...INSIGHTS.map((a) => ({ path: `insights/${a.slug}.html`, changefreq: "monthly", priority: "0.85" })),
  { path: "about.html", changefreq: "monthly", priority: "0.9" },
  { path: "services.html", changefreq: "weekly", priority: "0.9" },
  { path: "portfolio.html", changefreq: "weekly", priority: "0.9" },
  { path: "contact.html", changefreq: "monthly", priority: "0.9" },
  { path: "privacy.html", changefreq: "yearly", priority: "0.4" },
  { path: "terms.html", changefreq: "yearly", priority: "0.4" },
  ...SERVICES.map((s) => ({ path: `services/${s.slug}.html`, changefreq: "monthly", priority: "0.8" })),
  ...PORTFOLIO.map((p) => ({ path: `portfolio/${p.slug}.html`, changefreq: "monthly", priority: "0.8" })),
];

fs.writeFileSync(
  path.join(rootDir, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allPages
    .map((p) => `  <url><loc>${SITE_URL}/${p.path}</loc><lastmod>${BUILD_DATE}</lastmod><changefreq>${p.changefreq}</changefreq><priority>${p.priority}</priority></url>`)
    .join("\n")}\n</urlset>\n`,
  "utf8"
);

// A sitemap index gives Google a second fetch path to the same XML sitemap.
fs.writeFileSync(
  path.join(rootDir, "sitemap-index.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${SITE_URL}/sitemap.xml</loc><lastmod>${BUILD_DATE}</lastmod></sitemap>\n</sitemapindex>\n`,
  "utf8"
);

console.log(`Generated 7 root subpages, ${SILO_HUBS.length} silo hubs, ${INDUSTRIES.length} industry pages, ${INSIGHTS.length + 1} insights pages, ${SERVICES.length} service pages, ${PORTFOLIO.length} portfolio pages, robots.txt, sitemap.xml, and sitemap-index.xml.`);
