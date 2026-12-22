/**
 * Appends the "Follow-up Log" section to CLIENT-OUTREACH-LEADS.md from the
 * `followUps` block of seo-reports/outreach-send-log.json. Idempotent.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LEADS = path.resolve(HERE, "../seo-reports/CLIENT-OUTREACH-LEADS.md");
const LEDGER = path.resolve(HERE, "../seo-reports/outreach-send-log.json");
const MARKER = "\n---\n\n## Follow-up Log";

const log = JSON.parse(fs.readFileSync(LEDGER, "utf8"));
const rows = Object.values(log.followUps || {}).sort((a, b) => a.num - b.num);
const sent = rows.filter((r) => r.status === "SENT");
const failed = rows.filter((r) => r.status === "FAILED");
const skipped = rows.filter((r) => r.status === "SKIPPED_REPLIED");
const bounced = rows.filter((r) => r.status === "BOUNCED");

let md = fs.readFileSync(LEADS, "utf8");
const idx = md.indexOf(MARKER);
if (idx !== -1) md = md.slice(0, idx).replace(/\s+$/, "") + "\n";

const date = new Date().toISOString().slice(0, 10);
const out = [];
out.push("");
out.push("---");
out.push("");
out.push(`## Follow-up Log (\`${date}\`, Sender: \`connectwithoriondigital@gmail.com\`)`);
out.push("");
out.push(`First follow-up to every lead emailed once in batches 1-6. Sent as a reply in each lead's original Gmail thread (same subject with \`Re:\`), paced 30 seconds apart. Excluded: bounced addresses, Workingment (never contact), and Batch 7 (Singapore, emailed on \`${date}\` - follow up later). Script: \`.outreach-tools/send-followups.mjs\`.`);
out.push("");
out.push("| # | Business | Email | Status | Message ID |");
out.push("| :--- | :--- | :--- | :--- | :--- |");
for (const r of rows) {
  const status = r.status === "SENT" ? "Sent" : r.status === "SKIPPED_REPLIED" ? "Skipped - replied" : r.status;
  out.push(`| ${r.num} | ${r.name} | \`${r.email}\` | ${status} | \`${r.messageId || "—"}\` |`);
}
out.push("");
out.push(`Totals: ${sent.length} sent, ${failed.length} failed, ${bounced.length} bounced, ${skipped.length} skipped (lead already replied).`);
out.push("");

fs.writeFileSync(LEADS, md + out.join("\n"), "utf8");
console.log(`Follow-up log written: ${sent.length} SENT, ${failed.length} FAILED, ${bounced.length} BOUNCED, ${skipped.length} SKIPPED, total rows ${rows.length}.`);
