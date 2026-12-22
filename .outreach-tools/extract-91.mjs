import fs from "node:fs";
const md = fs.readFileSync("../seo-reports/CLIENT-OUTREACH-LEADS.md", "utf8");
const re = /^###\s+(\d+)\.\s+(.+?)\s+\(`([^`]+)`\)\r?\n\*\*Subject:\*\*\s*(.+)\r?\n```text\r?\n([\s\S]*?)\r?\n```/gm;
let m;
while ((m = re.exec(md)) !== null) {
  if (Number(m[1]) === 91) {
    console.log("NAME:", m[2]);
    console.log("EMAIL:", m[3]);
    console.log("SUBJECT:", m[4]);
    console.log("BODY_START");
    console.log(m[5]);
    console.log("BODY_END");
  }
}