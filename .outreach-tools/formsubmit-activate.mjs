// Finds the FormSubmit activation link in the Gmail inbox and, with --activate,
// opens it so that connectwithoriondigital@gmail.com becomes activated.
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
        resolve({ status: res.statusCode, headers: res.headers, body: p, raw: s });
      });
    });
    r.on("error", reject);
    if (data) r.write(data);
    r.end();
  });
}

async function token() {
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
  return r.body.access_token;
}

function decodeBody(payload, out = []) {
  if (!payload) return out;
  const data = payload.body?.data;
  if (data) out.push(Buffer.from(data, "base64url").toString("utf8"));
  for (const p of payload.parts || []) decodeBody(p, out);
  return out;
}

const t = await token();
const auth = { Authorization: "Bearer " + t };
const q = encodeURIComponent("from:formsubmit.co newer_than:3d");
const list = await request(
  "GET",
  `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10&q=${q}`,
  null,
  auth
);
const msgs = list.body?.messages || [];
console.log("FormSubmit messages found:", msgs.length);

const links = [];
for (const m of msgs) {
  const r = await request(
    "GET",
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=full`,
    null,
    auth
  );
  const subject = (r.body.payload?.headers || []).find((h) => h.name === "Subject")?.value || "";
  console.log("subject:", subject);
  const html = decodeBody(r.body.payload).join("\n");
  const ai = html.search(/activate/i);
  if (ai > -1) console.log("activate context:", html.slice(Math.max(0, ai - 200), ai + 900).replace(/\s+/g, " "));
  if (!/formsubmit\.co\/(activate|confirm)/i.test(html)) {
    console.log("body parts:", (r.body.payload?.parts || []).map((p) => p.mimeType).join(",") || r.body.payload?.mimeType);
    console.log("body preview:", html.replace(/\s+/g, " ").slice(0, 900));
  }
  for (const match of html.matchAll(/https?:\/\/formsubmit\.co\/[^\s"'<>)]*/gi)) {
    links.push(match[0].replace(/&amp;/g, "&"));
  }
}

const unique = [...new Set(links)];
console.log("links:", unique.length);
unique.forEach((l) => console.log("-", l));

if (process.argv.includes("--activate") && unique.length) {
  const target = unique.find((l) => /activate/i.test(l)) || unique[0];
  console.log("activating:", target);
  const res = await fetch(target, {
    redirect: "follow",
    headers: { Referer: "https://formsubmit.co/", "User-Agent": "Mozilla/5.0" },
  }).catch((e) => ({ status: "error", toString: () => String(e) }));
  console.log("activation status:", res.status);
  const txt = await res.text().catch(() => "");
  console.log("page says:", txt.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 300));
}
