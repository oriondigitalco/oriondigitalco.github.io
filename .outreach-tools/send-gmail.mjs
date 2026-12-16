/**
 * Minimal Gmail SMTP sender for ORION.DIGITAL outreach.
 * Uses only Node built-ins (tls, net) - no npm dependencies.
 *
 * Credentials come from environment variables:
 *   SMTP_APP_PASSWORD  - 16-char Google app password for the sender account
 *   SMTP_USER          - sender address (defaults to connectwithoriondigital@gmail.com)
 *
 * Usage:
 *   node send-gmail.mjs --dry-run           validate + preview, send nothing
 *   node send-gmail.mjs --send --only 40    send only prospect #40
 *   node send-gmail.mjs --send --limit 10   send first 10 pending
 */
import fs from "node:fs";
import path from "node:path";
import tls from "node:tls";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LEADS_FILE = path.resolve(HERE, "../seo-reports/CLIENT-OUTREACH-LEADS.md");
const LEDGER_FILE = path.resolve(HERE, "../seo-reports/outreach-send-log.json");
const SENDER = process.env.SMTP_USER || "connectwithoriondigital@gmail.com";
const SENDER_NAME = "ORION.DIGITAL";

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const SEND = args.includes("--send");
const onlyArg = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
const limitArg = args.includes("--limit") ? Number(args[args.indexOf("--limit") + 1]) : null;
const testMode = args.includes("--test-to-self");

/* ------------------------------------------------------------------ */
/* Parse the Batch 5 outreach emails out of CLIENT-OUTREACH-LEADS.md  */
/* ------------------------------------------------------------------ */
function parseProspects(md) {
  const out = [];
  // Each email block looks like:  ### 40. Business (`email`)
  const blockRe = /^###\s+(\d+)\.\s+(.+?)\s+\(`([^`]+)`\)\r?\n\*\*Subject:\*\*\s*(.+)\r?\n```text\r?\n([\s\S]*?)\r?\n```/gm;
  let m;
  while ((m = blockRe.exec(md)) !== null) {
    const [, num, name, email, subject, body] = m;
    out.push({
      num: Number(num),
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      body: body.trim(),
    });
  }
  return out;
}

/**
 * Prospects already contacted in earlier batches (1-4, plus the original
 * template section). Numbers 1-9 were the first templates; 10-39 were sent
 * per the Batch 2-4 sent logs in CLIENT-OUTREACH-LEADS.md.
 * Only the Batch 5 numbers (40+) are new and eligible to send.
 */
const ALREADY_SENT_NUMBERS = new Set(
  Array.from({ length: 39 }, (_, i) => i + 1)
);

function loadLog() {
  try {
    return JSON.parse(fs.readFileSync(LEDGER_FILE, "utf8"));
  } catch {
    return { sent: {} };
  }
}

function saveLog(log) {
  fs.writeFileSync(LEDGER_FILE, JSON.stringify(log, null, 2) + "\n", "utf8");
}

/* ------------------------------------------------------------------ */
/* Minimal SMTP client over TLS (port 465)                              */
/* ------------------------------------------------------------------ */
function smtpSend({ to, subject, body, appPassword }) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect(
      { host: "smtp.gmail.com", port: 465, servername: "smtp.gmail.com" },
      () => {
        socket.write("EHLO oriondigitalco.github.io\r\n");
      }
    );

    const log = [];
    let stage = 0;
    let buffer = "";
    let settled = false;

    const fail = (err) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      reject(err);
    };
    const done = (info) => {
      if (settled) return;
      settled = true;
      try {
        socket.write("QUIT\r\n");
      } catch {}
      socket.end();
      resolve(info);
    };

    socket.setTimeout(45000, () => fail(new Error("SMTP timeout")));

    socket.on("error", fail);

    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      let idx;
      while ((idx = buffer.indexOf("\r\n")) !== -1) {
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        log.push(line);

        // Multi-line continuation: "250-..." keeps the same code
        const code = parseInt(line.slice(0, 3), 10);

        if (stage === 0) {
          if (code !== 220) return fail(new Error("Greeting failed: " + line));
          socket.write("AUTH LOGIN\r\n");
          stage = 1;
        } else if (stage === 1) {
          if (code !== 334) return fail(new Error("AUTH rejected: " + line));
          socket.write(Buffer.from(SENDER, "utf8").toString("base64") + "\r\n");
          stage = 2;
        } else if (stage === 2) {
          if (code !== 334) return fail(new Error("Username rejected: " + line));
          socket.write(Buffer.from(appPassword, "utf8").toString("base64") + "\r\n");
          stage = 3;
        } else if (stage === 3) {
          if (code !== 235) return fail(new Error("Password rejected: " + line));
          socket.write(`MAIL FROM:<${SENDER}>\r\n`);
          stage = 4;
        } else if (stage === 4) {
          if (code !== 250) return fail(new Error("MAIL FROM rejected: " + line));
          socket.write(`RCPT TO:<${to}>\r\n`);
          stage = 5;
        } else if (stage === 5) {
          if (code !== 250) return fail(new Error("RCPT TO rejected: " + line));
          socket.write("DATA\r\n");
          stage = 6;
        } else if (stage === 6) {
          if (code !== 354) return fail(new Error("DATA rejected: " + line));
          const message = buildMessage({ to, subject, body });
          // Dot-stuffing: any line starting with "." gets an extra "."
          const stuffed = message.replace(/\r\n\./g, "\r\n..");
          socket.write(stuffed + "\r\n.\r\n");
          stage = 7;
        } else if (stage === 7) {
          if (code !== 250) return fail(new Error("Message rejected: " + line));
          return done({ ok: true, log });
        }
      }
    });
  });
}

function buildMessage({ to, subject, body }) {
  const messageId = `<${Date.now()}.${Math.random().toString(36).slice(2, 10)}@oriondigitalco.github.io>`;
  const headers = [
    `From: "${SENDER_NAME}" <${SENDER}>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: ${messageId}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: 8bit",
    `Reply-To: ${SENDER}`,
  ];
  // Normalise to CRLF and ensure body ends with a newline before the dot
  return headers.join("\r\n") + "\r\n\r\n" + body.replace(/\r?\n/g, "\r\n") + "\r\n";
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */
const md = fs.readFileSync(LEADS_FILE, "utf8");
const parsed = parseProspects(md);
const log = loadLog();

// Guard against re-sending to anyone contacted in batches 1-4
const all = parsed.filter((p) => !ALREADY_SENT_NUMBERS.has(p.num));
const skipped = parsed.filter((p) => ALREADY_SENT_NUMBERS.has(p.num));

let queue = all.filter((p) => !log.sent[p.email]);

if (onlyArg) {
  const n = Number(onlyArg);
  queue = queue.filter((p) => p.num === n);
  if (!queue.length) {
    console.log(`Nothing to do: prospect #${n} is either not in the Batch 5 list or already sent.`);
    console.log("Available pending numbers: " + all.filter((p) => !log.sent[p.email]).map((p) => p.num).join(", "));
    process.exit(0);
  }
}
if (limitArg) queue = queue.slice(0, limitArg);

if (testMode) {
  // Sends a single copy of the first queued email back to the sender only.
  // Verifies the full SMTP path without contacting a real prospect.
  const p = queue[0];
  if (!p) {
    console.log("Nothing queued to test with.");
    process.exit(0);
  }
  console.log(`TEST MODE: will send a copy of #${p.num} to ${SENDER} only.\n`);
  const appPassword = process.env.SMTP_APP_PASSWORD;
  if (!appPassword) {
    console.error("ERROR: SMTP_APP_PASSWORD is not set.");
    process.exit(1);
  }
  try {
    await smtpSend({ to: SENDER, subject: "[TEST] " + p.subject, body: p.body, appPassword });
    console.log("TEST SEND OK - no real prospect was contacted.");
  } catch (err) {
    console.error("TEST SEND FAILED: " + err.message);
    process.exit(1);
  }
  process.exit(0);
}

console.log(`Parsed ${parsed.length} email blocks from CLIENT-OUTREACH-LEADS.md`);
console.log(`Skipped (already contacted in batches 1-4): ${skipped.length}`);
console.log(`Batch 5 prospects eligible: ${all.length}`);
console.log(`Already sent in this run: ${Object.keys(log.sent).length}`);
console.log(`Queued now:   ${queue.length}`);
console.log(`Mode:         ${SEND ? "SEND" : "DRY-RUN (nothing will be sent)"}`);
console.log("");

if (!queue.length) {
  console.log("All Batch 5 prospects are already sent.");
  process.exit(0);
}

for (const p of queue) {
  console.log(`#${p.num} ${p.name} -> ${p.email}`);
  console.log(`   Subject: ${p.subject}`);
}

if (DRY_RUN || !SEND) {
  console.log("\n--- DRY RUN: no emails sent. ---");
  console.log("Sample message body for the first item:\n");
  console.log(queue[0].body);
  process.exit(0);
}

const appPassword = process.env.SMTP_APP_PASSWORD;
if (!appPassword) {
  console.error("\nERROR: SMTP_APP_PASSWORD is not set.");
  console.error("Create a Google app password for " + SENDER + " at:");
  console.error("  https://myaccount.google.com/apppasswords");
  console.error("(requires 2-Step Verification to be enabled on the account)");
  process.exit(1);
}

// Pace sends to stay under Gmail's rate limits and avoid spam flags
const DELAY_MS = 45000;

for (let i = 0; i < queue.length; i++) {
  const p = queue[i];
  process.stdout.write(`[${i + 1}/${queue.length}] #${p.num} ${p.name} -> ${p.email} ... `);
  try {
    const res = await smtpSend({ to: p.email, subject: p.subject, body: p.body, appPassword });
    log.sent[p.email] = {
      num: p.num,
      name: p.name,
      email: p.email,
      subject: p.subject,
      sentAt: new Date().toISOString(),
      status: "SENT",
    };
    saveLog(log);
    console.log("SENT");
  } catch (err) {
    log.sent[p.email] = {
      num: p.num,
      name: p.name,
      email: p.email,
      subject: p.subject,
      sentAt: new Date().toISOString(),
      status: "FAILED",
      error: err.message,
    };
    saveLog(log);
    console.log("FAILED - " + err.message);
    if (i === 0) {
      console.error("\nFirst send failed, stopping to avoid a bad-credentials loop.");
      break;
    }
  }
  if (i < queue.length - 1) {
    await new Promise((r) => setTimeout(r, DELAY_MS));
  }
}

console.log("\nDone. Log written to " + LEDGER_FILE);
