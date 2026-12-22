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
    if (data) { opts.headers["Content-Type"] = opts.headers["Content-Type"] || "application/json"; opts.headers["Content-Length"] = Buffer.byteLength(data); }
    const r = https.request(url, opts, (res) => {
      let s = ""; res.on("data", (c) => (s += c)); res.on("end", () => { let p = s; try { p = s ? JSON.parse(s) : null; } catch {} resolve({ status: res.statusCode, body: p }); });
    });
    r.on("error", reject); if (data) r.write(data); r.end();
  });
}
async function token() {
  const creds = JSON.parse(fs.readFileSync(CREDS, "utf8"));
  const keys = JSON.parse(fs.readFileSync(KEYS, "utf8"));
  const inst = keys.installed || keys.web || keys;
  const params = new URLSearchParams({ client_id: inst.client_id, client_secret: inst.client_secret, refresh_token: creds.tokens.refresh_token, grant_type: "refresh_token" }).toString();
  const r = await request("POST", "https://oauth2.googleapis.com/token", params, { "Content-Type": "application/x-www-form-urlencoded" });
  if (!r.body?.access_token) throw new Error("refresh failed");
  creds.tokens.access_token = r.body.access_token; creds.tokens.expiry_date = Date.now() + (r.body.expires_in || 3600) * 1000;
  fs.writeFileSync(CREDS, JSON.stringify(creds, null, 2), "utf8");
  return r.body.access_token;
}
const t = await token(); const auth = { Authorization: "Bearer " + t };
const list = await request("GET", "https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=50&labelIds=INBOX", null, auth);
if (list.status !== 200) { console.log("list err", list.status, JSON.stringify(list.body).slice(0,200)); process.exit(1); }
const msgs = list.body.messages || [];
console.log("INBOX messages:", msgs.length);
for (const m of msgs) {
  const r = await request("GET", `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`, null, auth);
  const h = r.body.payload?.headers || [];
  const get = (n) => h.find((x) => x.name.toLowerCase() === n.toLowerCase())?.value ?? "";
  console.log("--------------------------------------------------");
  console.log("id:", m.id);
  console.log("date:", get("Date"));
  console.log("from:", get("From"));
  console.log("subj:", get("Subject"));
  console.log("snippet:", (r.body.snippet || "").slice(0, 200));
}