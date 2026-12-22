/**
 * Verifies Singapore furniture outreach candidates:
 *  - fetches each source page (follows redirects) and confirms the email appears
 *  - extracts <title> / meta description to personalise the email
 *  - checks the domain has MX records (can receive mail)
 *
 * Usage: node verify-sg.mjs
 */
import dns from "node:dns/promises";

const CANDIDATES = [
  ["Novena Furniture", "novena.com.sg", "customerservice@novena.com.sg", "https://www.novena.com.sg/pages/contact"],
  ["Originals Furniture", "originals.com.sg", "hello@originals.com.sg", "https://www.originals.com.sg/pages/contact-us"],
  ["Cosimo Gallery", "cosimogallery.com.sg", "cosimo.gallery.2013@gmail.com", "https://cosimogallery.com.sg/pages/contact"],
  ["HOW Furniture", "how-furniture.sg", "contactus.how.furniture@gmail.com", "https://how-furniture.sg/pages/contact"],
  ["Nova Furnishing", "novafurnishing.com", "contact@novafurnishing.com", "https://www.novafurnishing.com/pages/contact"],
  ["X'clusive Home", "xclusivehome.sg", "contact@xclusivehomesg.com", "https://www.xclusivehome.sg/contact"],
  ["Megahome Furnishing", "megahomefurnishing.com.sg", "contact@megahome.com", "https://www.megahomefurnishing.com.sg/pages/contact"],
  ["MUHome", "muhomesg.com", "connect@muhome.sg", "https://muhomesg.com/pages/contact"],
  ["Herman Furniture", "hermanfurniture.com.sg", "hello@hermanfurniture.com", "https://www.hermanfurniture.com.sg/contact"],
  ["Esteller Furniture", "esteller.sg", "hello@esteller.com", "https://esteller.sg/pages/contact-us"],
  ["Newstar Furniture", "newstar.sg", "admin@newstar.sg", "https://newstar.sg/pages/contact-us"],
  ["F31 Furniture", "f31.sg", "hello@f31.sg", "https://f31.sg/pages/contact"],
  ["Namu Wood Furniture", "namufurniture.com.sg", "hello@namufurniture.com.sg", "https://namufurniture.com.sg/contact-us"],
  ["Kautz", "kautz.com.sg", "design@kautz.com.sg", "https://www.kautz.com.sg/contact-kautz"],
  ["Steach Furniture", "steach.com.sg", "info@steach.com.sg", "https://steach.com.sg/"],
  ["Jia Xing Furniture", "jiaxing.com.sg", "info@jiaxing.com.sg", "https://www.jiaxing.com.sg/"],
  ["Acanthus Collection", "acanthus.com.sg", "acanthusfurniture@gmail.com", "https://www.acanthus.com.sg/"],
  ["KIVO", "kivo.com.sg", "cs@kivo.com.sg", "https://www.kivo.com.sg/"],
  ["NexGen Carpentry", "nexgencarpentry.com.sg", "carpentry@nexgen.com.sg", "https://www.nexgencarpentry.com.sg/"],
  ["Mr Carpenter", "mrcarpenter.sg", "info@mrcarpenter.sg", "http://mrcarpenter.sg/"],
  ["KAI Millwork", "kaimillwork.sg", "hello@kaimillwork.sg", "https://kaimillwork.sg/contact/"],
  ["IS Design Studio", "isdesignstudio.co", "enquiry@isdesignstudio.co", "https://isdesignstudio.co/custom-carpentry-singapore"],
  ["M2D Carpentry", "m2dcarpentry.com", "enquire@m2decor.com.sg", "https://m2dcarpentry.com/contact.html"],
  ["Precision Carpenters", "precisioncarpenters.com.sg", "precisioncarpenterssg@gmail.com", "https://precisioncarpenters.com.sg/contact/"],
  ["Thong Aik Furniture (Direct Carpenter)", "directcarpenter.com", "info@directcarpenter.com", "https://directcarpenter.com/"],
  ["Wong Keun Furniture", "wongkeunfurniture.com.sg", "enquiries@wongkeunfurniture.com.sg", "https://wongkeunfurniture.com.sg/"],
  ["New Furniture Design Construction", "newfurniture.com.sg", "chooit@newfurniture.com.sg", "https://newfurniture.com.sg/"],
];

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";

async function fetchPage(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(url, { redirect: "follow", signal: ctrl.signal, headers: { "User-Agent": UA, Accept: "text/html" } });
    const html = await res.text();
    return { status: res.status, finalUrl: res.url, html };
  } catch (err) {
    return { status: 0, finalUrl: url, html: "", error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

function decodeEntities(s) {
  return s.replace(/&amp;/g, "&").replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ");
}

const results = [];
for (const [name, domain, email, url] of CANDIDATES) {
  const page = await fetchPage(url);
  const text = decodeEntities(page.html);
  const found = text.toLowerCase().includes(email.toLowerCase());
  const title = decodeEntities((text.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "").replace(/\s+/g, " ").trim();
  const desc = decodeEntities((text.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) || [])[1] || "").replace(/\s+/g, " ").trim();
  const emailsOnPage = [...new Set((text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).map((e) => e.toLowerCase()))].slice(0, 8);
  let mx = [];
  const mailDomain = email.split("@")[1];
  try { mx = (await dns.resolveMx(mailDomain)).map((r) => r.exchange).slice(0, 3); } catch (e) { mx = ["MX ERROR: " + e.code]; }
  const ok = page.status >= 200 && page.status < 400 && found;
  results.push({ name, domain, email, url, status: page.status, finalUrl: page.finalUrl, found, title: title.slice(0, 140), desc: desc.slice(0, 220), emailsOnPage, mx, ok });
  console.log(`${ok ? "OK  " : "FAIL"} | ${name} | ${email} | HTTP ${page.status} | found=${found} | mx=${mx.join(",")}`);
  if (!found) console.log(`      emails on page: ${emailsOnPage.join(", ") || "(none)"} | final=${page.finalUrl}`);
}
console.log("\n=== JSON ===");
console.log(JSON.stringify(results, null, 1));
