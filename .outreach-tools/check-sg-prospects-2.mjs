// Second batch: additional Singapore directory / publication / community prospects.
const URLS = [
  "https://expatliving.sg/",
  "https://www.thefinder.com.sg/",
  "https://www.ias.org.sg/",
  "https://www.4as.org.sg/",
  "https://www.mis.org.sg/",
  "https://block71.co/",
  "https://www.technode.global/",
  "https://www.dealstreetasia.com/",
  "https://kr-asia.com/",
  "https://www.businesslist.sg/",
  "https://www.sgdirectory.com/",
  "https://www.startupblink.com/",
  "https://www.singaporeglobalnetwork.gov.sg/",
  "https://www.designsingapore.org/",
  "https://www.smecentre.sg/",
  "https://www.hardwarezone.com.sg/",
  "https://www.ricemedia.co/",
  "https://www.theonlinecitizen.com/",
  "https://www.brandinginasia.com/",
  "https://www.adobo.com.sg/"
];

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
  console.log(status.padEnd(9), url, final && final !== url ? "-> " + final : "");
}
