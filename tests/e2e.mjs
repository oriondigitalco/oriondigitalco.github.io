import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const screenshotsDir = path.join(rootDir, "screenshots");
fs.mkdirSync(screenshotsDir, { recursive: true });

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".json": "application/json",
};

function startServer(mountPrefix = "/orion-digital") {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      let rel = urlPath;
      if (rel.startsWith(mountPrefix + "/")) rel = rel.slice(mountPrefix.length);
      else if (rel === mountPrefix) rel = "/index.html";
      if (rel === "/") rel = "/index.html";
      const filePath = path.join(rootDir, rel);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        res.writeHead(200, { "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream" });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        fs.createReadStream(path.join(rootDir, "404.html")).pipe(res);
      }
    });
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}${mountPrefix}` });
    });
  });
}

const results = { passed: [], failed: [], viewports: [], pagesChecked: 0, consoleErrors: [], pageErrors: [], missingAssets: [] };
const assert = (cond, label) => (cond ? results.passed.push(label) : results.failed.push(label));

const { server, baseUrl } = await startServer("/orion-digital");
const browser = await chromium.launch({ headless: true, channel: "msedge" });

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on("console", (m) => m.type() === "error" && results.consoleErrors.push(m.text()));
  page.on("pageerror", (e) => results.pageErrors.push(String(e)));
  page.on("response", (res) => {
    const u = res.url();
    if (u.startsWith("http://127.0.0.1") && res.status() >= 400) results.missingAssets.push(`${res.status()} ${u}`);
  });

  // 1. Homepage load & core section checks
  await page.goto(`${baseUrl}/index.html`, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForSelector(".service-card");
  await page.screenshot({ path: path.join(screenshotsDir, "desktop-home.png"), fullPage: false });

  assert((await page.locator(".editorial-service-row").count()) === 7, "Homepage renders 7 interactive editorial service rows");
  const edBtn = page.locator(".editorial-service-trigger").first();
  await edBtn.click();
  assert((await edBtn.getAttribute("aria-expanded")) === "true", "Editorial service row expands on click");
  await edBtn.click();

  assert((await page.locator(".service-card").count()) === 15, "Homepage renders all 15 liquid-glass service cards");
  assert((await page.locator(".portfolio-card").count()) === 6, "Homepage renders all 6 portfolio case study cards");
  assert((await page.locator(".step-row").count()) === 5, "Homepage renders 5 process step rows");
  assert(!(await page.locator("#testimonials-section").isVisible()), "Testimonials section is automatically hidden when unconfigured");

  // 2. Search, Category Filter & Package Modal
  await page.fill("#service-search", "SEO");
  assert((await page.locator(".service-card").count()) === 3, "Service search filters results (3 cards for 'SEO')");
  await page.fill("#service-search", "");

  await page.locator("#service-filters .filter-pill", { hasText: "Graphic Design" }).click();
  assert((await page.locator(".service-card").count()) === 4, "Category filter 'Graphic Design' shows 4 cards");
  await page.locator("#service-filters .filter-pill", { hasText: "All Services" }).click();

  await page.locator("#services-grid [data-open-packages]").first().click();
  assert(await page.locator("#package-modal").isVisible(), "Package modal opens on button click");
  await page.keyboard.press("Escape");
  assert(!(await page.locator("#package-modal").isVisible()), "Package modal closes on Escape key");

  // 3. Contact form validation & submission
  await page.locator('#enquiry-form button[type="submit"]').click();
  assert((await page.locator("#enquiry-name").getAttribute("aria-invalid")) === "true", "Contact form marks invalid empty name");
  await page.fill("#enquiry-name", "Alex Rivera");
  await page.fill("#enquiry-email", "alex@example.com");
  await page.locator("#enquiry-form details.form-extra > summary").click();
  await page.fill("#enquiry-country", "United States");
  await page.selectOption("#enquiry-service", "SEO Optimisation");
  await page.fill("#enquiry-description", "Looking for a technical SEO audit and metadata plan for our SaaS website.");
  await page.locator('#enquiry-form button[type="submit"]').click();
  assert(await page.locator("#enquiry-output").isVisible(), "Valid contact form submission generates formatted enquiry preview");

  // 4. Service Detail & Portfolio Pages
  await page.goto(`${baseUrl}/services/seo-optimization.html`, { waitUntil: "load" });
  await page.locator('[data-pkg-tab="premium"]').click();
  assert(await page.locator('[data-pkg-panel="premium"]').evaluate((e) => e.classList.contains("package-card--featured")), "Service detail package switcher highlights Premium tier");

  await page.goto(`${baseUrl}/portfolio/datawithdeepankar.html`, { waitUntil: "load" });
  assert((await page.locator("h1").textContent()).includes("DataWithDeepankar"), "Portfolio case study page renders heading");

  // 5. All 29 HTML pages load with zero broken images
  const allHtmlPaths = [
    "index.html", "about.html", "services.html", "portfolio.html",
    "contact.html", "privacy.html", "terms.html", "404.html",
    ...fs.readdirSync(path.join(rootDir, "services")).map((f) => `services/${f}`),
    ...fs.readdirSync(path.join(rootDir, "portfolio")).map((f) => `portfolio/${f}`),
  ];
  for (const rel of allHtmlPaths) {
    const res = await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
    if (!res || res.status() !== 200) results.failed.push(`Page failed: ${rel}`);
    await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll("img"));
      for (const img of imgs) img.loading = "eager";
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((r) => {
                img.addEventListener("load", r, { once: true });
                img.addEventListener("error", r, { once: true });
              })
        )
      );
    });
    const broken = await page.evaluate(() => Array.from(document.querySelectorAll("img")).filter((i) => !i.complete || i.naturalWidth === 0).length);
    if (broken > 0) results.failed.push(`Broken images on ${rel}: ${broken}`);
    results.pagesChecked++;
  }
  assert(results.pagesChecked === 29, `All ${results.pagesChecked} HTML pages loaded with zero broken images`);

  // 6. Responsive Viewports (320, 375, 390, 430, 768, 1024, 1440, 1920)
  const widths = [320, 375, 390, 430, 768, 1024, 1440, 1920];
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: 812 });
    await page.goto(`${baseUrl}/index.html`, { waitUntil: "load" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    results.viewports.push({ width: w, overflow });
    assert(!overflow, `No horizontal overflow at ${w}px`);
    if (w === 768) await page.screenshot({ path: path.join(screenshotsDir, "tablet-home.png"), fullPage: false });
    if (w === 375) {
      await page.screenshot({ path: path.join(screenshotsDir, "mobile-home.png"), fullPage: false });
      await page.click("#nav-toggle");
      assert(await page.locator("#mobile-drawer").isVisible(), "Mobile drawer opens at 375px");
      await page.keyboard.press("Escape");
      assert(!(await page.locator("#mobile-drawer").isVisible()), "Mobile drawer closes on Escape key");
    }
  }

  assert(results.consoleErrors.length === 0, `Zero console errors (${results.consoleErrors.length})`);
  assert(results.pageErrors.length === 0, `Zero page exceptions (${results.pageErrors.length})`);
  assert(results.missingAssets.length === 0, `Zero missing local assets (${results.missingAssets.length})`);
} finally {
  await browser.close();
  server.close();
}

console.log(JSON.stringify(results, null, 2));
if (results.failed.length > 0) process.exitCode = 1;
