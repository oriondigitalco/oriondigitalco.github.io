import fs from "node:fs";
const LEDGER = "C:/Users/Lenovo/Downloads/New Project/orion-digital/seo-reports/outreach-send-log.json";
const log = JSON.parse(fs.readFileSync(LEDGER, "utf8"));
log.sent["info@fds-me.com"] = {
  num: 93,
  name: "FDS Middle East (recovery via info@)",
  email: "info@fds-me.com",
  subject: "Fit-out leads for FDS across Dubai communities",
  sentAt: new Date().toISOString(),
  status: "SENT",
  messageId: "1a289bbebc57ccf2",
  note: "Recovery for bounced hello@fds-me.com (#91). Alternative address found on Facebook/Ampliz (info@, sales@)."
};
if (log.sent["hello@fds-me.com"]) {
  log.sent["hello@fds-me.com"].status = "BOUNCED";
  log.sent["hello@fds-me.com"].error = "mailbox/server misconfigured (remote server misconfigured) — switched to info@fds-me.com";
}
fs.writeFileSync(LEDGER, JSON.stringify(log, null, 2) + "\n", "utf8");
console.log("Log updated. Total entries:", Object.keys(log.sent).length);
console.log("info@fds-me.com:", log.sent["info@fds-me.com"].status, log.sent["info@fds-me.com"].messageId);
console.log("hello@fds-me.com:", log.sent["hello@fds-me.com"].status);
