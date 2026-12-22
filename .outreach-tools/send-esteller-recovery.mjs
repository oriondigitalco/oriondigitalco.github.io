/**
 * Recovery send for Esteller Furniture (#102): hello@esteller.com bounced
 * (550 5.4.1 Access denied). Esteller's own contact page also lists
 * hello@esteller.sg (Google Workspace MX), so the same email goes there.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import https from "node:https";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LEDGER = path.join(HERE, "../seo-reports/outreach-send-log.json");
const CREDS = path.join(os.homedir(), ".gmail-mcp", "credentials.json");
const KEYS = path.join(os.homedir(), ".gmail-mcp", "gcp-oauth.keys.json");
const SENDER = "connectwithoriondigital@gmail.com";
const TO = "hello@esteller.sg";
const SUBJECT = "Furniture leads in Sembawang for Esteller";
const BODY = `Hi Esteller Furniture team,

I came across esteller.sg and saw your curated living, dining and bedroom collections at the Sembawang showroom.

New-town buyers search "furniture shop Sembawang" and your collection names. A local page, a complete Google Business Profile and catalogue ads on Meta usually send more people to the showroom.

At ORION.DIGITAL (https://oriondigitalco.github.io/industries/furniture-interiors-marketing/) we set this up on transparent packages with full account ownership. Would a quick visibility check be useful?

Best regards,
Saqlain
Founder, ORION.DIGITAL
https://oriondigitalco.github.io/industries/furniture-interiors-marketing/
connectwithoriondigital@gmail.com`;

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

async function token() {
  const creds = JSON.parse(fs.readFileSync(CREDS, "utf8"));
  const t = creds.tokens;
  if (t.expiry_date && Date.now() < t.expiry_date - 60000) return t.access_token;
  const keys = JSON.parse(fs.readFileSync(KEYS, "utf8"));
  const inst = keys.installed || keys.web || keys;
  const params = new URLSearchParams({ client_id: inst.client_id, client_secret: inst.client_secret, refresh_token: t.refresh_token, grant_type: "refresh_token" }).toString();
  const res = await post("https://oauth2.googleapis.com", "/token", params, { "Content-Type": "application/x-www-form-urlencoded" });
  if (!res.body?.access_token) throw new Error("token refresh failed");
  t.access_token = res.body.access_token;
  t.expiry_date = Date.now() + (res.body.expires_in || 3600) * 1000;
  fs.writeFileSync(CREDS, JSON.stringify(creds, null, 2), "utf8");
  return t.access_token;
}

function raw({ to, subject, body }) {
  const id = `<${Date.now()}.${Math.random().toString(36).slice(2, 10)}@oriondigitalco.github.io>`;
  const headers = [
    `From: "ORION.DIGITAL" <${SENDER}>`, `To: ${to}`, `Subject: ${subject}`,
    `Date: ${new Date().toUTCString()}`, `Message-ID: ${id}`, "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"', "Content-Transfer-Encoding: base64", `Reply-To: ${SENDER}`,
  ];
  const bodyB64 = Buffer.from(body.replace(/\r?\n/g, "\r\n"), "utf8").toString("base64");
  return Buffer.from(headers.join("\r\n") + "\r\n\r\n" + bodyB64, "utf8").toString("base64url");
}

const log = JSON.parse(fs.readFileSync(LEDGER, "utf8"));
if (log.sent[TO] && log.sent[TO].status === "SENT") { console.log("Already sent to", TO); process.exit(0); }
if (log.sent["hello@esteller.com"]) {
  log.sent["hello@esteller.com"].status = "BOUNCED";
  log.sent["hello@esteller.com"].error = "550 5.4.1 Recipient address rejected: Access denied (Outlook)";
}

const t = await token();
const res = await post("https://gmail.googleapis.com", "/gmail/v1/users/me/messages/send", { raw: raw({ to: TO, subject: SUBJECT, body: BODY }) }, { Authorization: "Bearer " + t });
if (res.status >= 200 && res.status < 300) {
  log.sent[TO] = { num: 118, name: "Esteller Furniture (recovery via esteller.sg)", email: TO, subject: SUBJECT, market: "Singapore", sentAt: new Date().toISOString(), status: "SENT", messageId: res.body?.id, note: "Recovery for bounced hello@esteller.com (#102). hello@esteller.sg is also published on esteller.sg." };
  fs.writeFileSync(LEDGER, JSON.stringify(log, null, 2) + "\n", "utf8");
  console.log("SENT recovery to", TO, res.body?.id);
} else {
  console.log("FAILED", res.status, JSON.stringify(res.body).slice(0, 300));
}
