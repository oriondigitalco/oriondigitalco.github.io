/**
 * Sends ONE follow-up to every lead emailed so far (batches 1-6, prospects
 * 1-92) as a reply in the original Gmail thread.
 *
 *  - Recipients and thread data come from followup-targets.json, built by
 *    followup-discover.mjs from the sent Gmail messages.
 *  - Bounced addresses, Workingment (DO NOT CONTACT) and Batch 7 (emailed
 *    today, 2026-12-19) are excluded from the target list.
 *  - Before each send the thread is re-checked: if anyone other than
 *    connectwithoriondigital@gmail.com has posted in it, the lead is skipped.
 *  - Every attempt is logged in seo-reports/outreach-send-log.json under
 *    `followUps`.
 *
 * Usage:
 *   node send-followups.mjs --dry-run
 *   node send-followups.mjs --send
 *   node send-followups.mjs --send --only 40
 *   node send-followups.mjs --send --limit 5
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import https from "node:https";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TARGETS_FILE = path.join(HERE, "followup-targets.json");
const LEDGER_FILE = path.resolve(HERE, "../seo-reports/outreach-send-log.json");
const CREDS = path.join(os.homedir(), ".gmail-mcp", "credentials.json");
const KEYS = path.join(os.homedir(), ".gmail-mcp", "gcp-oauth.keys.json");
const SENDER = "connectwithoriondigital@gmail.com";
const SENDER_NAME = "ORION.DIGITAL";

const args = process.argv.slice(2);
const SEND = args.includes("--send");
const onlyArg = args.includes("--only") ? Number(args[args.indexOf("--only") + 1]) : null;
const limitArg = args.includes("--limit") ? Number(args[args.indexOf("--limit") + 1]) : null;

/* Short greeting name + the topic of the first email, per prospect number. */
const GREET = {
  1: "La Boutique", 2: "The Property Boutique", 3: "Elite Property DXB", 4: "Olive Branch",
  5: "Tungsten Construction", 6: "BuildME Construction", 7: "Hello Services", 8: "Forever Cleaning",
  9: "Hello Cleaner", 10: "Binayah", 11: "Espace", 12: "Middle East Real Estate", 13: "Awtad",
  14: "ChaoYi Construction", 15: "Concept Construction Projects", 16: "CBG Construction",
  17: "Future Construction Group", 18: "Builders Ltd", 19: "Bespoke Interior Design", 20: "Dubai Immo",
  21: "Ahyan", 22: "DUR Real Estate", 23: "XSITE", 24: "EAM Real Estate", 25: "Deluxe Plumbing & Gas",
  26: "Davco Electrical", 27: "VESL", 28: "City Rewinds", 29: "Holmes Plumbing & Gas",
  30: "VSG Property Group", 31: "Naik's Renovations", 32: "Artistica Surfaces", 33: "Beaufort Green",
  34: "Parkside Estates", 35: "Rosewood Estates", 37: "Cleaning Pro Dubai", 38: "MELLS",
  39: "VR Cleaning", 40: "CleanGreat", 41: "Kidd's Clean", 42: "Step Three Construction",
  43: "Bristol Plumbing & Heating", 44: "Kōwhai Cleaning", 45: "Rise Residential",
  46: "House Cleaners Wellington", 47: "Adelaide Property Renovations", 48: "Enter Constructions",
  49: "Gold Coast Cleans", 50: "MENE Real Estate", 51: "Realty Force", 53: "Rady Interior",
  54: "JAR Tech Interiors", 55: "Roots Reno", 56: "Alama Realty", 57: "YOF Contracting Group",
  58: "MMT Cleaning", 59: "Gracia Projects", 62: "Quest Clean", 63: "Adelivia Cleaning",
  64: "Renew & Restore", 66: "Neart Construction", 67: "The Domestic Cleaning Company",
  68: "Tidy Touch", 69: "Birmingham Heating", 70: "AGJ Construction", 71: "G Donaldson Builders",
  72: "DT Plumbing", 73: "Flush & Flow", 74: "Swift Builders & Contractors", 75: "The Kitchen Zone",
  76: "Chrome Electrical", 77: "Honest Electrical", 79: "Monte Build",
  80: "Brisbane Metro Builders Clean", 81: "Dani Louis Design", 82: "CIER Group", 83: "Simms Services",
  84: "Bradley Trade Services", 85: "Houzon Real Estate", 86: "Iznik Properties",
  87: "KKA Cleaning Services", 88: "Sayed Abbas Technical Services", 89: "Zale Interior",
  90: "EFC Fitout Contracting", 92: "Level 8 Building",
};

const TOPICS = {
  1: "property Reels and buyer retargeting for your Dubai listings",
  2: "faster buyer landing pages and Google Search for your listings",
  3: "listing Reels and retargeting funnels for your Dubai properties",
  4: "Google Search Ads and a consistent social identity for investor buyers",
  5: "Auckland Maps SEO and renovation lead generation",
  6: "commercial fit-out Search Ads and a faster website",
  7: "cutting wasted Google Ads spend and improving your UK local SEO",
  8: "direct Sydney bookings without aggregator fees",
  9: "Google Maps visibility and direct bookings for your Sydney services",
  10: "off-plan investor Reels and retargeting",
  11: "seller and buyer ad leads in Dubai",
  12: "Business Bay and Dubai commercial buyer enquiries",
  13: "direct leasing enquiries across the UAE",
  14: "London and Manchester extension enquiries",
  15: "commercial refurbishment and office fit-out enquiries",
  16: "a stronger digital showcase and better search visibility",
  17: "direct renovation leads across Manchester and London",
  18: "home extension and renovation leads in Greater Manchester",
  19: "bespoke furniture enquiries in Ponsonby and Auckland",
  20: "9:16 property Reels and retargeting",
  21: "direct buyer and off-plan leads in Dubai",
  22: "stronger search visibility for your private advisory",
  23: "cutting wasted ad clicks",
  24: "direct Dubai property enquiries",
  25: "urgent Auckland plumbing and gas callouts",
  26: "local Google Maps leads in Auckland",
  27: "commercial electrical engineering visibility",
  28: "industrial motor repair enquiries",
  29: "North Shore plumbing and gas enquiries",
  30: "kitchen and bathroom renovation leads in Melbourne",
  31: "direct Brisbane and Cleveland renovation enquiries",
  32: "showcasing micro-cement and Venetian plaster in Melbourne",
  33: "seller and buyer visibility in Fulham and Parsons Green",
  34: "North Finchley property enquiries",
  35: "property Reels and valuation leads in Putney",
  37: "corporate and deep-clean enquiries in Dubai",
  38: "Dubai property care and maintenance enquiries",
  39: "Barsha Heights and commercial cleaning leads",
  40: "more direct Leeds bookings without aggregator commission",
  41: "Norfolk town-level Google Ads for your surgery and pub cleaning work",
  42: "listed-building renovation searches in Kent and East Sussex",
  43: "bathroom and kitchen fit-out leads from search and social",
  44: "commercial cleaning tenders across your four NZ cities",
  45: "extension enquiries in Rolleston, Halswell and Selwyn",
  46: "'bond cleaning [suburb]' searches in Wellington",
  47: "your domain mismatch and suburb pages for heritage homes",
  48: "Brisbane renovation enquiries without paying a lead marketplace",
  49: "turning your locations page into suburb-level bookings on the Gold Coast",
  50: "turning your district dossiers into short-form video for Dubai buyers",
  51: "Reels and Maps visibility for your community guides",
  53: "turning your 3D and VR walkthroughs into 9:16 Reels",
  54: "geo-fenced Google Ads across your Dubai communities",
  55: "per-community before-and-after Reels across your service divisions",
  56: "district-level Google Ads for your Riyadh sales and leasing lines",
  57: "corporate fit-out leads for your Riyadh pipeline",
  58: "'cleaning near me' searches in Muscat, Duqm and Salalah",
  59: "a content engine for your in-house factory and fit-out work",
  62: "more direct Manchester cleaning bookings",
  63: "suburb pages for your Salford and Bolton coverage",
  64: "Bristol extension enquiries",
  66: "loft conversion and extension searches across Cardiff and Newport",
  67: "end-of-tenancy and builders clean leads in Nottingham",
  68: "Airbnb and post-refurbishment cleaning leads in Southampton",
  69: "boiler and central heating leads in Birmingham",
  70: "North Shore renovation and recladding enquiries",
  71: "architectural build enquiries in Howick, Whitford and Maraetai",
  72: "plumbing and pre-purchase inspection leads across Wellington",
  73: "Christchurch plumbing leads",
  74: "house levelling and renovation enquiries in Christchurch",
  75: "kitchen design enquiries across Tauranga and Papamoa",
  76: "EV charger and rewire leads in Dunedin",
  77: "new build and heat pump leads across Otago",
  79: "renovation enquiries across Sydney",
  80: "builder clean leads from Caboolture to the Gold Coast",
  81: "interior design enquiries in Teneriffe and Kangaroo Point",
  82: "structural repair and extension leads in Perth",
  83: "builders clean and strata cleaning leads in northern Adelaide",
  84: "renovation and maintenance leads",
  85: "community-level buyer leads in Dubai",
  86: "per-community campaigns in Dubai",
  87: "villa and deep clean leads across Dubai communities",
  88: "fit-out and cleaning leads",
  89: "turning your fit-out projects into steady enquiries",
  90: "fit-out leads across Dubai and Abu Dhabi",
  92: "kitchen and bathroom renovation leads in Bayside and Frankston",
};

/* Hard blocks - never contact these, and never send before the 2026-12-19 batch. */
const BLOCKED_EMAILS = new Set([
  "admin@workingment.com",
  "info@helpmeclean.ae", "info@teilmann.ae", "info@cubeside.co.uk",
  "hello@hkelitebuildinggroup.com.au", "hello@fds-me.com", "info@fds-me.com", "hello@esteller.com",
]);
const MAX_NUM = 92;

function buildBody(num) {
  return `Hi ${GREET[num]} team,

Just following up on my note about ${TOPICS[num]}.

If it helps, I can send a short, free visibility check for your business: three practical fixes for your Google listing, website and ads. No call needed. You can read it and reply when it suits you.

If this is not relevant, just reply "no" and I will not write again.

Best regards,
Saqlain
Founder, ORION.DIGITAL
https://oriondigitalco.github.io/
connectwithoriondigital@gmail.com`;
}

function request(method, url, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body == null ? "" : typeof body === "string" ? body : JSON.stringify(body);
    const opts = { method, headers: { ...headers } };
    if (data) { opts.headers["Content-Type"] = opts.headers["Content-Type"] || "application/json"; opts.headers["Content-Length"] = Buffer.byteLength(data); }
    const r = https.request(url, opts, (res) => {
      let s = ""; res.on("data", (c) => (s += c));
      res.on("end", () => { let p = s; try { p = s ? JSON.parse(s) : null; } catch {} resolve({ status: res.statusCode, body: p }); });
    });
    r.on("error", reject); if (data) r.write(data); r.end();
  });
}

async function getAccessToken() {
  const creds = JSON.parse(fs.readFileSync(CREDS, "utf8"));
  const t = creds.tokens;
  if (t.expiry_date && Date.now() < t.expiry_date - 60000) return t.access_token;
  const keys = JSON.parse(fs.readFileSync(KEYS, "utf8"));
  const inst = keys.installed || keys.web || keys;
  const params = new URLSearchParams({ client_id: inst.client_id, client_secret: inst.client_secret, refresh_token: t.refresh_token, grant_type: "refresh_token" }).toString();
  const res = await request("POST", "https://oauth2.googleapis.com/token", params, { "Content-Type": "application/x-www-form-urlencoded" });
  if (!res.body?.access_token) throw new Error("token refresh failed: " + JSON.stringify(res.body).slice(0, 200));
  t.access_token = res.body.access_token; t.expiry_date = Date.now() + (res.body.expires_in || 3600) * 1000;
  fs.writeFileSync(CREDS, JSON.stringify(creds, null, 2), "utf8");
  return t.access_token;
}

function buildRawMessage({ to, subject, body, inReplyTo }) {
  const messageId = `<${Date.now()}.${Math.random().toString(36).slice(2, 10)}@oriondigitalco.github.io>`;
  const reSubject = `Re: ${subject}`;
  const subjectHeader = /[^\x00-\x7F]/.test(reSubject)
    ? `Subject: =?UTF-8?B?${Buffer.from(reSubject, "utf8").toString("base64")}?=`
    : `Subject: ${reSubject}`;
  const headers = [
    `From: "${SENDER_NAME}" <${SENDER}>`, `To: ${to}`,
    subjectHeader,
    `Date: ${new Date().toUTCString()}`, `Message-ID: ${messageId}`,
    `In-Reply-To: ${inReplyTo}`, `References: ${inReplyTo}`,
    "MIME-Version: 1.0", 'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64", `Reply-To: ${SENDER}`,
  ];
  const bodyB64 = Buffer.from(body.replace(/\r?\n/g, "\r\n"), "utf8").toString("base64");
  return Buffer.from(headers.join("\r\n") + "\r\n\r\n" + bodyB64, "utf8").toString("base64url");
}

function loadLog() {
  try { return JSON.parse(fs.readFileSync(LEDGER_FILE, "utf8")); } catch { return { sent: {} }; }
}
function saveLog(log) {
  fs.writeFileSync(LEDGER_FILE, JSON.stringify(log, null, 2) + "\n", "utf8");
}

/* ----- build queue ----- */
const targets = JSON.parse(fs.readFileSync(TARGETS_FILE, "utf8"));
const log = loadLog();
if (!log.followUps) log.followUps = {};
let queue = targets.filter((t) => {
  if (!t.found || !t.threadId || !t.rfcMessageId) return false;
  if (t.num > MAX_NUM) return false;
  if (BLOCKED_EMAILS.has(t.email.toLowerCase())) return false;
  if (!GREET[t.num] || !TOPICS[t.num]) return false;
  const prev = log.followUps[t.email];
  if (prev && (prev.status === "SENT" || prev.status === "BOUNCED" || prev.status === "DO_NOT_CONTACT")) return false;
  return true;
});
if (onlyArg) queue = queue.filter((t) => t.num === onlyArg);
if (limitArg) queue = queue.slice(0, limitArg);

console.log(`Targets in file: ${targets.length}`);
console.log(`Ready to follow up: ${queue.length}`);
console.log(`Mode: ${SEND ? "SEND" : "DRY-RUN (nothing will be sent)"}\n`);
for (const t of queue) console.log(`#${t.num} ${t.name} <${t.email}> | Re: ${t.subject}`);
if (!SEND) {
  console.log("\n--- DRY RUN: no emails sent. ---\n");
  for (const t of queue.slice(0, 3)) console.log(`----- #${t.num} -----\nSubject: Re: ${t.subject}\n${buildBody(t.num)}\n`);
  process.exit(0);
}
if (!queue.length) { console.log("Nothing to send."); process.exit(0); }

const token = await getAccessToken();
const auth = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
console.log("\nAuthenticated. Sending...\n");

const DELAY_MS = 30000;
let sent = 0, failed = 0, skipped = 0;
for (let i = 0; i < queue.length; i++) {
  const t = queue[i];
  process.stdout.write(`[${i + 1}/${queue.length}] #${t.num} ${t.name} -> ${t.email} ... `);
  try {
    /* Re-check the thread: skip if the lead (or anyone outside the studio) replied. */
    const th = await request("GET", `https://gmail.googleapis.com/gmail/v1/users/me/threads/${t.threadId}?format=metadata&metadataHeaders=From`, null, auth);
    const msgs = th.body?.messages || [];
    const foreign = msgs.filter((m) => {
      const from = (m.payload?.headers || []).find((h) => h.name.toLowerCase() === "from")?.value || "";
      return !/connectwithoriondigital@gmail\.com/i.test(from) && !/mailer-daemon|postmaster/i.test(from);
    });
    if (foreign.length) {
      skipped++;
      log.followUps[t.email] = { num: t.num, name: t.name, email: t.email, subject: `Re: ${t.subject}`, threadId: t.threadId, status: "SKIPPED_REPLIED", note: `thread has a message from: ${foreign.map((m) => (m.payload?.headers || []).find((h) => h.name.toLowerCase() === "from")?.value).join("; ")}` };
      console.log("SKIPPED (lead replied in thread)");
      saveLog(log);
      continue;
    }
    const raw = buildRawMessage({ to: t.email, subject: t.subject, body: buildBody(t.num), inReplyTo: t.rfcMessageId });
    const res = await request("POST", "https://gmail.googleapis.com/gmail/v1/users/me/messages/send", { raw, threadId: t.threadId }, auth);
    if (res.status >= 200 && res.status < 300) {
      sent++;
      log.followUps[t.email] = { num: t.num, name: t.name, email: t.email, subject: `Re: ${t.subject}`, sentAt: new Date().toISOString(), status: "SENT", messageId: res.body?.id, threadId: res.body?.threadId || t.threadId, inReplyTo: t.rfcMessageId };
      console.log(`SENT (${res.body?.id})`);
    } else {
      failed++;
      log.followUps[t.email] = { num: t.num, name: t.name, email: t.email, subject: `Re: ${t.subject}`, sentAt: new Date().toISOString(), status: "FAILED", error: JSON.stringify(res.body).slice(0, 200), threadId: t.threadId };
      console.log(`FAILED (${res.status}) ${JSON.stringify(res.body).slice(0, 160)}`);
    }
  } catch (err) {
    failed++;
    log.followUps[t.email] = { num: t.num, name: t.name, email: t.email, subject: `Re: ${t.subject}`, sentAt: new Date().toISOString(), status: "FAILED", error: err.message, threadId: t.threadId };
    console.log("FAILED - " + err.message);
  }
  saveLog(log);
  if (i < queue.length - 1) await new Promise((r) => setTimeout(r, DELAY_MS));
}
console.log(`\nDone. Sent: ${sent}, Failed: ${failed}, Skipped: ${skipped}. Log: ${LEDGER_FILE}`);
