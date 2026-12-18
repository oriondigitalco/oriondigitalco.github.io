/**
 * Sends Batch 6 (short 3-4 line) outreach emails via the Gmail REST API
 * from connectwithoriondigital@gmail.com.
 *
 * Hard-blocks every email already contacted in batches 1-5 (prospects 1-61).
 * Logs every attempt to seo-reports/outreach-send-log.json.
 *
 * Usage:
 *   node send-batch6.mjs --dry-run
 *   node send-batch6.mjs --send
 *   node send-batch6.mjs --send --only 62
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
const DRY_RUN = args.includes("--dry-run");
const SEND = args.includes("--send");
const onlyArg = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;

/* Every address contacted in batches 1-5 (prospects 1-61). Never email again. */
const BLOCKED_EMAILS = new Set([
  "info@laboutiquerealestate.com", "hello@thepropertyboutique.ae", "info@elitepropertydxb.com",
  "info@olivebranchdubai.com", "info@tungstenconstruction.co.nz", "info@builder.co.nz",
  "info@helloservices.co.uk", "info@forevercleaning.com.au", "info@hellocleaner.com.au",
  "info@binayah.com", "info@espace.ae", "info@middleeast.ae", "leasing@awtadrealestate.com",
  "info@chaoyi-construction.co.uk", "info@conceptcp.co.uk", "enquiries@cbg-construction.co.uk",
  "info@futureconstructiongroup.co.uk", "hello@buildersltd.co.uk", "info@bespokeinteriordesign.co.nz",
  "contact@dubai-immo.com", "info@ahyanrealestate.com", "info@dur-realestate.com", "info@xsite.ae",
  "info@eamrealestate.ae", "info@deluxeplumbing.co.nz", "admin@davcoelectrical.co.nz",
  "info@vesl.co.nz", "info@cityrewinds.co.nz", "info@holmesplumbing.co.nz",
  "info@vsgpropertygroup.com.au", "hello@naiksrenovations.com.au", "info@artisticasurfaces.com.au",
  "hello@beaufortgreen.co.uk", "info@parksideestates.co.uk", "info@rosewoodestates.co.uk",
  "info@helpmeclean.ae", "hello@cleaningprodubai.com", "info@mells.ae", "info@vr-cleaning.com",
  "hello@cleangreat.co.uk", "enquiries@kiddsclean.co.uk", "sarah@step3construction.co.uk",
  "info@bristol-plumbing.com", "ryan@kowhaicleaning.co.nz", "ben@riseresidential.co.nz",
  "info@housecleanerswellington.co.nz", "build@aproperty.net.au", "nick@enterconstructions.com.au",
  "info@goldcoastcleans.com.au", "contact@menerealestate.com", "admin@realty-force.com",
  "info@teilmann.ae", "info@radyinterior.ae", "info@jartech.ae", "info@rootsreno.com",
  "info@aalama.com", "info@yof.sa", "info@mmt-om.com", "business@graciaoman.com",
  "admin@workingment.com",
]);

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
  if (BLOCKED_EMAILS.has(to.toLowerCase())) throw new Error(`refusing to send: ${to} was already contacted in batches 1-5`);
  const raw = buildRawMessage({ to, subject: p.subject, body: p.body });
  return post("https://gmail.googleapis.com", "/gmail/v1/users/me/messages/send", { raw }, { Authorization: "Bearer " + token });
}

const md = fs.readFileSync(LEADS_FILE, "utf8");
const parsed = parseProspects(md).filter((p) => p.num >= 62);
const log = loadLog();
let queue = parsed.filter((p) => !BLOCKED_EMAILS.has(p.email.toLowerCase()) && !log.sent[p.email]);
if (onlyArg) queue = queue.filter((p) => p.num === Number(onlyArg));

console.log(`Batch 6 blocks parsed: ${parsed.length}`);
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
      log.sent[p.email] = { num: p.num, name: p.name, email: p.email, subject: p.subject, sentAt: new Date().toISOString(), status: "SENT", messageId: res.body?.id };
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
