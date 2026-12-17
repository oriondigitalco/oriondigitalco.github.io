/**
 * Reads one Gmail message and prints its headers and decoded body.
 * Usage: node gmail-read.mjs <messageId>
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import https from "node:https";

const CREDS = path.join(os.homedir(), ".gmail-mcp", "credentials.json");
const KEYS = path.join(os.homedir(), ".gmail-mcp", "gcp-oauth.keys.json");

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

function decodeQP(s) {
  // decode quoted-printable, then treat as utf-8
  const bytes = Buffer.from(
    s.replace(/=\r\n/g, "")
      .replace(/=([0-9A-Fa-f]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))),
    "binary"
  );
  return bytes.toString("utf8");
}

function decodeB64(s) {
  return Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
}

function walk(part, out) {
  if (part.body && part.body.data) {
    const enc = part.headers?.find?.((h) => h.name.toLowerCase() === "content-transfer-encoding")?.value;
    out.push(enc && /quoted-printable/i.test(enc) ? decodeQP(part.body.data) : decodeB64(part.body.data));
  }
  (part.parts || []).forEach((p) => walk(p, out));
}

const id = process.argv[2];
if (!id) {
  console.error("usage: node gmail-read.mjs <messageId>");
  process.exit(1);
}

const token = await accessToken();
const r = await request(
  "GET",
  `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=full`,
  null,
  { Authorization: "Bearer " + token }
);
if (r.status !== 200) {
  console.log("status:", r.status, JSON.stringify(r.body).slice(0, 200));
  process.exit(1);
}
const h = r.body.payload.headers || [];
const get = (n) => h.find((x) => x.name.toLowerCase() === n)?.value ?? "";
console.log("Subject:", get("subject"));
console.log("From:   ", get("from"));
console.log("To:     ", get("to"));
console.log("Date:   ", get("date"));
const chunks = [];
walk(r.body.payload, chunks);
console.log("--- body ---");
console.log(chunks.join(""));
