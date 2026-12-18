import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = [
  "index.html",
  "about.html",
  "services.html",
  "portfolio.html",
  "contact.html",
  "privacy.html",
  "terms.html",
  "404.html",
  "seo-services-new-zealand/index.html",
  "google-meta-ads-management/index.html",
  "social-media-marketing-agency/index.html",
  "web-development-design/index.html",
  "branding-identity-design/index.html",
  "local-seo-new-zealand/index.html",
  "digital-marketing-small-business-nz/index.html",
  "industries/builders-trades-nz/index.html",
  "industries/real-estate-marketing/index.html",
  "industries/ecommerce-brands-nz/index.html",
  "industries/hospitality-local-services-nz/index.html",
  "industries/cleaning-services-marketing/index.html",
  "industries/furniture-interiors-marketing/index.html",
  "industries/education-coaching-marketing/index.html",
  "insights/index.html",
  "insights/seo-cost-new-zealand.html",
  "insights/website-design-cost-nz.html",
  "insights/google-ads-vs-meta-ads-nz.html",
  "insights/digital-marketing-builders-trades-nz.html",
  "insights/international-digital-marketing-guide.html",
  "insights/b2b-lead-generation-uae-uk-usa.html",
  "insights/social-media-management-cost-uk.html",
  "insights/digital-marketing-cost-australia.html",
  "insights/seo-vs-google-ads-small-business.html",
  "insights/local-seo-checklist-small-business.html",
  "insights/small-business-website-cost.html",
  "insights/builders-generate-leads-online.html",
  "insights/choose-digital-marketing-agency.html",
  "new-zealand/index.html",
  "australia/index.html",
  "united-kingdom/index.html",
  "usa/index.html",
  "uae/index.html",
  "saudi-arabia/index.html",
  "oman/index.html",
  ...fs.readdirSync(path.join(rootDir, "services")).map((f) => `services/${f}`),
  ...fs.readdirSync(path.join(rootDir, "portfolio")).map((f) => `portfolio/${f}`),
];

const MARKET_EXPECTATIONS = {
  "new-zealand/index.html": { lang: "en-NZ", locale: "en_NZ", currency: "NZD" },
  "seo-services-new-zealand/index.html": { lang: "en-NZ", locale: "en_NZ", currency: "NZD" },
  "local-seo-new-zealand/index.html": { lang: "en-NZ", locale: "en_NZ", currency: "NZD" },
  "digital-marketing-small-business-nz/index.html": { lang: "en-NZ", locale: "en_NZ", currency: "NZD" },
  "insights/seo-cost-new-zealand.html": { lang: "en-NZ", locale: "en_NZ", currency: "NZD" },
  "insights/website-design-cost-nz.html": { lang: "en-NZ", locale: "en_NZ", currency: "NZD" },
  "insights/google-ads-vs-meta-ads-nz.html": { lang: "en-NZ", locale: "en_NZ", currency: "NZD" },
  "insights/digital-marketing-builders-trades-nz.html": { lang: "en-NZ", locale: "en_NZ", currency: "NZD" },
  "australia/index.html": { lang: "en-AU", locale: "en_AU", currency: "AUD" },
  "united-kingdom/index.html": { lang: "en-GB", locale: "en_GB", currency: "GBP" },
  "usa/index.html": { lang: "en-US", locale: "en_US", currency: "USD" },
  "uae/index.html": { lang: "en-AE", locale: "en_GB", currency: "AED" },
  "saudi-arabia/index.html": { lang: "en-SA", locale: "en_GB", currency: "SAR" },
  "oman/index.html": { lang: "en-OM", locale: "en_GB", currency: "OMR" },
};

const titles = new Map();
const descs = new Map();
const issues = [];
const badWords =
  /\b(provisional|draft|config\.js|supplied|placeholder|example\.com|USERNAME|before launch|before publication|until approved|pending|not yet|fallback)\b/gi;

for (const f of files) {
  const html = fs.readFileSync(path.join(rootDir, f), "utf8");
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "").trim();
  const desc = (html.match(/<meta\s+name="description"\s+content="([\s\S]*?)"/i)?.[1] || "").trim();
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1] || "";
  const isIndexable = !/noindex/i.test(html);
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
    m[1].replace(/<[^>]+>/g, "").trim()
  );
  const headings = [...html.matchAll(/<(h[1-6])\b/gi)].map((m) => Number(m[1][1]));
  const imgs = [...html.matchAll(/<img\b([^>]*)>/gi)];
  const ogImg = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/i)?.[1] || "";
  const twImg = html.match(/<meta\s+name="twitter:image"\s+content="([^"]*)"/i)?.[1] || "";
  const jsonLd = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];

  const expected = MARKET_EXPECTATIONS[f] || { lang: "en", locale: "en_GB", currency: null };
  if (!new RegExp(`<html\\s+lang="${expected.lang}">`, "i").test(html)) issues.push(`${f}: missing lang="${expected.lang}"`);
  if (!new RegExp(`<meta\\s+property="og:locale"\\s+content="${expected.locale}">`, "i").test(html)) issues.push(`${f}: missing og:locale ${expected.locale}`);
  if (!expected.currency && /<meta\s+name="geo\.region"\s+content="NZ">/i.test(html)) issues.push(`${f}: unexpected geo.region NZ on global page`);
  if (!expected.currency && /hreflang="en-NZ"/i.test(html)) issues.push(`${f}: unexpected hreflang en-NZ on global page`);
  if (expected.currency && !new RegExp(`data-default-currency="${expected.currency}"`, "i").test(html)) issues.push(`${f}: missing data-default-currency="${expected.currency}"`);
  if (!/G-R1SB0ET3B0/.test(html)) issues.push(`${f}: missing GA4 G-R1SB0ET3B0`);
  if (!/SXlWFpTgsWYyiMwQF1o4yowxIzICVfzBjNR3PacFa1w/.test(html)) issues.push(`${f}: missing GSC verification`);
  if (/href="\.{1,2}\/index\.html"/.test(html)) issues.push(`${f}: non-canonical internal link to index.html`);

  if (!title) issues.push(`${f}: missing <title>`);
  else {
    if (title.length > 65 || title.length < 25) issues.push(`${f}: title length ${title.length} ("${title}")`);
    if (titles.has(title)) issues.push(`${f}: duplicate title with ${titles.get(title)}`);
    titles.set(title, f);
  }

  if (!desc) issues.push(`${f}: missing meta description`);
  else {
    if (desc.length > 160 || desc.length < 95) issues.push(`${f}: desc length ${desc.length} ("${desc}")`);
    if (descs.has(desc)) issues.push(`${f}: duplicate desc with ${descs.get(desc)}`);
    descs.set(desc, f);
  }

  if (!canonical) issues.push(`${f}: missing canonical`);
  if (!ogImg.endsWith("/og-cover.png")) issues.push(`${f}: og:image not pointing to 1200x630 og-cover.png`);
  if (!twImg.endsWith("/og-cover.png")) issues.push(`${f}: twitter:image not pointing to 1200x630 og-cover.png`);
  if (h1s.length !== 1) issues.push(`${f}: h1 count = ${h1s.length}`);

  for (let i = 1; i < headings.length; i++) {
    if (headings[i] - headings[i - 1] > 1) {
      issues.push(`${f}: heading skip h${headings[i - 1]} -> h${headings[i]}`);
      break;
    }
  }

  for (const m of imgs) {
    const attrs = m[1];
    if (!/\balt=/.test(attrs)) issues.push(`${f}: img missing alt`);
    if (!/\bwidth=/.test(attrs) || !/\bheight=/.test(attrs)) issues.push(`${f}: img missing width/height`);
  }

  for (const j of jsonLd) {
    try { JSON.parse(j[1]); } catch (e) { issues.push(`${f}: invalid JSON-LD (${e.message})`); }
  }

  const textOnly = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ");
  const matches = [...new Set((textOnly.match(badWords) || []).map((w) => w.toLowerCase()))];
  if (matches.length) issues.push(`${f}: flagged words [${matches.join(", ")}]`);
}

console.log(`Checked ${files.length} HTML files. Total issues: ${issues.length}`);
if (issues.length) console.log(issues.join("\n"));
process.exit(issues.length ? 1 : 0);
