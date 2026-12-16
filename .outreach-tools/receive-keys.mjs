/**
 * One-shot local receiver: the browser POSTs the OAuth keys JSON here so the
 * client secret is written straight to disk and never passes through the
 * conversation transcript.
 *
 * Run: node receive-keys.mjs
 * Writes: ~/.gmail-mcp/gcp-oauth.keys.json
 */
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TARGET_DIR = path.join(os.homedir(), ".gmail-mcp");
const TARGET = path.join(TARGET_DIR, "gcp-oauth.keys.json");
const PORT = 8971;

fs.mkdirSync(TARGET_DIR, { recursive: true });

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    return res.end();
  }

  if (req.method !== "POST") {
    res.writeHead(405);
    return res.end("method not allowed");
  }

  let body = "";
  req.on("data", (c) => {
    body += c;
    if (body.length > 100000) req.destroy();
  });

  req.on("end", () => {
    try {
      const parsed = JSON.parse(body);
      const installed = parsed.installed || parsed.web || parsed;
      if (!installed.client_id || !installed.client_secret) {
        res.writeHead(400, { "Access-Control-Allow-Origin": "*" });
        return res.end("missing client_id/client_secret");
      }
      if (!installed.redirect_uris) installed.redirect_uris = ["http://localhost:3000/oauth2callback"];
      if (!installed.auth_uri) installed.auth_uri = "https://accounts.google.com/o/oauth2/auth";
      if (!installed.token_uri) installed.token_uri = "https://oauth2.googleapis.com/token";
      if (!installed.auth_provider_x509_cert_url)
        installed.auth_provider_x509_cert_url = "https://www.googleapis.com/oauth2/v1/certs";

      const out = { installed };
      fs.writeFileSync(TARGET, JSON.stringify(out, null, 2) + "\n", { encoding: "utf8", mode: 0o600 });
      // Restrict to the user only (best effort on Windows)
      try {
        fs.chmodSync(TARGET, 0o600);
      } catch {}

      console.log("OK: wrote " + TARGET);
      console.log("client_id: " + installed.client_id);
      console.log("redirect_uris: " + JSON.stringify(installed.redirect_uris));
      res.writeHead(200, { "Access-Control-Allow-Origin": "*", "Content-Type": "text/plain" });
      res.end("saved");
      setTimeout(() => server.close(() => process.exit(0)), 300);
    } catch (err) {
      res.writeHead(400, { "Access-Control-Allow-Origin": "*" });
      res.end("invalid json: " + err.message);
    }
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("Listening on http://127.0.0.1:" + PORT);
  console.log("Will write to: " + TARGET);
});
