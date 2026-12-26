/* Builds public/visual/<slug>/index.html for the kit-based Visuals series.
   Run: node scripts/birdseye/build.mjs
   Text cards are written into the HTML, so search engines, screen readers and read-aloud get real text. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { withLoader } from "./loader.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const kit = fs.readFileSync(path.join(root, "public/visual/engine/be-kit.js"), "utf8");
const SERIES = JSON.parse(fs.readFileSync(path.join(here, "series.json"), "utf8"));

const esc = (s) => String(s).replace(/&(?!\w+;)/g, "&amp;").replace(/</g, "&lt;");
/** **bold** and `code`. */
const rich = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");

function cards(c, total, next) {
  const out = [];
  out.push(`<section class="chap" data-ch="${c.n}">
<div class="plain"><h1 class="chh">Chapter ${c.n} of ${total}: ${esc(c.title)}</h1></div>
<article class="card ttlc" data-lay="R" data-name="Start"><div class="ck">Chapter ${c.n} of ${total}</div><h2>${esc(c.title)}</h2><p class="lead">${rich(c.intro)}</p><ul class="tl">${c.points.map((x) => `<li>${rich(x)}</li>`).join("")}</ul><p class="ex">${rich(c.example)}</p></article>`);
  c.scenes.forEach((s, i) => {
    out.push(`<article class="card" data-lay="${i % 2 ? "R" : "L"}" data-name="${esc(s.name)}"><div class="ck">Scene ${i + 2} · ${esc(s.name)}</div><h2>${esc(s.h2)}</h2><div class="parts"><section class="pt s"><h3>Simple</h3><p>${rich(s.simple)}</p></section><section class="pt t"><h3>Technical</h3><p>${rich(s.tech)}</p></section><section class="pt i"><h3>Say it in the interview</h3><p>“${rich(s.say)}”</p></section></div></article>`);
  });
  out.push(`<article class="card" data-lay="P" data-name="Quick check"><div class="ck">Scene ${c.scenes.length + 2} · Quick check</div><h2>Can you answer these?</h2>${c.qa.map(([q, a]) => `<div class="qa"><button type="button" aria-expanded="false"><span>${rich(q)}</span></button><p>${rich(a)}</p></div>`).join("")}<p class="ex">${next ? `Next: chapter ${next.n}, ${esc(next.title)}.` : "That was the last chapter. Try the quiz to test yourself."}</p></article>
</section>`);
  return out.join("\n");
}

const ok = (v, m) => { if (!v) throw new Error(m); };
/** The "Detailed info" link of a chapter must lead to a page that exists. */
const lessonExists = (base, slug) => {
  const dir = { "/class/cs-core/": "content/cs-core", "/class/dsa-course/": "content/dsa-course", "/class/system-design/": "content/system-design" }[base];
  if (dir) return fs.existsSync(path.join(root, dir, `${slug}.md`)) || fs.existsSync(path.join(root, dir, `${slug}.mdx`));
  if (base === "/class/interview-questions/") return slug in JSON.parse(fs.readFileSync(path.join(root, "src/data/interview-quiz/counts.json"), "utf8"));
  if (base === "/class/ai-engineering/visual-lab?topic=") return fs.readFileSync(path.join(root, "src/components/ai-lab/scenarios/index.ts"), "utf8").includes(`id: "${slug}"`);
  if (base === "/class/aws-lab/") {
    const lessons = path.join(root, "src/components/aws-lab/lessons");
    return fs.readdirSync(lessons).some((f) => fs.readFileSync(path.join(lessons, f), "utf8").includes(`id: "${slug}"`));
  }
  return true;
};
/** The search and link-preview tags of one visual page. The address has no /index.html: that is the one the site links to and the sitemap lists. */
const SITE = "https://ustadbillu.in/class";
const head = ({ title, desc, slug, name, page }) => {
  const url = `${SITE}/visual/${slug}`;
  const q = (x) => esc(x).replace(/"/g, "&quot;");
  const item = (position, label, at) => ({ "@type": "ListItem", position, name: label, item: at });
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "LearningResource", name: title, description: desc, url, inLanguage: "en-IN", isAccessibleForFree: true, learningResourceType: "Interactive lesson", isPartOf: { "@id": `${SITE}/#website` }, author: { "@id": "https://ustadbillu.in/#org" } },
    { "@type": "BreadcrumbList", itemListElement: [item(1, "Billu Class", SITE), item(2, name, `${SITE}/explainers/${page}`), item(3, title, url)] },
  ] };
  return `<!--seo--><meta name="description" content="${q(desc)}">
<link rel="icon" href="/class/favicon.ico">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Billu Class"><meta property="og:url" content="${url}">
<meta property="og:title" content="${q(title)}"><meta property="og:description" content="${q(desc)}"><meta property="og:image" content="${SITE}/opengraph-image">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script><!--/seo-->`;
};
/** Every series for the site: the two hand-made ones first read from legacy.json, then the kit ones. */
const legacy = JSON.parse(fs.readFileSync(path.join(here, "legacy.json"), "utf8"));
const bar = {}, site = [], deck = [];
const story = (c) => c.example.replace(/^Running example: /, "");
const plain = (h) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ").trim();

for (const [key, l] of Object.entries(legacy)) {
  for (const c of l.list) ok(!c.lesson || lessonExists(l.lessonBase, c.lesson), `${key} ch ${c.n}: there is no lesson "${c.lesson}"`);
  bar[key] = { series: l.series, back: `/class/explainers/${l.back}`, ...(l.lessonBase ? { lessonBase: l.lessonBase } : {}), list: l.list.map(({ n, title, page, lesson, anchor, covers, example }) => ({ n, title, page, lesson, anchor, topics: covers, example })) };
  site.push({ key, page: l.back, group: l.group, name: l.name, cat: l.cat, intro: l.intro, chapters: l.list.map((c) => ({ n: c.n, title: c.title, blurb: c.blurb, href: l.list.length > 1 && c.page !== "backend-1-request" ? `${c.page}#chapter-${c.n}` : c.page })), ...(l.bonus ? { bonus: true } : {}) });
  // The hand-made pages get the same search tags, made from their chapter list
  for (const page of new Set(l.list.map((c) => c.page))) {
    const file = path.join(root, "public/visual", page, "index.html");
    const html = fs.readFileSync(file, "utf8").replace(/<!--seo-->[\s\S]*?<!--\/seo-->\n?/, "");
    const title = plain(html.match(/<title>([\s\S]*?)<\/title>/)[1]);
    const topics = l.list.filter((c) => c.page === page).map((c) => c.title.toLowerCase()).join(", ");
    const desc = `${l.series}, explained with moving pictures: ${topics}. Simple first, then technical, then what to say in the interview. Free, no sign up.`;
    fs.writeFileSync(file, html.replace("</title>\n", () => `</title>\n${head({ title, desc, slug: page, name: l.name, page: l.back })}\n`));
  }
  // The quick questions of the hand-made pages are read from their HTML
  for (const page of new Set(l.list.map((c) => c.page))) {
    const html = fs.readFileSync(path.join(root, "public/visual", page, "index.html"), "utf8");
    const parts = html.split(/<section class="chap" data-ch="(\d+)"[^>]*>/);
    const chapters = parts.length > 1 ? parts.slice(1).reduce((a, x, i, all) => (i % 2 ? a : [...a, [Number(x), all[i + 1]]]), []) : [[l.list.find((c) => c.page === page).n, html]];
    for (const [n, body] of chapters) for (const m of body.matchAll(/<div class="qa"><button type="button"[^>]*>([\s\S]*?)<\/button>\s*<p[^>]*>([\s\S]*?)<\/p>/g)) deck.push({ s: key, n, q: plain(m[1]), a: plain(m[2]) });
  }
}

for (const s of SERIES) {
  const dir = path.join(here, s.key);
  if (!fs.existsSync(dir)) continue;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort();
  const chapters = [];
  const code = files.map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
  const window = { BE: { collect: (c) => chapters.push(c) } };
  vm.runInNewContext(kit + "\n" + code, { window, BE: window.BE, console });
  chapters.sort((a, b) => a.n - b.n);
  const total = chapters.length;
  chapters.forEach((c, i) => {
    ok(c.n === i + 1 || process.env.DRAFT, `${s.key}: chapter numbers must run 1..n`);
    ["title", "lines", "topics", "example", "blurb", "covers", "intro", "points"].forEach((k) => ok(c[k], `${s.key} ch ${c.n}: ${k} missing`));
    c.scenes.forEach((x) => ["name", "h2", "simple", "tech", "say", "draw", "anim"].forEach((k) => ok(x[k], `${s.key} ch ${c.n} "${x.name}": ${k} missing`)));
    ok(c.qa.length >= 3, `${s.key} ch ${c.n}: needs 3 or more quick questions`);
    ok(!c.lesson || !s.lessonBase || lessonExists(s.lessonBase, c.lesson), `${s.key} ch ${c.n}: there is no lesson "${c.lesson}"`);
    c.qa.forEach(([q, a]) => deck.push({ s: s.key, n: c.n, q: plain(q).replace(/`/g, ""), a: plain(a).replace(/[`*]/g, "") }));
  });
  bar[s.key] = { series: s.series, back: `/class/explainers/${s.page}`, ...(s.lessonBase ? { lessonBase: s.lessonBase } : {}), list: chapters.map((c) => ({ n: c.n, title: c.title, page: s.slug, lesson: c.lesson, topics: c.covers, example: story(c) })) };
  site.push({ key: s.key, page: s.page, group: s.group, name: s.name, cat: s.cat, intro: s.intro, chapters: chapters.map((c) => ({ n: c.n, title: c.title, blurb: c.blurb, href: `${s.slug}#chapter-${c.n}` })) });
  const outDir = path.join(root, "public/visual", s.slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "chapters.js"), code);
  const desc = `${s.series}. ${s.about} Free, no sign up.`;
  const V = Math.max(...["public/visual/engine/be-kit.js", "public/visual/engine/be-engine.js", "public/visual/engine/be.css"].map((f) => fs.readFileSync(path.join(root, f)).length)) + code.length;
  fs.writeFileSync(path.join(outDir, "index.html"), withLoader(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(s.series)}, ${total} visual chapters</title>
${head({ title: `${s.series}, ${total} visual chapters`, desc, slug: s.slug, name: s.name, page: s.page })}
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700&family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<script>document.documentElement.classList.add('js');setTimeout(function(){var h=document.documentElement;if(!h.classList.contains('ok'))h.classList.add('fail')},6000);</script>
<link rel="stylesheet" href="/class/visual/engine/be.css?v=${V}">
</head>
<body>
<div id="scroller" aria-hidden="true"></div>
<div id="stage">
  <header id="top">
    <div class="ttl"><span class="full">${esc(s.series)}</span><span class="short">${esc(s.short)}</span></div>
    <div class="meta"><span id="chap"></span><span id="cnt">01</span><button id="menuBtn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3.5h12M2 8h12M2 12.5h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span class="ml">Chapters</span></button></div>
    <div id="prog"><i></i></div>
  </header>
  <nav id="menu" aria-label="Chapters"></nav>
  <main id="main">
    <div id="vis" aria-hidden="true"><svg id="sv" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet"><defs id="defs"></defs><g id="cam"><g id="world"></g></g></svg></div>
    <div id="billuWrap" aria-hidden="true"><svg viewBox="0 0 200 200"><g id="billu"><image href="/class/billu-cut.webp" x="0" y="0" width="200" height="200"/><g id="bEyes"></g><g id="bEarL"></g><g id="bEarR"></g></g></svg></div>
    <div id="deck">
<div class="plain"><h1>${esc(s.series)}</h1><p>${esc(s.about)}</p></div>
${chapters.map((c, i) => cards(c, total, chapters[i + 1])).join("\n")}
    </div>
  </main>
  <footer id="bot">
    <div id="ticks" role="group" aria-label="Scenes in this chapter"></div>
    <div id="ctl"><button id="play" type="button" aria-label="Play"></button><button id="spd" type="button" aria-label="Playback speed">1x</button></div>
  </footer>
</div>
${["gsap", "ScrollTrigger", "MorphSVGPlugin", "DrawSVGPlugin", "MotionPathPlugin"].map((x) => `<script src="/class/visual/vendor/gsap/${x}.min.js"></script>`).join("\n")}
<script>window.BE = { series: ${JSON.stringify(s.series)}, total: ${total} };</script>
<script src="/class/visual/engine/be-kit.js?v=${V}"></script>
<script src="/class/visual/${s.slug}/chapters.js?v=${V}"></script>
<script src="/class/visual/engine/be-engine.js?v=${V}"></script>
<script src="/class/visual/billu-chapters.js"></script>
<script src="/class/visual/billu-bar.js" data-series="${esc(s.series)}" data-key="${s.key}" data-n="1-${total}" data-total="${total}"></script>
</body>
</html>
`));
  console.log(`${s.slug}: ${total} chapters, ${chapters.reduce((n, c) => n + c.scenes.length + 2, 0)} scenes`);
}

/* what the site and the top bar of the visual pages read */
fs.writeFileSync(path.join(root, "public/visual/billu-chapters.js"), `/* Made by scripts/birdseye/build.mjs: the chapters of every series, for the top bar, the chapter menu and saved progress. */\nwindow.BILLU_CHAPTERS = ${JSON.stringify(bar)};\n`);
fs.writeFileSync(path.join(root, "src/data/visuals.json"), JSON.stringify(site, null, 1) + "\n");
fs.writeFileSync(path.join(root, "src/data/visual-cards.json"), JSON.stringify(deck) + "\n");
console.log(`${site.length} series, ${site.reduce((n, x) => n + x.chapters.length, 0)} chapters, ${deck.length} revision cards`);
