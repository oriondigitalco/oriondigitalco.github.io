// Lists every FormSubmit-related message in the mailbox (any label) to confirm delivery.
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

const creds = JSON.parse(fs.readFileSync(CREDS, "utf8"));
const keys = JSON.parse(fs.readFileSync(KEYS, "utf8"));
const inst = keys.installed || keys.web || keys;
const params = new URLSearchParams({
  client_id: inst.client_id,
  client_secret: inst.client_secret,
  refresh_token: creds.tokens.refresh_token,
  grant_type: "refresh_token",
}).toString();
const tok = await request("POST", "https://oauth2.googleapis.com/token", params, {
  "Content-Type": "application/x-www-form-urlencoded",
});
const auth = { Authorization: "Bearer " + tok.body.access_token };

const q = encodeURIComponent("formsubmit.co");
const list = await request(
  "GET",
  `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=20&q=${q}`,
  null,
  auth
);
const msgs = list.body?.messages || [];
console.log("messages mentioning formsubmit:", msgs.length);
for (const m of msgs) {
  const r = await request(
    "GET",
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,
    null,
    auth
  );
  const h = r.body.payload?.headers || [];
  const get = (n) => h.find((x) => x.name.toLowerCase() === n.toLowerCase())?.value ?? "";
  console.log("-", get("Date"), "|", get("From"), "|", get("Subject"), "| labels:", (r.body.labelIds || []).join(","));
}
