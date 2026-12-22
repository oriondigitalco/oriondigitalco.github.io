/**
 * Appends the "Batch 7 Sent Log" table to CLIENT-OUTREACH-LEADS.md from
 * seo-reports/outreach-send-log.json (prospects 94-117 only). Idempotent:
 * re-running replaces the existing Batch 7 Sent Log section.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LEADS = path.resolve(HERE, "../seo-reports/CLIENT-OUTREACH-LEADS.md");
const LEDGER = path.resolve(HERE, "../seo-reports/outreach-send-log.json");
const MARKER = "\n---\n\n## Batch 7 Sent Log";

const log = JSON.parse(fs.readFileSync(LEDGER, "utf8"));
const rows = Object.values(log.sent)
  .filter((e) => e.num >= 94 && e.num <= 118)
  .sort((a, b) => a.num - b.num);

const sent = rows.filter((r) => r.status === "SENT");
const bounced = rows.filter((r) => r.status === "BOUNCED");
const failed = rows.filter((r) => r.status === "FAILED");

let md = fs.readFileSync(LEADS, "utf8");
const idx = md.indexOf(MARKER);
if (idx !== -1) md = md.slice(0, idx).replace(/\s+$/, "") + "\n";

const date = new Date().toISOString().slice(0, 10);
const lines = [];
lines.push("");
lines.push("---");
lines.push("");
lines.push(`## Batch 7 Sent Log (\`${date}\`, Sender: \`connectwithoriondigital@gmail.com\`)`);
lines.push("");
lines.push("| # | Business | Email | Status | Message ID |");
lines.push("| :--- | :--- | :--- | :--- | :--- |");
for (const r of rows) {
  const status = r.status === "SENT" ? "Sent" : r.status;
  lines.push(`| ${r.num} | ${r.name} | \`${r.email}\` | ${status} | \`${r.messageId || "—"}\` |`);
}
lines.push("");
lines.push(`Totals: ${sent.length} sent, ${failed.length} failed, ${bounced.length} bounced. Sends were paced 45 seconds apart via the Gmail API. Script: \`.outreach-tools/send-batch7.mjs\`.`);
lines.push("");

fs.writeFileSync(LEADS, md + lines.join("\n"), "utf8");
console.log(`Batch 7 sent log written: ${sent.length} SENT, ${failed.length} FAILED, ${bounced.length} BOUNCED, total rows ${rows.length}.`);
