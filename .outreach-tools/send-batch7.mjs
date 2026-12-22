/**
 * Sends Batch 7 (Singapore furniture outreach, prospects 94-117) via the
 * Gmail REST API from connectwithoriondigital@gmail.com.
 *
 * Safety:
 *  - Only the 24 addresses verified on the companies' live websites on
 *    2026-12-19 can be sent to (hard allow-list below).
 *  - Every address already in outreach-send-log.json (any status except FAILED)
 *    is skipped.
 *  - Workingment is blocked permanently.
 *  - Every attempt is logged to seo-reports/outreach-send-log.json.
 *
 * Usage:
 *   node send-batch7.mjs --dry-run
 *   node send-batch7.mjs --send
 *   node send-batch7.mjs --send --only 94
 *   node send-batch7.mjs --send --limit 5
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import https from "node:https";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LEADS_FILE = path.resolve(HERE, "../seo-reports/CLIENT-OUTREACH-LEADS.md");
const LEDGER_FILE = path.resolve(HERE, "../seo-reports/outreach-send-log.json");
const CREDS = path.join(os.homedir(), ".gmail-mcp", "credentials.json");
const KEYS = path.join(os.homedir(), ".gmail-mcp", "gcp-oauth.keys.json");
const SENDER = "connectwithoriondigital@gmail.com";
const SENDER_NAME = "ORION.DIGITAL";

const args = process.argv.slice(2);
const SEND = args.includes("--send");
const onlyArg = args.includes("--only") ? Number(args[args.indexOf("--only") + 1]) : null;
const limitArg = args.includes("--limit") ? Number(args[args.indexOf("--limit") + 1]) : null;

/* Verified on the live site + MX check on 2026-12-19 (see verify-sg.mjs). */
const VERIFIED = {
  94: "customerservice@novena.com.sg",
  95: "hello@originals.com.sg",
  96: "cosimo.gallery.2013@gmail.com",
  97: "contactus.how.furniture@gmail.com",
  98: "contact@novafurnishing.com",
  99: "contact@xclusivehomesg.com",
  100: "connect@muhome.sg",
  101: "hello@hermanfurniture.com",
  102: "hello@esteller.com",
  103: "admin@newstar.sg",
  104: "hello@f31.sg",
  105: "hello@namufurniture.com.sg",
  106: "design@kautz.com.sg",
  107: "info@steach.com.sg",
  108: "info@jiaxing.com.sg",
  109: "acanthusfurniture@gmail.com",
  110: "cs@kivo.com.sg",
  111: "info@mrcarpenter.sg",
  112: "hello@kaimillwork.sg",
  113: "enquiry@isdesignstudio.co",
  114: "enquire@m2decor.com.sg",
  115: "info@directcarpenter.com",
  116: "enquiries@wongkeunfurniture.com.sg",
  117: "precisioncarpenterssg@gmail.com",
};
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

const md = fs.readFileSync(LEADS_FILE, "utf8");
const parsed = parseProspects(md).filter((p) => p.num >= 94 && p.num <= 117);
const log = loadLog();
let queue = parsed.filter((p) => {
  if (VERIFIED[p.num] !== p.email.toLowerCase()) return false;
  const prev = log.sent[p.email];
  if (prev && (prev.status === "SENT" || prev.status === "BOUNCED" || prev.status === "DO_NOT_CONTACT")) return false;
  return true;
});
if (onlyArg) queue = queue.filter((p) => p.num === onlyArg);
if (limitArg) queue = queue.slice(0, limitArg);

console.log(`Batch 7 blocks parsed: ${parsed.length}`);
console.log(`Verified list: ${Object.keys(VERIFIED).length}`);
console.log(`Queued now: ${queue.length}`);
console.log(`Mode: ${SEND ? "SEND" : "DRY-RUN (nothing will be sent)"}\n`);
for (const p of queue) console.log(`#${p.num} ${p.name} -> ${p.email} | ${p.subject}`);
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
      log.sent[p.email] = { num: p.num, name: p.name, email: p.email, subject: p.subject, market: "Singapore", sentAt: new Date().toISOString(), status: "SENT", messageId: res.body?.id };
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
