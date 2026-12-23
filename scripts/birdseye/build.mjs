/* Builds public/visual/<slug>/index.html for the kit-based Bird's Eye series.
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

for (const s of SERIES) {
  const dir = path.join(here, s.key);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort();
  const chapters = [];
  const code = files.map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
  const window = { BE: { collect: (c) => chapters.push(c) } };
  vm.runInNewContext(kit + "\n" + code, { window, BE: window.BE, console });
  chapters.sort((a, b) => a.n - b.n);
  const total = chapters.length;
  const ok = (v, m) => { if (!v) throw new Error(m); };
  chapters.forEach((c, i) => {
    ok(c.n === i + 1, `${s.key}: chapter numbers must run 1..n`);
    c.scenes.forEach((x) => ["name", "h2", "simple", "tech", "say", "draw", "anim"].forEach((k) => ok(x[k], `${s.key} ch ${c.n} "${x.name}": ${k} missing`)));
    ok(c.qa.length >= 3, `${s.key} ch ${c.n}: needs 3 or more quick questions`);
  });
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
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="/class/favicon.ico">
<link rel="canonical" href="https://ustadbillu.in/class/visual/${s.slug}/index.html">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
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
    <div id="billuWrap" aria-hidden="true"><svg viewBox="0 0 200 200"><g id="billu"><image href="/class/billu-cut.png" x="0" y="0" width="200" height="200"/><g id="bEyes"></g><g id="bEarL"></g><g id="bEarR"></g></g></svg></div>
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
