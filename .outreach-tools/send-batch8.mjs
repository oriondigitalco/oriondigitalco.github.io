/**
 * Sends Batch 8 (Singapore F&B, tuition, renovation, clinics; prospects 119-150)
 * via the Gmail REST API from connectwithoriondigital@gmail.com.
 *
 * Safety:
 *  - Only the 32 addresses verified on the companies' live websites on
 *    2026-12-19 (verify-batch8.mjs) can be sent to (hard allow-list below).
 *  - Every address already in outreach-send-log.json (any status except FAILED)
 *    is skipped.
 *  - Workingment is blocked permanently.
 *  - Every attempt is logged to seo-reports/outreach-send-log.json.
 *
 * Usage:
 *   node send-batch8.mjs --dry-run
 *   node send-batch8.mjs --send
 *   node send-batch8.mjs --send --only 119
 *   node send-batch8.mjs --send --limit 5
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import https from "node:https";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LEADS_FILE = path.resolve(HERE, "../seo-reports/CLIENT-OUTREACH-LEADS.md");
const SECTION_FILE = path.resolve(HERE, "batch8-section.md");
const LEDGER_FILE = path.resolve(HERE, "../seo-reports/outreach-send-log.json");
const CREDS = path.join(os.homedir(), ".gmail-mcp", "credentials.json");
const KEYS = path.join(os.homedir(), ".gmail-mcp", "gcp-oauth.keys.json");
const SENDER = "connectwithoriondigital@gmail.com";
const SENDER_NAME = "ORION.DIGITAL";

const args = process.argv.slice(2);
const SEND = args.includes("--send");
const onlyArg = args.includes("--only") ? Number(args[args.indexOf("--only") + 1]) : null;
const limitArg = args.includes("--limit") ? Number(args[args.indexOf("--limit") + 1]) : null;

/* Verified on the live site + MX check on 2026-12-19 (see verify-batch8.mjs). */
const VERIFIED = {
  119: "hello@dailyground.co",
  120: "hello@atlascoffeehouse.com.sg",
  121: "hello@keongsaikbakery.com",
  122: "hello@donamanis.com",
  123: "hello@gtcoffee.com",
  124: "hello@littleroguecoffee.com",
  125: "hello@bakeri.com.sg",
  126: "thonghuatbreads@gmail.com",
  127: "nassimhill@imaginings.com.sg",
  128: "info@brainmatter.com.sg",
  129: "contact@camden.edu.sg",
  130: "springtuition8@gmail.com",
  131: "admin@habitatlearningcentre.com",
  132: "info@focuseducation.com.sg",
  133: "enquiries@gavintuition.com",
  134: "enquiry@alphagradestuition.com",
  135: "hello@mindlab-international.com",
  136: "sshreno@gmail.com",
  137: "enquiry@prdt.com.sg",
  138: "admin@hoongfattheng.com.sg",
  139: "dreamcreationsenquiry@gmail.com",
  140: "info@pjdesign.sg",
  141: "hello@kinghalldesign.com",
  142: "info@pangngdental.com",
  143: "contact@dentalworks.com.sg",
  144: "info@ashforddental.com.sg",
  145: "info@dentalforte.com.sg",
  146: "enquiry@dentalpeople.com.sg",
  147: "hello@newlifedental.com.sg",
  148: "hello@drmiketeoh.com",
  149: "enquiries@brightdental.com.sg",
  150: "contact@toothsmith.sg",
};
const SECTOR = {
  FnB: [119, 127], Tuition: [128, 135], Renovation: [136, 141], Clinic: [142, 150],
};
function sectorOf(num) {
  for (const [name, [a, b]] of Object.entries(SECTOR)) if (num >= a && num <= b) return name;
  return "Singapore";
}
const PERMANENT_BLOCK = new Set(["admin@workingment.com"]);

function parseProspects(md) {
  const out = [];
  const blockRe =
    /^###\s+(\d+)\.\s+(.+?)\s+\(`([^`]+)`\)\r?\n\*\*Subject:\*\*\s*(.+)\r?\n```text\r?\n([\s\S]*?)\r?\n```/gm;
  let m;
  while ((m = blockRe.exec(md)) !== null) {
    const [, num, name, email, subject, body] = m;
    out.push({ num: Number(num), name: name.trim(), email: email.trim(), subject: subject.trim(), body: body.trim() });
  }
  return out;
}

function loadLog() {
  try { return JSON.parse(fs.readFileSync(LEDGER_FILE, "utf8")); } catch { return { sent: {} }; }
}
function saveLog(log) {
  fs.writeFileSync(LEDGER_FILE, JSON.stringify(log, null, 2) + "\n", "utf8");
}

function post(host, pathname, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = typeof body === "string" ? body : JSON.stringify(body);
    const req = https.request(host + pathname, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data), ...headers },
    }, (res) => {
      let d = "";
      res.on("data", (c) => (d += c));
      res.on("end", () => { try { resolve({ status: res.statusCode, body: d ? JSON.parse(d) : null }); } catch { resolve({ status: res.statusCode, body: d }); } });
    });
    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

async function getAccessToken() {
  const creds = JSON.parse(fs.readFileSync(CREDS, "utf8"));
  const t = creds.tokens;
  if (t.expiry_date && Date.now() < t.expiry_date - 60000) return t.access_token;
  const keys = JSON.parse(fs.readFileSync(KEYS, "utf8"));
  const inst = keys.installed || keys.web || keys;
  const params = new URLSearchParams({
    client_id: inst.client_id, client_secret: inst.client_secret,
    refresh_token: t.refresh_token, grant_type: "refresh_token",
  }).toString();
  const res = await post("https://oauth2.googleapis.com", "/token", params, { "Content-Type": "application/x-www-form-urlencoded" });
  if (!res.body || !res.body.access_token) throw new Error("token refresh failed: " + JSON.stringify(res.body).slice(0, 200));
  t.access_token = res.body.access_token;
  t.expiry_date = Date.now() + (res.body.expires_in || 3600) * 1000;
  fs.writeFileSync(CREDS, JSON.stringify(creds, null, 2), "utf8");
  return t.access_token;
}

function buildRawMessage({ to, subject, body }) {
  const messageId = `<${Date.now()}.${Math.random().toString(36).slice(2, 10)}@oriondigitalco.github.io>`;
  const subjectHeader = /[^\x00-\x7F]/.test(subject)
    ? `Subject: =?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`
    : `Subject: ${subject}`;
  const headers = [
    `From: "${SENDER_NAME}" <${SENDER}>`, `To: ${to}`, subjectHeader,
    `Date: ${new Date().toUTCString()}`, `Message-ID: ${messageId}`,
    "MIME-Version: 1.0", 'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64", `Reply-To: ${SENDER}`,
  ];
  const bodyB64 = Buffer.from(body.replace(/\r?\n/g, "\r\n"), "utf8").toString("base64");
  return Buffer.from(headers.join("\r\n") + "\r\n\r\n" + bodyB64, "utf8").toString("base64url");
}

async function sendEmail(token, p) {
  const to = p.email;
  if (typeof to !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new Error(`invalid recipient ${JSON.stringify(to)}`);
  if (PERMANENT_BLOCK.has(to.toLowerCase())) throw new Error(`refusing to send: ${to} is permanently blocked`);
  if (VERIFIED[p.num] !== to.toLowerCase()) throw new Error(`refusing to send: ${to} does not match the verified address for #${p.num}`);
  const raw = buildRawMessage({ to, subject: p.subject, body: p.body });
  return post("https://gmail.googleapis.com", "/gmail/v1/users/me/messages/send", { raw }, { Authorization: "Bearer " + token });
}

const md = fs.readFileSync(SECTION_FILE, "utf8");
const parsed = parseProspects(md).filter((p) => p.num >= 119 && p.num <= 150);
const log = loadLog();
let queue = parsed.filter((p) => {
  if (VERIFIED[p.num] !== p.email.toLowerCase()) return false;
  const prev = log.sent[p.email];
  if (prev && (prev.status === "SENT" || prev.status === "BOUNCED" || prev.status === "DO_NOT_CONTACT")) return false;
  return true;
});
if (onlyArg) queue = queue.filter((p) => p.num === onlyArg);
if (limitArg) queue = queue.slice(0, limitArg);

console.log(`Batch 8 blocks parsed: ${parsed.length}`);
console.log(`Verified list: ${Object.keys(VERIFIED).length}`);
console.log(`Queued now: ${queue.length}`);
console.log(`Mode: ${SEND ? "SEND" : "DRY-RUN (nothing will be sent)"}\n`);
for (const p of queue) console.log(`#${p.num} [${sectorOf(p.num)}] ${p.name} -> ${p.email} | ${p.subject}`);
if (!SEND) { console.log("\n--- DRY RUN: no emails sent. ---"); process.exit(0); }
if (!queue.length) { console.log("Nothing to send."); process.exit(0); }

const token = await getAccessToken();
console.log("\nAuthenticated. Sending...\n");
const DELAY_MS = 45000;
let sent = 0, failed = 0;
for (let i = 0; i < queue.length; i++) {
  const p = queue[i];
  process.stdout.write(`[${i + 1}/${queue.length}] #${p.num} ${p.name} -> ${p.email} ... `);
  try {
    const res = await sendEmail(token, p);
    if (res.status >= 200 && res.status < 300) {
      sent++;
      log.sent[p.email] = { num: p.num, name: p.name, email: p.email, subject: p.subject, market: "Singapore", sector: sectorOf(p.num), sentAt: new Date().toISOString(), status: "SENT", messageId: res.body?.id };
      console.log(`SENT (${res.body?.id})`);
    } else {
      failed++;
      const errMsg = JSON.stringify(res.body).slice(0, 200);
      log.sent[p.email] = { num: p.num, name: p.name, email: p.email, subject: p.subject, sentAt: new Date().toISOString(), status: "FAILED", error: errMsg };
      console.log(`FAILED (${res.status}) ${errMsg}`);
    }
  } catch (err) {
    failed++;
    log.sent[p.email] = { num: p.num, name: p.name, email: p.email, subject: p.subject, sentAt: new Date().toISOString(), status: "FAILED", error: err.message };
    console.log("FAILED - " + err.message);
  }
  saveLog(log);
  if (i < queue.length - 1) await new Promise((r) => setTimeout(r, DELAY_MS));
}
console.log(`\nDone. Sent: ${sent}, Failed: ${failed}. Log: ${LEDGER_FILE}`);
