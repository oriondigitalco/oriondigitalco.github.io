/**
 * Verifies Batch 8 Singapore outreach candidates (F&B, tuition, renovation, clinics):
 *  - fetches each source page (follows redirects) and confirms the email appears
 *  - extracts <title> / meta description to personalise the email
 *  - checks the domain has MX records (can receive mail)
 *  - checks the address is not already in outreach-send-log.json and not Workingment
 *
 * Usage: node verify-batch8.mjs
 */
import dns from "node:dns/promises";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LEDGER = path.resolve(HERE, "../seo-reports/outreach-send-log.json");
const log = JSON.parse(fs.readFileSync(LEDGER, "utf8"));
const already = new Set(Object.keys(log.sent || {}).map((e) => e.toLowerCase()));
const BLOCKED = new Set(["admin@workingment.com"]);

const CANDIDATES = [
  // F&B
  ["Daily Ground", "F&B", "dailyground.co", "hello@dailyground.co", "https://www.dailyground.co/"],
  ["Atlas Coffeehouse", "F&B", "atlascoffeehouse.com.sg", "hello@atlascoffeehouse.com.sg", "https://www.atlascoffeehouse.com.sg/"],
  ["Keong Saik Bakery", "F&B", "keongsaikbakery.com", "hello@keongsaikbakery.com", "https://www.keongsaikbakery.com/contact.php"],
  ["Dona Manis Cake Shop", "F&B", "donamanis.com", "hello@donamanis.com", "https://donamanis.com/pages/contact"],
  ["Group Therapy Coffee", "F&B", "gtcoffee.com", "hello@gtcoffee.com", "https://gtcoffee.com/contact-us"],
  ["Little Rogue Coffee", "F&B", "littleroguecoffee.com", "hello@littleroguecoffee.com", "https://littleroguecoffee.com/"],
  ["Bakeri", "F&B", "bakeri.com.sg", "hello@bakeri.com.sg", "https://www.bakeri.com.sg/"],
  ["Thong Huat Breads & Cakes", "F&B", "thonghuatbreads.com.sg", "thonghuatbreads@gmail.com", "https://thonghuatbreads.com.sg/"],
  ["Nassim Hill Bakery Bistro Bar", "F&B", "nassimhill.com.sg", "nassimhill@imaginings.com.sg", "https://www.nassimhill.com.sg/"],
  ["The Dessert Party", "F&B", "thedessertparty.com", "", "https://thedessertparty.com/faq"],
  // Tuition
  ["Brain Matter Tuition", "Tuition", "brainmatter.com.sg", "info@brainmatter.com.sg", "https://brainmatter.com.sg/"],
  ["Camden Education Centre", "Tuition", "camden.edu.sg", "contact@camden.edu.sg", "http://www.camden.edu.sg/"],
  ["Spring Tuition", "Tuition", "springtuition.com", "springtuition8@gmail.com", "https://www.springtuition.com/"],
  ["Habitat Learning Centre", "Tuition", "habitatlearningcentre.com.sg", "admin@habitatlearningcentre.com", "https://habitatlearningcentre.com.sg/contact-us"],
  ["Focus Education Centre", "Tuition", "focuseducation.com.sg", "info@focuseducation.com.sg", "https://focuseducation.com.sg/"],
  ["Gavin's Tuition", "Tuition", "gavintuition.com", "enquiries@gavintuition.com", "https://gavintuition.com/"],
  ["Alpha Grades Tuition", "Tuition", "alphagradestuition.com", "enquiry@alphagradestuition.com", "https://alphagradestuition.com/contact"],
  ["Mindlab International", "Tuition", "ibtuition.com.sg", "hello@mindlab-international.com", "https://ibtuition.com.sg/contact"],
  ["House of Hows", "Tuition", "houseofhows.sg", "", "https://houseofhows.sg/contact"],
  // Renovation
  ["Sin Siang Huat Renovation", "Renovation", "sshreno.com.sg", "sshreno@gmail.com", "https://sshreno.com.sg/"],
  ["PRDT Interiors", "Renovation", "prdt.com.sg", "enquiry@prdt.com.sg", "https://www.prdt.com.sg/"],
  ["Lionbuild Contractors", "Renovation", "lionbuild.sg", "hello@lionbuild.sg", "https://lionbuild.sg/"],
  ["Hoong Fatt Heng Renovation", "Renovation", "hfh.com.sg", "admin@hoongfattheng.com.sg", "https://www.hfh.com.sg/"],
  ["Dream Creations Interior", "Renovation", "dreamcreations.com.sg", "dreamcreationsenquiry@gmail.com", "http://dreamcreations.com.sg/"],
  ["ARC Square (Reliable Contractor)", "Renovation", "reliablecontractor.sg", "info@reliablecontractor.sg", "https://reliablecontractor.sg/"],
  ["PJ Designworks", "Renovation", "pjdesign.sg", "info@pjdesign.sg", "https://pjdesign.sg/"],
  ["King Hall Design", "Renovation", "kinghalldesign.com", "hello@kinghalldesign.com", "https://kinghalldesign.com/"],
  ["Home Reno Pte Ltd", "Renovation", "homerenovation.com.sg", "", "https://homerenovation.com.sg/contact-us/"],
  // Clinics
  ["Pang & Ng Dental Clinic", "Clinic", "pangngdental.com", "info@pangngdental.com", "https://www.pangngdental.com/"],
  ["B & F Dental Clinic", "Clinic", "bnfdental.com", "info@bnfdental.com", "https://www.bnfdental.com/"],
  ["DentalWorks", "Clinic", "dentalworks.com.sg", "contact@dentalworks.com.sg", "https://www.dentalworks.com.sg/"],
  ["Ashford Dental Centre", "Clinic", "ashforddentalcentre.com.sg", "info@ashforddental.com.sg", "https://ashforddentalcentre.com.sg/"],
  ["Dental Forté", "Clinic", "dentalforte.com.sg", "info@dentalforte.com.sg", "https://dentalforte.com.sg/"],
  ["The Dental People", "Clinic", "dentalpeople.com.sg", "enquiry@dentalpeople.com.sg", "http://www.dentalpeople.com.sg/"],
  ["Newlife Dental Practice", "Clinic", "newlifedental.com.sg", "hello@newlifedental.com.sg", "https://www.newlifedental.com.sg/"],
  ["Dr Mike Teoh Dental", "Clinic", "drmiketeoh.com", "hello@drmiketeoh.com", "http://www.drmiketeoh.com/"],
  ["Bright Dental Surgery", "Clinic", "brightdental.com.sg", "enquiries@brightdental.com.sg", "https://brightdental.com.sg/"],
  ["Toothsmith Dental Surgery", "Clinic", "toothsmith.sg", "contact@toothsmith.sg", "http://toothsmith.sg/"],
];

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";

async function fetchPage(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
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
for (const [name, sector, domain, email, url] of CANDIDATES) {
  const page = await fetchPage(url);
  const text = decodeEntities(page.html);
  const found = email ? text.toLowerCase().includes(email.toLowerCase()) : false;
  const title = decodeEntities((text.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "").replace(/\s+/g, " ").trim();
  const desc = decodeEntities((text.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) || [])[1] || "").replace(/\s+/g, " ").trim();
  const emailsOnPage = [...new Set((text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).map((e) => e.toLowerCase()))].slice(0, 8);
  let mx = [];
  const mailDomain = (email || `x@${domain}`).split("@")[1];
  try { mx = (await dns.resolveMx(mailDomain)).map((r) => r.exchange).slice(0, 2); } catch (e) { mx = ["MX ERROR: " + e.code]; }
  const duplicate = email ? already.has(email.toLowerCase()) : false;
  const blocked = email ? BLOCKED.has(email.toLowerCase()) : false;
  const ok = page.status >= 200 && page.status < 400 && found && !duplicate && !blocked && !mx[0].startsWith("MX ERROR");
  results.push({ name, sector, domain, email, url, status: page.status, finalUrl: page.finalUrl, found, duplicate, title: title.slice(0, 130), desc: desc.slice(0, 260), emailsOnPage, mx, ok });
  console.log(`${ok ? "OK  " : "FAIL"} | ${sector} | ${name} | ${email || "(none)"} | HTTP ${page.status} | found=${found} | dup=${duplicate} | mx=${mx.join(",")}`);
  if (!found) console.log(`      emails on page: ${emailsOnPage.join(", ") || "(none)"} | final=${page.finalUrl}`);
}
console.log("\n=== JSON ===");
console.log(JSON.stringify(results, null, 1));
