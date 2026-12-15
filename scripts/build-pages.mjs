import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const rootDir = path.resolve("c:/Users/Lenovo/Downloads/New Project/orion-digital");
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

  const hreflangTags =
    robots.indexOf("noindex") === -1
      ? `\n  <link rel="alternate" hreflang="en-NZ" href="${esc(canonicalUrl)}">\n  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}">`
      : "";

  return `<!DOCTYPE html>
<html lang="en-NZ">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${esc(robots)}">
  <meta name="geo.region" content="NZ">
  <meta name="geo.placename" content="New Zealand">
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
  <link rel="canonical" href="${esc(canonicalUrl)}">${hreflangTags}
  <link rel="apple-touch-icon" href="${prefix}assets/images/logo/orion-logo.jpg">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_NZ">
  <meta property="og:site_name" content="ORION.DIGITAL">
  <meta property="og:url" content="${esc(canonicalUrl)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="ORION.DIGITAL — Digital Marketing, SEO &amp; Web Design Studio New Zealand">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${OG_IMAGE}">
  <meta name="twitter:image:alt" content="ORION.DIGITAL — Digital Marketing, SEO &amp; Web Design Studio New Zealand">
  <link rel="icon" type="image/svg+xml" href="${prefix}assets/icons/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap">
  <link rel="stylesheet" href="${prefix}assets/css/style.css">
  <link rel="stylesheet" href="${prefix}assets/css/responsive.css">
  <link rel="stylesheet" href="${prefix}assets/css/animations.css">
  ${schemaTag}
</head>
<body data-root-prefix="${prefix}">
  <a class="skip-link" href="#main-content">Skip to content</a>

  <div id="orion-cursor" class="custom-cursor" aria-hidden="true">
    <div class="custom-cursor__ring">
      <span class="custom-cursor__label"></span>
    </div>
  </div>

  <header class="site-header">
    <div class="container nav-inner">
      <a class="brand-mark" href="${prefix}" data-brand-logo aria-label="ORION.DIGITAL Home">
        <span class="brand-mark__badge" aria-hidden="true">OD</span>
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
    title: "About ORION.DIGITAL — NZ Digital Marketing & Creative Studio",
    description: "Learn about ORION.DIGITAL, an independent digital marketing and creative studio with 5+ years experience serving businesses across New Zealand and globally.",
    activeNav: "about",
    schemaJson: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "AboutPage",
          "name": "About ORION.DIGITAL",
          "url": `${SITE_URL}/about.html`,
          "inLanguage": "en-NZ",
          "mainEntity": {
            "@type": "ProfessionalService",
            "name": "ORION.DIGITAL",
            "url": `${SITE_URL}/`,
            "logo": OG_IMAGE,
            "sameAs": ["https://www.instagram.com/oriondigital.co/", "https://www.fiverr.com/saqlainfarouk01", "https://github.com/oriondigitalco"],
            "areaServed": [
              { "@type": "Country", "name": "New Zealand" },
              { "@type": "City", "name": "Auckland" },
              { "@type": "City", "name": "Wellington" },
              { "@type": "City", "name": "Christchurch" },
              { "@type": "City", "name": "Hamilton" },
              { "@type": "City", "name": "Tauranga" }
            ],
            "description": "Independent creative and digital marketing studio with over 5 years of experience serving New Zealand and global businesses with SEO, social media management, paid advertising, branding, and web development."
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
            <p style="color: var(--fg-muted);">Social media management, SEO optimisation, paid campaigns, branding, video editing, and web development for NZ and global brands.</p>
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
            <p style="color: var(--fg-muted);">Basic, Standard, and Premium tiers with transparent NZD / USD billing adapted to your growth stage.</p>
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
    title: "Digital Marketing, SEO & Web Design Services NZ | ORION",
    description: "Explore 15 digital marketing, SEO optimisation, Google & Meta Ads, branding, video, and web design packages for New Zealand businesses.",
    activeNav: "services",
    includeServicesScripts: true,
    schemaJson: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "name": "ORION.DIGITAL Services & Packages",
          "url": `${SITE_URL}/services.html`,
          "inLanguage": "en-NZ",
          "description": "15 modular digital marketing, SEO optimisation, branding, video editing, and web development services for New Zealand and global businesses."
        },
        {
          "@type": "OfferCatalog",
          "name": "ORION.DIGITAL Service Catalogue",
          "itemListElement": SERVICES.map((s) => ({
            "@type": "Offer",
            "priceCurrency": "NZD",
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
          Search and filter across all 15 services. Every service includes Basic, Standard, and Premium tiers in New Zealand Dollars (NZ$).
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
            <div class="service-card__media"><img src="./${s.thumbnail}" alt="${esc(s.title)} — ORION.DIGITAL New Zealand Service" width="800" height="500" loading="lazy"></div>
            <div class="service-card__body">
              <div class="service-card__meta"><span>${esc(s.category)}</span><span>${esc(s.deliveryTime)}</span></div>
              <h3 class="service-card__title">${esc(s.title)}</h3>
              <p class="service-card__desc">${esc(s.shortDescription)}</p>
              <div class="service-card__price-row"><span class="eyebrow">Starting at</span><span class="service-card__price" data-price-nzd="${s.startingPrice}" data-price-suffix="*">NZ$${s.startingPrice}*</span></div>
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
          * Starting rates are in New Zealand Dollars (NZ$). USD billing is available on request for international clients. Custom scopes are confirmed in writing prior to kickoff. Advertising spend, hosting, domains, and third-party tools are billed separately.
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
    title: "Selected Work & Digital Marketing Case Studies | ORION NZ",
    description: "Explore ORION.DIGITAL case studies across education, tech, retail, and creative brands—showcasing SEO, social media growth, and high-impact design.",
    activeNav: "portfolio",
    schemaJson: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "name": "Selected Work & Case Studies | ORION.DIGITAL",
          "url": `${SITE_URL}/portfolio.html`,
          "inLanguage": "en-NZ"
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
    title: "Book a Free SEO & Marketing Consultation NZ | ORION.DIGITAL",
    description: "Book a free strategy consultation with ORION.DIGITAL. Serving Auckland, Wellington, Christchurch, and New Zealand businesses with SEO, ads, and web design.",
    activeNav: "contact",
    schemaJson: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "ContactPage",
          "name": "Contact ORION.DIGITAL",
          "url": `${SITE_URL}/contact.html`,
          "inLanguage": "en-NZ"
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
        <span class="eyebrow">ENQUIRIES &amp; CONSULTATIONS &middot; NEW ZEALAND &amp; GLOBAL</span>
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
            Serving businesses across New Zealand (Auckland, Wellington, Christchurch, Hamilton, Tauranga) and international partners worldwide.
          </p>
          <div class="pillar-card" style="margin-top: 1.5rem;">
            <h3>Transparent Billing &amp; Ownership</h3>
            <p style="color: var(--fg-muted);">Paid advertising budgets, domain registration, web hosting, and paid third-party software subscriptions are billed separately so you retain 100% direct ownership. Invoices available in NZD or USD.</p>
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
            <input id="enquiry-website" class="form-control" type="url" name="website" placeholder="https://yourbusiness.co.nz" autocomplete="url">
          </div>

          <div hidden aria-hidden="true">
            <label for="enquiry-honeypot">Leave this empty</label>
            <input id="enquiry-honeypot" type="text" name="company_url" tabindex="-1" autocomplete="off">
          </div>

          <div class="form-field">
            <label class="form-label" for="enquiry-country">City / Country *</label>
            <input id="enquiry-country" class="form-control" type="text" name="country" placeholder="e.g., New Zealand (Auckland, Wellington, Christchurch)" required aria-describedby="enquiry-country-error">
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
            <label class="form-label" for="enquiry-budget">Estimated Budget (NZD / USD Flexible)</label>
            <select id="enquiry-budget" class="form-control" name="budget">
              <option value="Under NZ$100">Under NZ$100</option>
              <option value="NZ$100 - NZ$300">NZ$100 &ndash; NZ$300</option>
              <option value="NZ$300 - NZ$800">NZ$300 &ndash; NZ$800</option>
              <option value="NZ$800+">NZ$800+</option>
            </select>
          </div>

          <div class="form-field form-field--full">
            <label class="form-label" for="enquiry-description">Project Description *</label>
            <textarea id="enquiry-description" class="form-control" name="description" required placeholder="Tell us about your brand, goals, timeline, and links..." aria-describedby="enquiry-description-error"></textarea>
            <span id="enquiry-description-error" class="form-error" role="alert"></span>
          </div>

          <div class="form-field form-field--full">
            <button class="btn btn--primary-light btn-magnetic" type="submit">Generate Formatted Enquiry</button>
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
    description: "Privacy policy explaining how ORION.DIGITAL handles website visits, consultation briefs, analytics, and client data protection in New Zealand & worldwide.",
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
    description: "Service terms, written scope confirmation, transparent NZD/USD pricing, third-party ad spend billing, and 100% client asset ownership at ORION.DIGITAL.",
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
        <p style="margin-bottom: 1.5rem; color: var(--fg-muted);">Listed package prices represent starting rates in New Zealand Dollars (NZ$), with USD billing available on request for international clients. Exact deliverables, timelines, and milestones are confirmed in writing prior to project kickoff.</p>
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
        inLanguage: "en-NZ",
        provider: { "@type": "ProfessionalService", name: "ORION.DIGITAL", url: `${SITE_URL}/` },
        areaServed: [
          { "@type": "Country", name: "New Zealand" },
          { "@type": "City", name: "Auckland" },
          { "@type": "City", name: "Wellington" },
          { "@type": "City", name: "Christchurch" },
          { "@type": "City", name: "Hamilton" },
          { "@type": "City", name: "Tauranga" }
        ],
        offers: {
          "@type": "Offer",
          priceCurrency: "NZD",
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
            <span class="eyebrow">${esc(s.category)} &middot; <span data-price-nzd="${s.startingPrice}" data-price-prefix="Starting at " data-price-suffix="*">Starting at NZ$${s.startingPrice}*</span></span>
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
            <span class="eyebrow">PACKAGES &amp; PRICING (NZD)</span>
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
              <div class="package-card__price" data-price-nzd="${pkg.price}" data-price-suffix="*">NZ$${pkg.price}*</div>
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
                  <th>BASIC (<span data-price-nzd="${s.packages.basic.price}" data-price-suffix="*">NZ$${s.packages.basic.price}*</span>)</th>
                  <th>STANDARD (<span data-price-nzd="${s.packages.standard.price}" data-price-suffix="*">NZ$${s.packages.standard.price}*</span>)</th>
                  <th>PREMIUM (<span data-price-nzd="${s.packages.premium.price}" data-price-suffix="*">NZ$${s.packages.premium.price}*</span>)</th>
                </tr>
              </thead>
              <tbody>
                <tr><td><strong>Scope</strong></td><td>${esc(s.packages.basic.deliverables)}</td><td>${esc(s.packages.standard.deliverables)}</td><td>${esc(s.packages.premium.deliverables)}</td></tr>
                <tr><td><strong>Delivery</strong></td><td>${esc(s.packages.basic.deliveryTime)}</td><td>${esc(s.packages.standard.deliveryTime)}</td><td>${esc(s.packages.premium.deliveryTime)}</td></tr>
                <tr><td><strong>Revisions</strong></td><td>${esc(s.packages.basic.revisions)}</td><td>${esc(s.packages.standard.revisions)}</td><td>${esc(s.packages.premium.revisions)}</td></tr>
              </tbody>
            </table>
          </div>
          <p class="metrics-footnote" data-pricing-footnote>* Starting rates are in New Zealand Dollars (NZ$). USD billing is available on request for international clients. Custom scopes are confirmed in writing prior to kickoff. ${esc(s.expenseNote)}</p>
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
                <div class="service-card__meta"><span>${esc(r.category)}</span><span data-price-nzd="${r.startingPrice}" data-price-prefix="From " data-price-suffix="*">From NZ$${r.startingPrice}*</span></div>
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
        inLanguage: "en-NZ",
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
              </div>
              <div class="pillar-card">
                <h3>Start a Similar Project</h3>
                <p style="margin-top: 0.5rem; margin-bottom: 1rem; color: var(--fg-muted);">Looking for similar results in New Zealand or globally? Explore our full service catalogue or book a free consultation.</p>
                <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
                  <a class="btn btn--sm btn--primary-light" href="../contact.html">Book Free Consultation</a>
                  <a class="btn btn--sm btn--outline-light" href="../services.html">Explore Services</a>
                </div>
              </div>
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
    title: "Google & Meta Ads Management NZ | ORION.DIGITAL",
    h1: "High-Intent Google Ads &amp; Meta Ads Management.",
    description: "Scale qualified leads across New Zealand with intent-driven Google Search campaigns, Meta prospecting funnels, conversion tracking & 100% account ownership.",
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
    title: "Social Media Marketing Agency NZ | ORION.DIGITAL",
    h1: "Social Media Management, Reels &amp; Brand Growth.",
    description: "Consistent content calendars, short-form Reels & Shorts editing, profile optimisation, and social strategy for New Zealand and international brands.",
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
    title: "Web Development & Design NZ | ORION.DIGITAL",
    h1: "Fast, SEO-Engineered Websites Built for Conversion.",
    description: "Custom responsive website design and semantic HTML5 development for New Zealand businesses. Sub-second Core Web Vitals, accessibility & SEO architecture.",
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
    title: "Branding & Identity Design NZ | ORION.DIGITAL",
    h1: "Minimalist Logo Systems &amp; Brand Identity Design.",
    description: "Distinctive logo design, monochrome & colour brand guidelines, social creatives, posters, and YouTube thumbnails for modern New Zealand & global brands.",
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
    h1: "Local SEO &amp; Google Business Profile Optimisation for NZ.",
    description: "Attract more local customers in Auckland, Wellington, Christchurch & across New Zealand with compliant Google Business Profile & local SEO.",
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
      { q: "How much does Local SEO setup cost?", a: "Google Business Profile Optimisation starts at NZ$79 and Technical/Local On-Page SEO starts at NZ$149." }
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
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: hub.title.replace(" | ORION.DIGITAL", ""),
        description: hub.description,
        url: hubUrl,
        inLanguage: "en-NZ",
        provider: { "@type": "ProfessionalService", name: "ORION.DIGITAL", url: `${SITE_URL}/` },
        areaServed: [
          { "@type": "Country", "name": "New Zealand" },
          { "@type": "City", "name": "Auckland" },
          { "@type": "City", "name": "Wellington" },
          { "@type": "City", "name": "Christchurch" }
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
            <a class="btn btn--primary-light" href="../contact.html">Book a Free NZ Consultation</a>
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
              <div class="service-card__media"><img src="../${s.thumbnail}" alt="${esc(s.title)} — ORION.DIGITAL New Zealand" width="800" height="500" loading="lazy"></div>
              <div class="service-card__body">
                <div class="service-card__meta"><span>${esc(s.category)}</span><span data-price-nzd="${s.startingPrice}" data-price-prefix="From " data-price-suffix="*">From NZ$${s.startingPrice}*</span></div>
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
            * Starting rates are in New Zealand Dollars (NZ$). Prices adapt automatically to your local currency when browsing internationally. Custom scopes are confirmed in writing prior to kickoff.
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
      `,
    })
  );
}

// 9C. Industry-Specific Client Acquisition Pages (NZ & International)
const INDUSTRIES = [
  {
    slug: "builders-trades-nz",
    eyebrow: "INDUSTRY 01 // TRADES & CONSTRUCTION NZ",
    title: "Digital Marketing for Builders & Trades NZ | ORION.DIGITAL",
    h1: "Lead Generation &amp; Websites for Builders, Plumbers &amp; Trades in NZ.",
    description: "Get consistent local job enquiries across Auckland, Wellington & Christchurch with tradie SEO, Google Ads, and fast websites built for NZ builders.",
    lead: "Homeowners and commercial clients search Google first when hiring builders, carpenters, plumbers, and electricians. We structure your search presence so qualified local jobs land directly in your inbox.",
    problems: [
      "Relying 100% on word-of-mouth or expensive lead-reseller platforms that send the same quote to 5 competitors.",
      "Outdated or slow websites that fail to showcase finished workmanship on mobile phones.",
      "Incomplete Google Business Profiles missing service suburbs, categories, and clear quote CTAs."
    ],
    recommended: [
      { slug: "google-business-profile-optimization", reason: "Capture local suburb searches on Google Maps." },
      { slug: "google-ads-management", reason: "Appear immediately when NZ homeowners search emergency or renovation terms." },
      { slug: "website-design-development", reason: "Fast, mobile-first project showcase with instant quote request forms." }
    ],
    guideLink: { href: "../../insights/digital-marketing-builders-trades-nz.html", label: "Read: Digital Marketing Guide for NZ Builders & Tradespeople" }
  },
  {
    slug: "real-estate-marketing",
    eyebrow: "INDUSTRY 02 // REAL ESTATE & PROPERTY",
    title: "Real Estate Digital Marketing Agency | ORION.DIGITAL",
    h1: "Qualified Buyer &amp; Off-Plan Leads for Real Estate Brokerages.",
    description: "High-intent Google & Meta Ads, 9:16 property walkthrough Reels, and SEO landing pages for real estate agencies in New Zealand, Dubai & globally.",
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
    guideLink: { href: "../../insights/google-ads-vs-meta-ads-nz.html", label: "Read: Google Ads vs Meta Ads for High-Ticket Lead Generation" }
  },
  {
    slug: "ecommerce-brands-nz",
    eyebrow: "INDUSTRY 03 // E-COMMERCE & RETAIL NZ",
    title: "E-Commerce Digital Marketing Agency NZ | ORION.DIGITAL",
    h1: "Scale Online Store Sales Without Bloated Agency Retainers.",
    description: "Product SEO, Meta Ads retargeting funnels, and conversion-focused creative assets for New Zealand & international e-commerce brands.",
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
    guideLink: { href: "../../insights/seo-cost-new-zealand.html", label: "Read: How Much Does SEO Cost in New Zealand?" }
  },
  {
    slug: "hospitality-local-services-nz",
    eyebrow: "INDUSTRY 04 // HOSPITALITY & LOCAL SERVICES NZ",
    title: "Hospitality &amp; Local Business Marketing NZ | ORION.DIGITAL",
    h1: "More Bookings &amp; Foot Traffic for NZ Hospitality &amp; Local Services.",
    description: "Google Maps visibility, short-form Reels storytelling, and clean websites for New Zealand restaurants, cafés, cleaning firms & local services.",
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
    guideLink: { href: "../../insights/website-design-cost-nz.html", label: "Read: How Much Does Website Design Cost in New Zealand?" }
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
        inLanguage: "en-NZ",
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
                <div class="service-card__meta"><span>${esc(s.category)}</span><span data-price-nzd="${s.startingPrice}" data-price-prefix="From " data-price-suffix="*">From NZ$${s.startingPrice}*</span></div>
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
      `,
    })
  );
}

// 9D. Topical Authority Content Hub (/insights/)
const INSIGHTS = [
  {
    slug: "seo-cost-new-zealand",
    title: "How Much Does SEO Cost in New Zealand? (NZD Guide)",
    metaTitle: "How Much Does SEO Cost in New Zealand? | ORION.DIGITAL",
    description: "Realistic New Zealand SEO pricing in NZD: compare freelance, local NZ agency retainers, fixed-price audits & lean remote options for SMEs.",
    date: "2026-12-15",
    readTime: "5 min read",
    ctaService: "SEO Optimisation",
    ctaHref: "../seo-services-new-zealand/",
    ctaLabel: "Explore NZ SEO Services",
    sections: [
      { h2: "Typical New Zealand SEO Pricing Benchmarks (NZD)", p: "Across New Zealand, ongoing monthly SEO retainers from Auckland, Wellington, and Christchurch agencies typically range from NZ$750 to NZ$1,000+ per month (+ GST) for entry-level local plans, and NZ$1,200 to NZ$2,500+ per month (+ GST) for competitive national growth campaigns. One-off technical SEO setups and audits commonly range between NZ$1,000 and NZ$2,500." },
      { h2: "Why Agency Retainers Often Feel Expensive for SMEs", p: "Traditional brick-and-mortar agencies carry city-centre office leases and layered account management costs. When you work with a lean remote digital studio like ORION.DIGITAL, your budget goes directly into technical audits, schema engineering, keyword mapping, and on-page execution—with modular starting packages from NZ$149." },
      { h2: "What Should Be Included Before You Pay", p: "Before committing to any SEO provider, verify four essentials: 1) Full ownership of Google Search Console and GA4, 2) Clear keyword mapping per landing page without cannibalisation, 3) Valid JSON-LD structured data and Core Web Vitals checks, and 4) Honest reporting with zero fake '#1 ranking guarantees'." }
    ]
  },
  {
    slug: "website-design-cost-nz",
    title: "How Much Does Website Design Cost in New Zealand?",
    metaTitle: "How Much Does Website Design Cost in NZ? | ORION.DIGITAL",
    description: "Compare New Zealand small business website design costs in NZD—freelancers, agencies, and high-speed static builds with zero vendor lock-in.",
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
    ctaLabel: "View NZ Trades Marketing Solutions",
    sections: [
      { h2: "Step 1: Own Local Suburb Searches on Google Maps", p: "Before spending heavily on ads, ensure your Google Business Profile lists accurate primary and secondary trade categories, service suburbs (e.g., North Shore, East Auckland, Lower Hutt, Riccarton), and real photos of completed jobs." },
      { h2: "Step 2: Replace Slow Brochure Sites with Fast Quote Funnels", p: "Homeowners browsing on mobile decide in seconds whether a builder looks trustworthy. Show real project photos, clear areas served, licensing/credentials, and a short 4-field quote request form." },
      { h2: "Step 3: Layer High-Intent Search Ads During Quiet Months", p: "Combine organic local SEO with targeted Google Search campaigns focused strictly on high-margin jobs (renovations, extensions, new builds) while excluding irrelevant DIY search terms via negative keywords." }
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
    title: "NZ Digital Marketing & SEO Insights | ORION.DIGITAL",
    description: "Practical, research-backed guides on SEO costs, website pricing, Google Ads vs Meta Ads, and local lead generation for New Zealand businesses.",
    activeNav: "services",
    schemaJson: {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "CollectionPage", name: "ORION.DIGITAL Insights", url: `${SITE_URL}/insights/`, inLanguage: "en-NZ" },
        { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` }, { "@type": "ListItem", position: 2, name: "Insights", item: `${SITE_URL}/insights/` }] }
      ]
    },
    bodyHtml: `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="../">Home</a> <span aria-hidden="true">/</span> <span>Insights</span>
        </nav>
        <span class="eyebrow">TOPICAL AUTHORITY HUB // NEW ZEALAND</span>
        <h1 class="section-title" style="margin-top: 0.75rem;">Digital Marketing &amp; SEO Guides for NZ Businesses.</h1>
        <p class="section-lead" style="margin-top: 1rem;">
          Transparent cost breakdowns, strategy comparisons, and practical growth playbooks written for New Zealand founders and marketing teams.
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
        inLanguage: "en-NZ",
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

  fs.writeFileSync(
    path.join(insightsDir, `${art.slug}.html`),
    layout({
      prefix: "../",
      pagePath: artPath,
      title: art.metaTitle,
      description: art.description,
      activeNav: "services",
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

          <div class="pillar-card" style="margin-top: 2rem;">
            <span class="eyebrow">NEXT STEP</span>
            <h3 style="margin-top: 0.4rem;">Ready to apply this for your business?</h3>
            <p style="margin: 0.5rem 0 1.25rem; color: var(--fg-muted);">Explore our transparent packages or request a free digital growth consultation tailored to your goals.</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
              <a class="btn btn--sm btn--primary-light" href="../contact.html?service=${encodeURIComponent(art.ctaService)}">Book a Free Consultation</a>
              <a class="btn btn--sm btn--outline-light" href="${art.ctaHref}">${esc(art.ctaLabel)}</a>
              <a class="btn btn--sm btn--outline-light" href="./">All NZ Insights</a>
            </div>
          </div>
        </div>
      </article>
      `,
    })
  );
}

// 10. robots.txt & sitemap.xml
fs.writeFileSync(
  path.join(rootDir, "robots.txt"),
  `User-agent: *\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  "utf8"
);

const allPages = [
  { path: "", changefreq: "weekly", priority: "1.0" },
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
    .map((p) => `  <url><loc>${SITE_URL}/${p.path}</loc><lastmod>2026-12-15</lastmod><changefreq>${p.changefreq}</changefreq><priority>${p.priority}</priority></url>`)
    .join("\n")}\n</urlset>\n`,
  "utf8"
);

console.log(`Generated 7 root subpages, ${SILO_HUBS.length} silo hubs, ${INDUSTRIES.length} industry pages, ${INSIGHTS.length + 1} insights pages, ${SERVICES.length} service pages, ${PORTFOLIO.length} portfolio pages, robots.txt, and sitemap.xml.`);
