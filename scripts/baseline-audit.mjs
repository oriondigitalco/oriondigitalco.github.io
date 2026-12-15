import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { chromium } from "playwright";

const rootDir = path.resolve("c:/Users/Lenovo/Downloads/New Project/orion-digital");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name === ".git" || e.name === "screenshots") return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}

const allFiles = walk(rootDir).map((f) => path.relative(rootDir, f).replace(/\\/g, "/"));
const htmlFiles = allFiles.filter((f) => f.endsWith(".html"));
const rasterImages = allFiles.filter((f) => /\.(png|jpg|jpeg|webp|avif)$/i.test(f));
const svgImages = allFiles.filter((f) => f.endsWith(".svg"));

// Check internal links & orphan pages
const incomingLinks = new Map();
for (const h of htmlFiles) incomingLinks.set(h, 0);
const brokenLinks = [];

for (const h of htmlFiles) {
  const html = fs.readFileSync(path.join(rootDir, h), "utf8");
  const baseDir = path.posix.dirname(h);
  for (const m of html.matchAll(/href="([^"#?]+)(?:[?#][^"]*)?"/gi)) {
    const href = m[1].trim();
    if (!href || /^(https?:|mailto:|tel:|javascript:)/i.test(href)) continue;
    let resolved = path.posix.normalize(baseDir === "." ? href : `${baseDir}/${href}`);
    if (resolved.endsWith("/") || resolved === ".") resolved = resolved === "." ? "index.html" : `${resolved}index.html`;
    if (fs.existsSync(path.join(rootDir, resolved))) {
      if (incomingLinks.has(resolved)) incomingLinks.set(resolved, incomingLinks.get(resolved) + 1);
    } else {
      brokenLinks.push({ from: h, href, resolved });
    }
  }
}

const orphans = [...incomingLinks.entries()].filter(([f, c]) => c === 0 && f !== "404.html").map(([f]) => f);

// Check JS dependency on #services-grid
const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
const servicesHtml = fs.readFileSync(path.join(rootDir, "services.html"), "utf8");
const indexServicesGridStatic = /<div id="services-grid"[^>]*>[\s\S]*?<article/i.test(indexHtml);
const servicesGridStatic = /<div id="services-grid"[^>]*>[\s\S]*?<article/i.test(servicesHtml);

// Measure real Playwright load & LCP/CLS on local static server
const mime = { ".html": "text/html", ".css": "text/css", ".js": "application/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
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
const port = server.address().port;
const browser = await chromium.launch({ headless: true, channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

await page.addInitScript(() => {
  window.__cwv = { lcp: 0, cls: 0, fcp: 0 };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__cwv.lcp = Math.round(e.startTime);
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cwv.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  } catch (e) {}
});

await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "load" });
await page.waitForTimeout(800);
const perf = await page.evaluate(() => {
  const nav = performance.getEntriesByType("navigation")[0];
  const fcp = performance.getEntriesByName("first-contentful-paint")[0];
  return {
    fcpMs: fcp ? Math.round(fcp.startTime) : null,
    lcpMs: window.__cwv.lcp || null,
    cls: Number(window.__cwv.cls.toFixed(4)),
    domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
    loadMs: nav ? Math.round(nav.loadEventEnd) : null,
    domNodes: document.querySelectorAll("*").length,
  };
});

await browser.close();
server.close();

console.log(
  JSON.stringify(
    {
      htmlCount: htmlFiles.length,
      svgCount: svgImages.length,
      rasterImages: rasterImages.map((f) => ({ file: f, bytes: fs.statSync(path.join(rootDir, f)).size })),
      brokenLinksCount: brokenLinks.length,
      brokenLinks,
      orphanPages: orphans,
      indexServicesGridStatic,
      servicesGridStatic,
      perf,
    },
    null,
    2
  )
);
