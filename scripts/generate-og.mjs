import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const rootDir = path.resolve("c:/Users/Lenovo/Downloads/New Project/orion-digital");
const logoB64 = fs.readFileSync(path.join(rootDir, "assets/images/logo/orion-logo.jpg")).toString("base64");

const browser = await chromium.launch({ headless: true, channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });

await page.setContent(`<!DOCTYPE html>
<html>
<body style="margin:0;width:1200px;height:630px;background:#000;color:#fff;font-family:system-ui,-apple-system,Segoe UI,sans-serif;display:flex;flex-direction:column;justify-content:space-between;padding:64px 72px;box-sizing:border-box;border:1px solid #27272a;">
  <div style="display:flex;align-items:center;gap:20px;">
    <img src="data:image/jpeg;base64,${logoB64}" style="width:68px;height:68px;border:1px solid #3f3f46;object-fit:contain;" />
    <span style="font-size:22px;font-weight:700;letter-spacing:0.12em;">ORION.DIGITAL</span>
  </div>
  <div>
    <div style="font-size:15px;letter-spacing:0.18em;color:#a1a1aa;text-transform:uppercase;margin-bottom:20px;">INDEPENDENT CREATIVE &amp; DIGITAL STUDIO &middot; NEW ZEALAND</div>
    <div style="font-size:64px;font-weight:700;line-height:1.04;letter-spacing:-0.03em;">WE BUILD BRANDS.<br>WE CREATE IMPACT.</div>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #27272a;padding-top:24px;font-size:18px;color:#d4d4d8;">
    <span>SEO &middot; Social Media &middot; Paid Ads &middot; Branding &amp; Web Design NZ</span>
    <span style="color:#fff;font-weight:600;">oriondigitalco.github.io</span>
  </div>
</body>
</html>`);

await page.screenshot({ path: path.join(rootDir, "assets/images/og-cover.png") });
await browser.close();
console.log("Generated assets/images/og-cover.png (1200x630)");
