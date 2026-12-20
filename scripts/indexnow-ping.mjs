// Ping IndexNow (Bing / Microsoft Edge / Yandex) with every URL in the live sitemap.
const HOST = "oriondigitalco.github.io";
const KEY = "oriondigitalco";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const sitemap = await fetch(`https://${HOST}/sitemap.xml`).then((r) => r.text());
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

if (!urls.length) throw new Error("No URLs found in sitemap.xml");

const body = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: urls,
};

for (const endpoint of [
  "https://api.indexnow.org/indexnow",
  "https://www.bing.com/indexnow",
  "https://yandex.com/indexnow",
]) {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(body),
    });
    console.log(`${endpoint} -> HTTP ${res.status} (${urls.length} URLs)`);
  } catch (err) {
    console.log(`${endpoint} -> FAILED: ${err.message}`);
  }
}
