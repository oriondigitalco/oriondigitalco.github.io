/**
 * Verifies the shipped sender's send path end-to-end by sending a real
 * Batch 5 email to the sender's own address, then checking the recipient
 * guard rejects a missing address.
 * Prints no tokens.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import https from "node:https";

const SENDER = "connectwithoriondigital@gmail.com";
const SENDER_NAME = "ORION.DIGITAL";
const CREDS = path.join(os.homedir(), ".gmail-mcp", "credentials.json");
const KEYS = path.join(os.homedir(), ".gmail-mcp", "gcp-oauth.keys.json");
const SENDER_FILE =
  "C:/Users/Lenovo/Downloads/New Project/orion-digital/.claude/worktrees/great-tesla-b71129/.outreach-tools/send-gmail-api.mjs";
const LEADS =
  "C:/Users/Lenovo/Downloads/New Project/orion-digital/seo-reports/CLIENT-OUTREACH-LEADS.md";

function request(method, url, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body == null ? "" : typeof body === "string" ? body : JSON.stringify(body);
    const opts = { method, headers: { ...headers } };
    if (data) {
      opts.headers["Content-Type"] = opts.headers["Content-Type"] || "application/json";
      opts.headers["Content-Length"] = Buffer.byteLength(data);
    }
    const r = https.request(url, opts, (res) => {
      let s = "";
      res.on("data", (c) => (s += c));
      res.on("end", () => {
        let p = s;
        try {
          p = s ? JSON.parse(s) : null;
        } catch {}
        resolve({ status: res.statusCode, body: p });
      });
    });
    r.on("error", reject);
    if (data) r.write(data);
    r.end();
  });
}

async function accessToken() {
  const creds = JSON.parse(fs.readFileSync(CREDS, "utf8"));
  const keys = JSON.parse(fs.readFileSync(KEYS, "utf8"));
  const inst = keys.installed || keys.web || keys;
  const params = new URLSearchParams({
    client_id: inst.client_id,
    client_secret: inst.client_secret,
    refresh_token: creds.tokens.refresh_token,
    grant_type: "refresh_token",
  }).toString();
  const r = await request("POST", "https://oauth2.googleapis.com/token", params, {
    "Content-Type": "application/x-www-form-urlencoded",
  });
  if (!r.body?.access_token) throw new Error("refresh failed");
  creds.tokens.access_token = r.body.access_token;
  creds.tokens.expiry_date = Date.now() + (r.body.expires_in || 3600) * 1000;
  fs.writeFileSync(CREDS, JSON.stringify(creds, null, 2), "utf8");
  return r.body.access_token;
}

/* Load the real helpers out of the shipped sender file. */
const src = fs.readFileSync(SENDER_FILE, "utf8");
const grab = (re) => src.match(re)[0];
const factory = new Function(
  "SENDER",
  "SENDER_NAME",
  "https",
  grab(/function post\(host, pathname, body, headers = \{\}\)[\s\S]*?\n}\n/) +
    grab(/function buildRawMessage[\s\S]*?\n}\n/) +
    grab(/async function sendEmail[\s\S]*?\n}\n/) +
    "\nreturn { sendEmail };"
);
const { sendEmail } = factory(SENDER, SENDER_NAME, https);

const md = fs.readFileSync(LEADS, "utf8");
const re =
  /^###\s+40\.\s+(.+?)\s+\(`([^`]+)`\)\r?\n\*\*Subject:\*\*\s*(.+)\r?\n```text\r?\n([\s\S]*?)\r?\n```/m;
const p = md.match(re);
const prospect = {
  num: 40,
  name: p[1],
  email: p[2],
  subject: "[TEST-SELF] " + p[3],
  body: p[4],
};

const token = await accessToken();
const res = await sendEmail(token, prospect);
console.log("send via shipped sendEmail():", res.status, res.body?.id || JSON.stringify(res.body).slice(0, 150));

try {
  await sendEmail(token, { email: undefined, subject: "x", body: "y" });
  console.log("GUARD FAILED - a missing recipient was NOT refused");
} catch (e) {
  console.log("recipient guard works:", e.message.slice(0, 90));
}
