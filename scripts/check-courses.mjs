// Checks the two course tracks: pages vs files, pictures, code, links, phone readability.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const tracks = [
  { dir: "system-design", base: "/system-design" },
  { dir: "dsa-course", base: "/dsa-course" },
  { dir: "cs-core", base: "/cs-core" },
];
let errors = 0;
let warns = 0;
const err = (m) => { errors++; console.log("ERROR", m); };
const warn = (m) => { warns++; if (process.env.VERBOSE) console.log("warn ", m); };

// scene names
const sceneNames = new Set();
for (const f of fs.readdirSync(path.join(root, "src/components/system-design"))) {
  if (!f.startsWith("scenes")) continue;
  const t = fs.readFileSync(path.join(root, "src/components/system-design", f), "utf8");
  for (const m of t.matchAll(/^ {2}"([a-z0-9-]+)": \{/gm)) sceneNames.add(m[1]);
}
// deep dive slugs
const dd = new Set();
const ddDir = path.join(root, "src/lib/deep-dive");
for (const f of fs.readdirSync(ddDir)) {
  const t = fs.readFileSync(path.join(ddDir, f), "utf8");
  for (const m of t.matchAll(/slug:\s*"([a-z0-9-]+)"/g)) dd.add(m[1]);
}
// visual lab titles
const lab = new Set();
const vz = path.join(root, "src/lib/visualizer");
for (const f of fs.readdirSync(vz).filter((x) => x.startsWith("problems-"))) {
  const t = fs.readFileSync(path.join(vz, f), "utf8");
  for (const m of t.matchAll(/title:\s*"([^"]+)"/g)) lab.add(m[1].toLowerCase());
}

const allSlugs = {};
for (const tr of tracks) {
  const pagesPath = path.join(root, "content", tr.dir, "pages.json");
  const pages = JSON.parse(fs.readFileSync(pagesPath, "utf8"));
  allSlugs[tr.base] = new Set(pages.map((p) => p.slug));
}

let words = 0;
for (const tr of tracks) {
  const pages = JSON.parse(fs.readFileSync(path.join(root, "content", tr.dir, "pages.json"), "utf8"));
  const files = fs.readdirSync(path.join(root, "content", tr.dir)).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, ""));
  for (const p of pages) if (!files.includes(p.slug)) err(`${tr.dir}: page ${p.slug} has no .md file`);
  for (const f of files) if (!pages.find((p) => p.slug === f)) err(`${tr.dir}: ${f}.md is not in pages.json`);

  for (const f of files) {
    const md = fs.readFileSync(path.join(root, "content", tr.dir, f + ".md"), "utf8");
    const where = `${tr.dir}/${f}`;
    const w = md.split(/\s+/).length;
    words += w;
    // pictures
    for (const m of md.matchAll(/data-name="([^"]+)"/g)) if (!sceneNames.has(m[1])) err(`${where}: scene "${m[1]}" does not exist`);
    // details balance
    const open = (md.match(/<details>/g) || []).length;
    const close = (md.match(/<\/details>/g) || []).length;
    if (open !== close) err(`${where}: <details> ${open} open vs ${close} close`);
    const co = (md.match(/<callout/g) || []).length;
    const cc = (md.match(/<\/callout>/g) || []).length;
    if (co !== cc) err(`${where}: <callout> ${co} vs ${cc}`);
    // fences balanced
    const fences = (md.match(/^```/gm) || []).length;
    if (fences % 2) err(`${where}: unbalanced code fences`);
    // code parses
    for (const m of md.matchAll(/^```(js|javascript)\n([\s\S]*?)^```/gm)) {
      try { new Function(m[2].replace(/^\s*(export|import)\b.*$/gm, "")); } catch (e) { err(`${where}: JS block does not parse: ${e.message}\n---\n${m[2].slice(0, 160)}`); }
    }
    // links
    for (const m of md.matchAll(/\]\((\/[^)\s]+)\)/g)) {
      const href = m[1].split("#")[0].split("?")[0];
      const dm = href.match(/^\/deep-dive\/([a-z0-9-]+)$/);
      if (dm && !dd.has(dm[1])) err(`${where}: deep dive ${dm[1]} does not exist`);
      for (const t2 of tracks) {
        const sm = href.match(new RegExp(`^${t2.base}/([a-z0-9-]+)$`));
        if (sm && !allSlugs[t2.base].has(sm[1]) && !process.env.ALLOW_FUTURE) err(`${where}: link to missing lesson ${href}`);
      }
    }
    // reading checks (outside code, tables, html)
    let inCode = false;
    for (const line of md.split("\n")) {
      if (line.startsWith("```")) { inCode = !inCode; continue; }
      if (inCode) continue;
      if (line.startsWith("|")) {
        const cols = line.split("|").length - 2;
        if (cols > 4 && !/^\|[\s-:|]+$/.test(line)) warn(`${where}: table with ${cols} columns`);
        continue;
      }
      if (/^\s*(<|#|[-*]|\d+\.)/.test(line) || !line.trim()) continue;
      const sentences = line.split(/(?<=[.!?])\s+/);
      if (sentences.length > 4) warn(`${where}: paragraph with ${sentences.length} sentences`);
      for (const s of sentences) if (s.split(/\s+/).length > 32) warn(`${where}: long sentence (${s.split(/\s+/).length} words): ${s.slice(0, 60)}`);
    }
    if (/[\u{1F300}-\u{1FAFF}\u2705\u274C]/u.test(md)) err(`${where}: contains emoji`);
    if (/```(python|py|java)\n/.test(md) && tr.dir === "system-design") warn(`${where}: non-JS code`);
  }
}
console.log(`words: ${words}  errors: ${errors}  warnings: ${warns} (VERBOSE=1 to list)`);
process.exit(errors ? 1 : 0);
