// Checks that Singapore backlink prospect URLs are reachable (live HTTP status).
const URLS = [
  "https://www.sgpbusiness.com/",
  "https://www.yellowpages.com.sg/",
  "https://www.streetdirectory.com/",
  "https://www.singaporeexpats.com/",
  "https://www.techinasia.com/",
  "https://e27.co/",
  "https://vulcanpost.com/",
  "https://www.marketing-interactive.com/",
  "https://www.campaignasia.com/",
  "https://www.thedrum.com/",
  "https://sbr.com.sg/",
  "https://www.businesstimes.com.sg/",
  "https://www.asiaone.com/",
  "https://www.channelnewsasia.com/",
  "https://www.sbf.org.sg/",
  "https://www.sccci.org.sg/",
  "https://www.sgtech.org.sg/",
  "https://ace.org.sg/",
  "https://www.enterprisesg.gov.sg/",
  "https://www.startupsg.gov.sg/",
  "https://clutch.co/sg",
  "https://www.designrush.com/agency/digital-marketing/sg",
  "https://www.goodfirms.co/directory/country/singapore",
  "https://www.sortlist.com/digital-marketing/singapore",
  "https://semrush.com/agencies/",
  "https://www.crunchbase.com/",
  "https://www.behance.net/",
  "https://dribbble.com/",
  "https://medium.com/",
  "https://hashnode.com/",
  "https://www.linkedin.com/company/orion-digital/",
  "https://www.honeycombers.com/",
  "https://thebestsingapore.com/",
  "https://www.timeout.com/singapore",
  "https://www.theasianparent.com/",
  "https://www.zaobao.com.sg/",
  "https://www.todayonline.com/",
  "https://www.bakermckenzie.com/",
  "https://www.aisa.org.sg/",
  "https://www.singaporebrands.com/",
  "https://www.sgsme.sg/",
  "https://www.smeportal.sg/"
];

function strip(u) {
  return u.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

const rows = [];
for (const url of URLS) {
  let status = "ERR";
  let final = "";
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 15000);
    const res = await fetch(url, {
      redirect: "follow",
      signal: ctrl.signal,
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(t);
    status = String(res.status);
    final = res.url;
  } catch (e) {
    status = "ERR:" + (e.name || "fail");
  }
  rows.push({ url, status, final });
  console.log(status.padEnd(10), strip(url), final && final !== url ? "-> " + strip(final) : "");
}

const ok = rows.filter((r) => /^(200|301|302|403|429)$/.test(r.status));
console.log(`\nReachable/total: ${ok.length}/${rows.length}`);
