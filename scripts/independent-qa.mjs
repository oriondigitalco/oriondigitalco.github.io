import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { chromium } from "playwright";

const rootDir = path.resolve("c:/Users/Lenovo/Downloads/New Project/orion-digital");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name === ".git" || e.name === "screenshots" || e.name === "seo-reports") return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}

const htmlFiles = walk(rootDir)
  .map((f) => path.relative(rootDir, f).replace(/\\/g, "/"))
  .filter((f) => f.endsWith(".html"))
  .sort();

const issues = [];
const h1Map = new Map();
const titleMap = new Map();
const descMap = new Map();
const canonicalSet = new Set();
const brokenLinks = [];
const brokenAnchors = [];
const schemaErrors = [];
const thinPages = [];
const misleadingFlags = [];

for (const f of htmlFiles) {
  const html = fs.readFileSync(path.join(rootDir, f), "utf8");
  const baseDir = path.posix.dirname(f);

  // Check title, desc, h1, canonical
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "").trim();
  const desc = (html.match(/<meta\s+name="description"\s+content="([\s\S]*?)"/i)?.[1] || "").trim();
  const h1 = (html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "").replace(/<[^>]+>/g, "").trim();
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1] || "";

  if (titleMap.has(title)) issues.push(`Duplicate title: ${f} == ${titleMap.get(title)}`);
  titleMap.set(title, f);

  if (descMap.has(desc)) issues.push(`Duplicate description: ${f} == ${descMap.get(desc)}`);
  descMap.set(desc, f);

  if (h1Map.has(h1)) issues.push(`Duplicate H1: ${f} == ${h1Map.get(h1)}`);
  h1Map.set(h1, f);

  if (canonical) canonicalSet.add(canonical);

  // Check visible word count (thin page check)
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const mainText = (mainMatch ? mainMatch[1] : html)
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = mainText ? mainText.split(" ").length : 0;
  if (f !== "404.html" && words < 120) {
    thinPages.push({ file: f, words });
  }

  // Check misleading business claims (fake NZ street address, LocalBusiness, guaranteed #1)
  if (/LocalBusiness/i.test(html)) misleadingFlags.push(`${f}: contains LocalBusiness schema`);
  if (/guarantee\s*#?1|guaranteed\s+rankings/i.test(mainText) && !/no ethical|does not guarantee|do not guarantee/i.test(mainText)) {
    misleadingFlags.push(`${f}: possible ranking guarantee claim`);
  }

  // Check internal links & fragment anchors
  for (const m of html.matchAll(/href="([^"]*)"/gi)) {
    const rawHref = m[1].trim();
    if (!rawHref || rawHref === "#" || /^(https?:|mailto:|tel:|javascript:)/i.test(rawHref)) continue;
    const [urlPartRaw, hashPart] = rawHref.split("#");
    const urlPart = (urlPartRaw || "").split("?")[0];
    let targetFile = f;
    if (urlPart) {
      let resolved = path.posix.normalize(baseDir === "." ? urlPart : `${baseDir}/${urlPart}`);
      if (resolved === "." || resolved.endsWith("/")) resolved = resolved === "." ? "index.html" : `${resolved}index.html`;
      if (!fs.existsSync(path.join(rootDir, resolved))) {
        brokenLinks.push({ from: f, href: rawHref, resolved });
        continue;
      }
      targetFile = resolved;
    }
    if (hashPart && targetFile.endsWith(".html")) {
      const targetHtml = targetFile === f ? html : fs.readFileSync(path.join(rootDir, targetFile), "utf8");
      const idRegex = new RegExp(`id="${hashPart.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`, "i");
      if (!idRegex.test(targetHtml)) {
        brokenAnchors.push({ from: f, href: rawHref, missingId: hashPart, targetFile });
      }
    }
  }

  // Check JSON-LD validity
  for (const j of html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(j[1]);
      if (!parsed["@context"]) schemaErrors.push(`${f}: JSON-LD missing @context`);
    } catch (e) {
      schemaErrors.push(`${f}: JSON-LD parse error (${e.message})`);
    }
  }
}

// Check sitemap.xml parity
const sitemapXml = fs.readFileSync(path.join(rootDir, "sitemap.xml"), "utf8");
const sitemapLocs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/gi)].map((m) => m[1].trim());
const missingFromSitemap = [...canonicalSet].filter((c) => !c.endsWith("/404.html") && !sitemapLocs.includes(c));
const extraInSitemap = sitemapLocs.filter((loc) => !canonicalSet.has(loc));

// Playwright functional + GA4 + Form + Honeypot + CWV check
const mime = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".xml": "application/xml", ".txt": "text/plain" };
const server = http.createServer((req, res) => {
  let rel = (req.url || "/").split("?")[0];
  if (rel.endsWith("/")) rel += "index.html";
  const fp = path.join(rootDir, rel);
  if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
    res.writeHead(200, { "Content-Type": mime[path.extname(fp)] || "application/octet-stream" });
    fs.createReadStream(fp).pipe(res);
  } else {
    res.writeHead(404);
    res.end();
  }
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const baseUrl = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, channel: "msedge" });

const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

// Spy on gtag/dataLayer calls
await page.addInitScript(() => {
  window.__gtagEvents = [];
  const origPush = Array.prototype.push;
  window.dataLayer = window.dataLayer || [];
  const dl = window.dataLayer;
  dl.push = function (...args) {
    for (const a of args) {
      if (a && a[0] === "event") window.__gtagEvents.push({ name: a[1], params: a[2] || {} });
    }
    return origPush.apply(this, args);
  };
});

const consoleErrors = [];
page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));

await page.goto(`${baseUrl}/`, { waitUntil: "load" });
await page.waitForTimeout(800);

// Verify OD logo loaded
const logoOk = await page.evaluate(() => {
  const img = document.querySelector(".brand-logo-img");
  return Boolean(img && img.complete && img.naturalWidth > 0);
});

// Verify interactive ROI calculator & SEO scorecard
await page.fill("#roi-spend", "4000");
await page.dispatchEvent("#roi-spend", "input");
const roiClicksText = await page.textContent("#roi-clicks");
await page.click("#seo-scorecard-list input[type='checkbox']:not(:checked)");
const seoScoreText = await page.textContent("#seo-score-val");

// Test Honeypot blocks bot submit
await page.fill("#enquiry-name", "Bot User");
await page.fill("#enquiry-email", "bot@example.com");
await page.fill("#enquiry-country", "NZ");
await page.selectOption("#enquiry-service", "SEO Optimisation");
await page.fill("#enquiry-description", "Automated bot spam message over 15 characters.");
await page.evaluate(() => { document.getElementById("enquiry-honeypot").value = "http://spam.example"; });
await page.click('#enquiry-form button[type="submit"]');
const outputVisibleOnBot = await page.locator("#enquiry-output").isVisible();

// Clear honeypot and test real user submit + website field + GA4 events
await page.evaluate(() => { document.getElementById("enquiry-honeypot").value = ""; });
await page.fill("#enquiry-website", "https://example.co.nz");
await page.click('#enquiry-form button[type="submit"]');
const outputVisibleOnHuman = await page.locator("#enquiry-output").isVisible();
const previewText = await page.textContent("#enquiry-preview");
await page.click("#copy-enquiry");
const gtagEvents = await page.evaluate(() => window.__gtagEvents);

// Test ALL 45 pages load cleanly on desktop 1440px & mobile 375px with zero broken images
const all45Check = [];
for (const f of htmlFiles) {
  const urlPath = f === "index.html" ? "/" : f.endsWith("/index.html") ? `/${f.slice(0, -10)}` : `/${f}`;
  await page.setViewportSize({ width: 375, height: 812 });
  const r = await page.goto(`${baseUrl}${urlPath}`, { waitUntil: "load" });
  const mOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  await page.setViewportSize({ width: 1440, height: 900 });
  const dOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  const brokenImgs = await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    for (const img of imgs) img.loading = "eager";
    await Promise.all(imgs.map((i) => (i.complete ? Promise.resolve() : new Promise((res) => { i.onload = res; i.onerror = res; }))));
    return imgs.filter((i) => !i.complete || i.naturalWidth === 0).length;
  });
  if (r?.status() !== 200 || mOverflow || dOverflow || brokenImgs > 0) {
    all45Check.push({ path: urlPath, status: r?.status(), mOverflow, dOverflow, brokenImgs });
  }
}

await browser.close();
server.close();

console.log(
  JSON.stringify(
    {
      htmlFilesCount: htmlFiles.length,
      issues,
      brokenLinks,
      brokenAnchors,
      schemaErrors,
      thinPages,
      misleadingFlags,
      missingFromSitemap,
      extraInSitemap,
      logoOk,
      roiClicksAfter4000: roiClicksText,
      seoScoreAfterToggle: seoScoreText,
      outputVisibleOnBot,
      outputVisibleOnHuman,
      websiteInPreview: previewText?.includes("https://example.co.nz"),
      gtagEventsFired: gtagEvents.map((e) => e.name),
      all45PagesFailures: all45Check,
      consoleErrors,
    },
    null,
    2
  )
);
