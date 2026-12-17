/**
 * Read-only Gmail health check. Prints no tokens.
 * Usage: node gmail-check.mjs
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
        let parsed = s;
        try {
          parsed = s ? JSON.parse(s) : null;
        } catch {}
        resolve({ status: res.statusCode, body: parsed });
      });
    });
    r.on("error", reject);
    if (data) r.write(data);
    r.end();
  });
}

async function accessToken() {
  const creds = JSON.parse(fs.readFileSync(CREDS, "utf8"));
  const t = creds.tokens;
  if (t.expiry_date && Date.now() < t.expiry_date - 60000) return t.access_token;

  const keys = JSON.parse(fs.readFileSync(KEYS, "utf8"));
  const inst = keys.installed || keys.web || keys;
  const params = new URLSearchParams({
    client_id: inst.client_id,
    client_secret: inst.client_secret,
    refresh_token: t.refresh_token,
    grant_type: "refresh_token",
  }).toString();

  const res = await request("POST", "https://oauth2.googleapis.com/token", params, {
    "Content-Type": "application/x-www-form-urlencoded",
  });
  if (!res.body || !res.body.access_token) {
    throw new Error("refresh failed: " + (res.body?.error_description || res.body?.error || res.status));
  }
  t.access_token = res.body.access_token;
  t.expiry_date = Date.now() + (res.body.expires_in || 3600) * 1000;
  fs.writeFileSync(CREDS, JSON.stringify(creds, null, 2), "utf8");
  return t.access_token;
}

const token = await accessToken();
const auth = { Authorization: "Bearer " + token };

const profile = await request("GET", "https://gmail.googleapis.com/gmail/v1/users/me/profile", null, auth);
console.log("profile status :", profile.status);
if (profile.status === 200) {
  console.log("emailAddress   :", profile.body.emailAddress);
  console.log("messagesTotal  :", profile.body.messagesTotal);
  console.log("threadsTotal   :", profile.body.threadsTotal);
} else {
  console.log("profile error  :", JSON.stringify(profile.body).slice(0, 200));
}

for (const label of ["SENT", "INBOX", "DRAFT"]) {
  const r = await request(
    "GET",
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=100&labelIds=${label}`,
    null,
    auth
  );
  const count = r.status === 200 ? r.body.messages?.length ?? 0 : -1;
  console.log(`${label.padEnd(6)} count : ${count}${r.status !== 200 ? " (status " + r.status + ")" : ""}`);
}
