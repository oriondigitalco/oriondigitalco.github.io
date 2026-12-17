/**
 * Sends the Batch 5 outreach emails via the Gmail REST API using the OAuth
 * credentials already authorised for connectwithoriondigital@gmail.com.
 *
 * Refreshes the access token automatically when it has expired, so it can be
 * re-run at any time without re-authenticating.
 *
 * Credentials: C:\Users\Lenovo\.gmail-mcp\credentials.json
 *
 * Usage:
 *   node send-gmail-api.mjs --dry-run           validate + preview, send nothing
 *   node send-gmail-api.mjs --send --only 40    send only prospect #40
 *   node send-gmail-api.mjs --send --limit 10   send the first 10 pending
 *   node send-gmail-api.mjs --send              send every pending prospect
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
const limitArg = args.includes("--limit") ? Number(args[args.indexOf("--limit") + 1]) : null;

/* Prospects already contacted in batches 1-4 must never be contacted again. */
const ALREADY_SENT_NUMBERS = new Set(Array.from({ length: 39 }, (_, i) => i + 1));

function parseProspects(md) {
  const out = [];
  const blockRe =
    /^###\s+(\d+)\.\s+(.+?)\s+\(`([^`]+)`\)\r?\n\*\*Subject:\*\*\s*(.+)\r?\n```text\r?\n([\s\S]*?)\r?\n```/gm;
  let m;
  while ((m = blockRe.exec(md)) !== null) {
    const [, num, name, email, subject, body] = m;
    out.push({
      num: Number(num),
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      body: body.trim(),
    });
  }
  return out;
}

function loadLog() {
  try {
    return JSON.parse(fs.readFileSync(LEDGER_FILE, "utf8"));
  } catch {
    return { sent: {} };
  }
}
function saveLog(log) {
  fs.writeFileSync(LEDGER_FILE, JSON.stringify(log, null, 2) + "\n", "utf8");
}

/* ----------------------------- Gmail API ----------------------------- */
function post(host, pathname, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = typeof body === "string" ? body : JSON.stringify(body);
    const req = https.request(
      host + pathname,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data), ...headers },
      },
      (res) => {
        let d = "";
        res.on("data", (c) => (d += c));
        res.on("end", () => {
          try {
            resolve({ status: res.statusCode, body: d ? JSON.parse(d) : null });
          } catch {
            resolve({ status: res.statusCode, body: d });
          }
        });
      }
    );
    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

async function getAccessToken() {
  const creds = JSON.parse(fs.readFileSync(CREDS, "utf8"));
  const t = creds.tokens;
  const fresh = t.expiry_date && Date.now() < t.expiry_date - 60000;
  if (fresh) return t.access_token;

  const keys = JSON.parse(fs.readFileSync(KEYS, "utf8"));
  const inst = keys.installed || keys.web || keys;
  const params = new URLSearchParams({
    client_id: inst.client_id,
    client_secret: inst.client_secret,
    refresh_token: t.refresh_token,
    grant_type: "refresh_token",
  }).toString();

  const res = await post("https://oauth2.googleapis.com", "/token", params, {
    "Content-Type": "application/x-www-form-urlencoded",
  });
  if (!res.body || !res.body.access_token) {
    throw new Error("token refresh failed: " + JSON.stringify(res.body).slice(0, 200));
  }
  t.access_token = res.body.access_token;
  t.expiry_date = Date.now() + (res.body.expires_in || 3600) * 1000;
  fs.writeFileSync(CREDS, JSON.stringify(creds, null, 2), "utf8");
  return t.access_token;
}

function buildRawMessage({ to, subject, body }) {
  const messageId = `<${Date.now()}.${Math.random().toString(36).slice(2, 10)}@oriondigitalco.github.io>`;

  // RFC 2047 encode the Subject so non-ASCII characters (em-dashes, curly
  // quotes) in a subject line survive. Pure-ASCII subjects stay readable.
  const subjectHeader = /[^\x00-\x7F]/.test(subject)
    ? `Subject: =?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`
    : `Subject: ${subject}`;

  const headers = [
    `From: "${SENDER_NAME}" <${SENDER}>`,
    `To: ${to}`,
    subjectHeader,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: ${messageId}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    `Reply-To: ${SENDER}`,
  ];

  // Base64 the body rather than sending 8-bit bytes: Gmail rejects raw
  // non-ASCII bytes in the header block, and base64 keeps every line of the
  // raw message 7-bit clean.
  const bodyB64 = Buffer.from(body.replace(/\r?\n/g, "\r\n"), "utf8").toString("base64");
  const raw = headers.join("\r\n") + "\r\n\r\n" + bodyB64;
  return Buffer.from(raw, "utf8").toString("base64url");
}

async function sendEmail(token, prospect) {
  // The prospect record uses `email`; buildRawMessage expects `to`.
  const to = prospect.email;
  if (typeof to !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    throw new Error(`refusing to send: invalid or missing recipient address (${JSON.stringify(to)})`);
  }
  const raw = buildRawMessage({
    to,
    subject: prospect.subject,
    body: prospect.body,
  });

  // Verify the composed header before hitting the API. A malformed "To:"
  // otherwise fails only after the request is sent, which is slow to debug.
  const header = Buffer.from(raw, "base64url").toString("utf8").split("\r\n\r\n")[0];
  if (!new RegExp(`^To: ${to.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "m").test(header)) {
    throw new Error(`refusing to send: composed To header does not match ${to}`);
  }

  return post(
    "https://gmail.googleapis.com",
    "/gmail/v1/users/me/messages/send",
    { raw },
    { Authorization: "Bearer " + token }
  );
}

/* -------------------------------- Main -------------------------------- */
const md = fs.readFileSync(LEADS_FILE, "utf8");
const parsed = parseProspects(md);
const log = loadLog();
const all = parsed.filter((p) => !ALREADY_SENT_NUMBERS.has(p.num));
const skipped = parsed.filter((p) => ALREADY_SENT_NUMBERS.has(p.num));

let queue = all.filter((p) => !log.sent[p.email]);
if (onlyArg) {
  const n = Number(onlyArg);
  queue = queue.filter((p) => p.num === n);
  if (!queue.length) {
    console.log(`Nothing to do: prospect #${n} is not in the Batch 5 list or was already sent.`);
    console.log("Pending numbers: " + all.filter((p) => !log.sent[p.email]).map((p) => p.num).join(", "));
    process.exit(0);
  }
}
if (limitArg) queue = queue.slice(0, limitArg);

console.log(`Parsed ${parsed.length} email blocks from CLIENT-OUTREACH-LEADS.md`);
console.log(`Skipped (already contacted in batches 1-4): ${skipped.length}`);
console.log(`Batch 5 eligible: ${all.length}`);
console.log(`Already sent in this run: ${Object.keys(log.sent).length}`);
console.log(`Queued now: ${queue.length}`);
console.log(`Mode: ${SEND ? "SEND" : "DRY-RUN (nothing will be sent)"}\n`);

if (!queue.length) {
  console.log("All Batch 5 prospects are already sent.");
  process.exit(0);
}
for (const p of queue) {
  console.log(`#${p.num} ${p.name} -> ${p.email}`);
  console.log(`   Subject: ${p.subject}`);
}

if (!SEND) {
  console.log("\n--- DRY RUN: no emails sent. ---");
  console.log("\nSample body:\n");
  console.log(queue[0].body);
  process.exit(0);
}

const token = await getAccessToken();
console.log("\nAuthenticated. Sending...\n");

const DELAY_MS = 45000;
let sent = 0;
let failed = 0;

for (let i = 0; i < queue.length; i++) {
  const p = queue[i];
  process.stdout.write(`[${i + 1}/${queue.length}] #${p.num} ${p.name} -> ${p.email} ... `);
  try {
    const res = await sendEmail(token, p);
    if (res.status >= 200 && res.status < 300) {
      sent++;
      log.sent[p.email] = {
        num: p.num,
        name: p.name,
        email: p.email,
        subject: p.subject,
        sentAt: new Date().toISOString(),
        status: "SENT",
        messageId: res.body?.id,
      };
      console.log(`SENT (${res.body?.id})`);
    } else {
      failed++;
      const errMsg = JSON.stringify(res.body).slice(0, 200);
      log.sent[p.email] = {
        num: p.num, name: p.name, email: p.email, subject: p.subject,
        sentAt: new Date().toISOString(), status: "FAILED", error: errMsg,
      };
      console.log(`FAILED (${res.status}) ${errMsg}`);
    }
  } catch (err) {
    failed++;
    log.sent[p.email] = {
      num: p.num, name: p.name, email: p.email, subject: p.subject,
      sentAt: new Date().toISOString(), status: "FAILED", error: err.message,
    };
    console.log("FAILED - " + err.message);
  }
  saveLog(log);
  if (i < queue.length - 1) await new Promise((r) => setTimeout(r, DELAY_MS));
}

console.log(`\nDone. Sent: ${sent}, Failed: ${failed}. Log: ${LEDGER_FILE}`);
