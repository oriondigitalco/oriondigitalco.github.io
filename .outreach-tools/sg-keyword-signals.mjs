// Pulls Google autocomplete suggestions for Singapore keywords (real demand signal, not volumes).
const QS = [
  "digital marketing agency singapore",
  "affordable seo services singapore",
  "social media management singapore",
  "website design services singapore",
  "google ads management singapore",
  "meta ads agency singapore",
  "digital marketing for singapore smes",
  "affordable website development singapore",
  "lead generation services singapore",
  "digital marketing packages singapore"
];

for (const q of QS) {
  const url =
    "https://suggestqueries.google.com/complete/search?client=firefox&gl=sg&hl=en&q=" +
    encodeURIComponent(q);
  try {
    const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } });
    const text = await res.text();
    const data = JSON.parse(text);
    const items = Array.isArray(data[1]) ? data[1] : [];
    console.log(`\n# ${q} (suggestions: ${items.length})`);
    items.slice(0, 8).forEach((s) => console.log("  - " + s));
  } catch (e) {
    console.log(`\n# ${q} -> ERROR ${e.message}`);
  }
}
