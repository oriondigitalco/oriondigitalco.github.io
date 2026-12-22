import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import https from "node:https";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const LEDGER_FILE = path.resolve(HERE, "../seo-reports/outreach-send-log.json");
const CREDS = path.join(os.homedir(), ".gmail-mcp", "credentials.json");
const KEYS = path.join(os.homedir(), ".gmail-mcp", "gcp-oauth.keys.json");
const SENDER = "connectwithoriondigital@gmail.com";
const SENDER_NAME = "ORION.DIGITAL";
const TO = "info@fds-me.com";
const SUBJECT = "Fit-out leads for FDS across Dubai communities";
const BODY = `Hi FDS Middle East team,

I came across fds-me.com and saw your fit-outs, flooring, kitchens, wardrobes and MEP work, including community approvals and NOCs with Nakheel, Emaar and Meraas.

Most Dubai fit-out buyers do not know about NOC handling until it delays their project — leading with that on a dedicated page and Google Ads for "villa fit-out Dubai" style searches usually brings better-qualified enquiries.

At ORION.DIGITAL (https://oriondigitalco.github.io/uae/) we build this on transparent modular packages with 100% account ownership. Would a quick visibility check be useful?

Best regards,
Saqlain
Founder, ORION.DIGITAL
https://oriondigitalco.github.io/industries/furniture-interiors-marketing/
connectwithoriondigital@gmail.com
`;

function post(host, pathname, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = typeof body === "string" ? body : JSON.stringify(body);
    const req = https.request(host + pathname, { method: "POST", headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data), ...headers } }, (res) => {
      let d = ""; res.on("data", (c) => (d += c)); res.on("end", () => { try { resolve({ status: res.statusCode, body: d ? JSON.parse(d) : null }); } catch { resolve({ status: res.statusCode, body: d }); } });
    });
    req.on("error", reject); req.write(data); req.end();
  });
}
async function getAccessToken() {
  const creds = JSON.parse(fs.readFileSync(CREDS, "utf8"));
  const t = creds.tokens;
  if (t.expiry_date && Date.now() < t.expiry_date - 60000) return t.access_token;
  const keys = JSON.parse(fs.readFileSync(KEYS, "utf8"));
  const inst = keys.installed || keys.web || keys;
  const params = new URLSearchParams({ client_id: inst.client_id, client_secret: inst.client_secret, refresh_token: t.refresh_token, grant_type: "refresh_token" }).toString();
  const res = await post("https://oauth2.googleapis.com", "/token", params, { "Content-Type": "application/x-www-form-urlencoded" });
  if (!res.body || !res.body.access_token) throw new Error("token refresh failed: " + JSON.stringify(res.body).slice(0, 200));
  t.access_token = res.body.access_token; t.expiry_date = Date.now() + (res.body.expires_in || 3600) * 1000;
  fs.writeFileSync(CREDS, JSON.stringify(creds, null, 2), "utf8");
  return t.access_token;
}
function buildRawMessage({ to, subject, body }) {
  const messageId = `<${Date.now()}.${Math.random().toString(36).slice(2, 10)}@oriondigitalco.github.io>`;
  const subjectHeader = /[^\\x00-\\x7F]/.test(subject) ? `Subject: =?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=` : `Subject: ${subject}`;
  const headers = [`From: "${SENDER_NAME}" <${SENDER}>`, `To: ${to}`, subjectHeader, `Date: ${new Date().toUTCString()}`, `Message-ID: ${messageId}`, "MIME-Version: 1.0", 'Content-Type: text/plain; charset="UTF-8"', "Content-Transfer-Encoding: base64", `Reply-To: ${SENDER}`];
  const bodyB64 = Buffer.from(body.replace(/\r?\n/g, "\r\n"), "utf8").toString("base64");
  return Buffer.from(headers.join("\r\n") + "\r\n\r\n" + bodyB64, "utf8").toString("base64url");
}
function loadLog() { try { return JSON.parse(fs.readFileSync(LEDGER_FILE, "utf8")); } catch { return { sent: {} }; } }
function saveLog(log) { fs.writeFileSync(LEDGER_FILE, JSON.stringify(log, null, 2) + "\n", "utf8"); }

const log = loadLog();
if (log.sent[TO]) { console.log("Already logged for", TO, "- aborting."); process.exit(0); }
const token = await getAccessToken();
console.log("Authenticated. Sending to", TO, "...");
const raw = buildRawMessage({ to: TO, subject: SUBJECT, body: BODY });
const res = await post("https://gmail.googleapis.com", "/gmail/v1/users/me/messages/send", { raw }, { Authorization: "Bearer " + token });
console.log("HTTP", res.status);
if (res.status >= 200 && res.status < 300) {
  log.sent[TO] = { num: 93, name: "FDS Middle East (recovery via info@)", email: TO, subject: SUBJECT, sentAt: new Date().toISOString(), status: "SENT", messageId: res.body?.id, note: "Recovery for bounced hello@fds-me.com (#91). Alternative address found on Facebook/Ampliz." };
  // mark original bounced address
  if (log.sent["hello@fds-me.com"]) {
    log.sent["hello@fds-me.com"].status = "BOUNCED";
    log.sent["hello@fds-me.com"].error = "mailbox/server misconfigured (remote server misconfigured) — switched to info@fds-me.com";
  }
  saveLog(log);
  console.log("SENT", res.body?.id);
} else {
  log.sent[TO] = { num: 93, name: "FDS Middle East (recovery via info@)", email: TO, subject: SUBJECT, sentAt: new Date().toISOString(), status: "FAILED", error: JSON.stringify(res.body).slice(0, 200) };
  saveLog(log);
  console.log("FAILED", JSON.stringify(res.body).slice(0, 200));
}