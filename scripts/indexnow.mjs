// Tells Bing, Yandex, Seznam, Naver and the AI search tools built on Bing about new and changed pages (indexnow.org).
// Covers all three sites. Google does not take part: it reads the sitemaps.
// Run daily by .github/workflows/indexnow.yml. The key is public by design: each site serves it at /<key>.txt.
//   node scripts/indexnow.mjs seen.json          send what is new since seen.json
//   node scripts/indexnow.mjs seen.json --dry    only print
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const KEY = "6a6eae6c367481b9e816581b9351dbc2";
const SITES = {
  "ustadbillu.in": ["https://ustadbillu.in/sitemap.xml", "https://ustadbillu.in/class/sitemap.xml"],
  "faizansaiyed.in": ["https://faizansaiyed.in/sitemap.xml"],
};
const [file, dry] = process.argv.slice(2);
const seen = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
let failed = false;

for (const [host, maps] of Object.entries(SITES)) {
  try {
    const pages = {};
    for (const map of maps) {
      const res = await fetch(map);
      if (!res.ok) throw new Error(`${map} answered ${res.status}`);
      for (const [, u] of (await res.text()).matchAll(/<url>([\s\S]*?)<\/url>/g)) pages[u.match(/<loc>([^<]+)</)[1].trim()] = u.match(/<lastmod>([^<]+)</)?.[1] ?? "";
    }
    const urlList = Object.keys(pages).filter((u) => seen[u] !== pages[u]);
    console.log(`${host}: ${Object.keys(pages).length} pages, ${urlList.length} new or changed`);
    if (dry || !urlList.length) continue;
    const res = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify({ host, key: KEY, keyLocation: `https://${host}/${KEY}.txt`, urlList }) });
    if (![200, 202].includes(res.status)) throw new Error(`IndexNow answered ${res.status}: ${await res.text()}`);
    console.log(`${host}: sent, answer ${res.status}`);
    Object.assign(seen, pages);
  } catch (e) {
    failed = true;
    console.error(`${host}: ${e.message}`);
  }
}
writeFileSync(file, JSON.stringify(seen));
if (failed) process.exitCode = 1;
