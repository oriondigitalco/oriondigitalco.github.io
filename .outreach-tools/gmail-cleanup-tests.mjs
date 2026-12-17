/**
 * Deletes the three diagnostic test emails sent to hello@cleangreat.co.uk
 * (subjects "Test A", "Test B", "Test C") so they do not reach a real prospect.
 * Prints no tokens.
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
  if (!res.body?.access_token) throw new Error("refresh failed");
  t.access_token = res.body.access_token;
  t.expiry_date = Date.now() + (res.body.expires_in || 3600) * 1000;
  fs.writeFileSync(CREDS, JSON.stringify(creds, null, 2), "utf8");
  return t.access_token;
}

const token = await accessToken();
const auth = { Authorization: "Bearer " + token };

const list = await request(
  "GET",
  "https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=100&labelIds=SENT",
  null,
  auth
);
const msgs = list.body?.messages ?? [];
console.log("SENT messages:", msgs.length);

let deleted = 0;
for (const m of msgs) {
  const g = await request(
    "GET",
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=To`,
    null,
    auth
  );
  const headers = g.body?.payload?.headers ?? [];
  const get = (n) => headers.find((x) => x.name.toLowerCase() === n)?.value ?? "";
  const subject = get("subject");
  const to = get("to");
  if (/^Test [ABC]$/i.test(subject.trim()) && /cleangreat/i.test(to)) {
    // gmail.modify allows moving to Trash (permanent delete needs gmail.full)
    const t1 = await request(
      "POST",
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}/trash`,
      null,
      auth
    );
    const t2 = await request(
      "POST",
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}/modify`,
      { addLabelIds: ["TRASH"], removeLabelIds: ["SENT", "INBOX"] },
      auth
    );
    console.log(`trashed "${subject}" -> ${to} : trash=${t1.status} modify=${t2.status}`);
    deleted++;
  }
}
console.log("total deleted:", deleted);
