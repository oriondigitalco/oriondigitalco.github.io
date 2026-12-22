/**
 * Follow-up discovery: builds the list of every lead emailed so far
 * (batches 1-6 from CLIENT-OUTREACH-LEADS.md tables + the send log),
 * then finds their original sent Gmail message (threadId, RFC Message-ID,
 * subject) and checks the thread for replies.
 *
 * Writes .outreach-tools/followup-targets.json and prints a summary.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import https from "node:https";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LEADS = path.resolve(HERE, "../seo-reports/CLIENT-OUTREACH-LEADS.md");
const LEDGER = path.resolve(HERE, "../seo-reports/outreach-send-log.json");
const OUT = path.join(HERE, "followup-targets.json");
const CREDS = path.join(os.homedir(), ".gmail-mcp", "credentials.json");
const KEYS = path.join(os.homedir(), ".gmail-mcp", "gcp-oauth.keys.json");
const SENDER = "connectwithoriondigital@gmail.com";

/* Addresses known to have bounced or that must never be contacted. */
const SKIP = new Set([
  "admin@workingment.com",            // DO NOT CONTACT, permanent
  "info@helpmeclean.ae",              // bounced (batch 4)
  "info@teilmann.ae",                 // bounced (batch 5)
  "info@cubeside.co.uk",              // bounced (batch 6)
  "hello@hkelitebuildinggroup.com.au",// bounced (batch 6)
  "hello@fds-me.com",                 // bounced (batch 6 recovery)
  "info@fds-me.com",                  // bounced (DSN seen 2026-12-18)
  "hello@esteller.com",               // bounced (batch 7)
]);
/* Batch 7 was sent today (2026-12-19, 06:59-07:19 UTC) - too soon to follow up. */
const HOLD_FROM_NUM = 94;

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

async function accessToken() {
  const creds = JSON.parse(fs.readFileSync(CREDS, "utf8"));
  const t = creds.tokens;
  if (t.expiry_date && Date.now() < t.expiry_date - 60000) return t.access_token;
  const keys = JSON.parse(fs.readFileSync(KEYS, "utf8"));
  const inst = keys.installed || keys.web || keys;
  const params = new URLSearchParams({ client_id: inst.client_id, client_secret: inst.client_secret, refresh_token: t.refresh_token, grant_type: "refresh_token" }).toString();
  const r = await request("POST", "https://oauth2.googleapis.com/token", params, { "Content-Type": "application/x-www-form-urlencoded" });
  if (!r.body?.access_token) throw new Error("token refresh failed");
  t.access_token = r.body.access_token; t.expiry_date = Date.now() + (r.body.expires_in || 3600) * 1000;
  fs.writeFileSync(CREDS, JSON.stringify(creds, null, 2), "utf8");
  return t.access_token;
}

/* ---- 1. Recipients from the markdown tables (nums 1-39) ---- */
const md = fs.readFileSync(LEADS, "utf8");
const leads = new Map();
for (const line of md.split(/\r?\n/)) {
  const m = line.match(/^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|/);
  if (!m) continue;
  const num = Number(m[1]);
  if (num < 1 || num > 39) continue;
  const em = line.match(/`([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})`/);
  if (!em) continue;
  if (!leads.has(num)) leads.set(num, { num, name: m[2].trim(), email: em[1].toLowerCase(), source: "md" });
}
/* ---- 2. Recipients from the send log (nums 40+) ---- */
const log = JSON.parse(fs.readFileSync(LEDGER, "utf8"));
for (const [email, v] of Object.entries(log.sent)) {
  if (v.num >= 40 && v.num < HOLD_FROM_NUM && !leads.has(v.num)) {
    leads.set(v.num, { num: v.num, name: v.name, email: email.toLowerCase(), source: "log", status: v.status, messageId: v.messageId });
  }
}

const token = await accessToken();
const auth = { Authorization: "Bearer " + token };
const G = "https://gmail.googleapis.com/gmail/v1/users/me";

async function getThreadReplies(threadId) {
  const r = await request("GET", `${G}/threads/${threadId}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`, null, auth);
  const msgs = r.body?.messages || [];
  return msgs
    .map((m) => {
      const h = m.payload?.headers || [];
      const g = (n) => h.find((x) => x.name.toLowerCase() === n.toLowerCase())?.value || "";
      return { id: m.id, from: g("From"), subject: g("Subject"), date: g("Date"), snippet: m.snippet || "" };
    })
    .filter((x) => !/connectwithoriondigital@gmail\.com/i.test(x.from) && !/mailer-daemon|postmaster/i.test(x.from));
}

const targets = [];
for (const lead of [...leads.values()].sort((a, b) => a.num - b.num)) {
  if (SKIP.has(lead.email)) { console.log(`SKIP  #${lead.num} ${lead.email} (blocked/bounced)`); continue; }
  const q = encodeURIComponent(`in:sent to:${lead.email}`);
  const list = await request("GET", `${G}/messages?q=${q}&maxResults=5`, null, auth);
  const msgs = list.body?.messages || [];
  let orig = null;
  for (const m of msgs) {
    const r = await request("GET", `${G}/messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject&metadataHeaders=Date&metadataHeaders=Message-ID`, null, auth);
    const h = r.body?.payload?.headers || [];
    const g = (n) => h.find((x) => x.name.toLowerCase() === n.toLowerCase())?.value || "";
    if (!/connectwithoriondigital@gmail\.com/i.test(g("From"))) continue;
    const to = g("To").toLowerCase();
    if (!to.includes(lead.email)) continue;
    orig = { id: m.id, threadId: r.body.threadId, rfcMessageId: g("Message-ID"), subject: g("Subject"), date: g("Date"), to: g("To") };
    if (lead.messageId && m.id === lead.messageId) break;
  }
  if (!orig) { console.log(`MISS  #${lead.num} ${lead.name} <${lead.email}> - no sent message found`); targets.push({ ...lead, found: false }); continue; }
  const replies = await getThreadReplies(orig.threadId);
  targets.push({ ...lead, found: true, threadId: orig.threadId, rfcMessageId: orig.rfcMessageId, subject: orig.subject, origId: orig.id, origDate: orig.date, replies });
  console.log(`${replies.length ? "REPLY" : "OK   "} #${lead.num} ${lead.name} <${lead.email}> | thread ${orig.threadId} | ${orig.subject}${replies.length ? " | REPLIES: " + replies.map((x) => x.from).join(", ") : ""}`);
}

fs.writeFileSync(OUT, JSON.stringify(targets, null, 1), "utf8");
console.log(`\nTargets: ${targets.length} | found: ${targets.filter((t) => t.found).length} | with replies: ${targets.filter((t) => (t.replies || []).length).length} | not found: ${targets.filter((t) => !t.found).length}`);
