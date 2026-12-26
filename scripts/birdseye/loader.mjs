/* The one loading screen of every visual page.
   It covers the page until the visual, its fonts, the top bar and the audio question are ready, then fades out.
   Run: node scripts/birdseye/loader.mjs   (puts it into every public/visual/<slug>/index.html, safe to run again) */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/* fonts come from this site, not from Google */
const FONT = `<link rel="preload" href="/class/visual/fonts/baloo-2.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/class/visual/fonts/fonts.css" id="bb-font" data-done="1">`;

export const HEAD = `<!--load--><script>try{if(window.BilluApp&&BilluApp.js)(0,eval)(BilluApp.js())}catch(e){}document.documentElement.classList.add('js')</script>
<script src="/class/visual/billu-night.js"></script><link rel="stylesheet" href="/class/visual/billu-night.css">
<style>#bb-load{display:none}
html.js #bb-load{position:fixed;inset:0;z-index:2147483600;display:grid;visibility:visible;place-content:center;justify-items:center;gap:20px;background:#FFF6E5;transition:opacity .28s ease}
html.js #bb-load.bye{opacity:0;pointer-events:none}
#bb-load img{display:block;width:112px;height:112px;object-fit:contain;animation:bbBob 1.1s cubic-bezier(.45,0,.55,1) infinite alternate}
#bb-load i{display:block;width:148px;height:12px;border:3px solid #1B2A22;border-radius:99px;background:#FFFBF2;overflow:hidden}
#bb-load i::after{content:"";display:block;width:45%;height:100%;border-radius:99px;background:#E8A33D;animation:bbRun 1.15s cubic-bezier(.5,0,.5,1) infinite alternate}
#bb-load b{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#bb-load button{position:absolute;left:50%;bottom:max(32px,env(safe-area-inset-bottom));transform:translateX(-50%);min-height:44px;padding:0 20px;border:2px solid #1B2A22;border-radius:99px;background:none;color:#1B2A22;font:600 15px system-ui,sans-serif;white-space:nowrap}
#bb-load button[hidden]{display:none}
@keyframes bbBob{to{transform:translateY(-12px)}}
@keyframes bbRun{to{transform:translateX(124%)}}
@media(prefers-reduced-motion:reduce){#bb-load img,#bb-load i::after{animation-duration:3s}#bb-load img{animation:none}}</style><!--/load-->`;

export const BODY = `<!--loader--><div id="bb-load" role="status"><img src="/class/billu-load.webp" alt="" width="112" height="112" fetchpriority="high"><i></i><b>Loading</b><button type="button" hidden>Read as text</button></div>
<script>(function(){
var R=document.documentElement,L=document.getElementById('bb-load'),B=L.querySelector('button'),gone=0,fontsOk=0,fitted=0,barAt=0;
function out(){if(gone)return;gone=1;clearInterval(t);L.classList.add('bye');setTimeout(function(){L.remove()},320)}
B.onclick=function(){window.__beText=1;R.classList.add('fail');out()};
setTimeout(function(){if(!gone)B.hidden=false},12000);
/* wait for the fonts, but never longer than 4 seconds after the visual itself is there */
(function f(){var l=document.getElementById('bb-font');if(l&&!l.dataset.done)return setTimeout(f,60);
var F=document.fonts;if(!F||!F.load){fontsOk=1;return}
Promise.all(["700 20px 'Baloo 2'","400 16px Inter","700 16px Inter"].map(function(x){return F.load(x)})).then(function(){fontsOk=1},function(){fontsOk=1})})();
/* everything is downloaded and the visual still did not start: show the text lesson */
addEventListener('load',function(){setTimeout(function(){if(!R.classList.contains('ok'))R.classList.add('fail')},300)});
function show(){var V=window.BilluVisual;
/* the first scene already ran behind this screen, so start it again from its beginning */
if(V&&V.goTo&&!document.getElementById('bb-gate')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var s=V.scenes,n=0,T=V.time(),i;for(i=0;i<s.length;i++)if(T>=s[i].start-.05)n=i;V.goTo(n);V.play(s[n].end)}
out()}
var t=setInterval(function(){
if(R.classList.contains('fail'))return out();
if(!R.classList.contains('ok')||!window.BilluVisual||!document.getElementById('billu-bar'))return;
var now=Date.now();barAt=barAt||now;
if(!fontsOk&&now-barAt<4000)return;
if(!fitted){fitted=now;dispatchEvent(new Event('resize'));if(window.BilluVisual.refit)window.BilluVisual.refit();return}
if(now-fitted<260)return;
if(!window.__bbSettled&&now-barAt<5000)return;
show()},60);
})()</script><!--/loader-->`;

export function withLoader(html) {
  let h = html.replace(/<!--load-->[\s\S]*?<!--\/load-->\n?/g, "").replace(/<!--loader-->[\s\S]*?<!--\/loader-->\n?/g, "");
  h = h.replace(/<script>document\.documentElement\.classList\.add\('js'\);setTimeout[\s\S]*?<\/script>\n?/, "");
  h = h.replace(/<link rel="preconnect" href="https:\/\/fonts\.[^>]+>\n?/g, "");
  h = h.replace(/<link (?:href="https:\/\/fonts\.googleapis\.com\/css2[^"]+" rel="stylesheet"|rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2[^>]+)>(?:<noscript><link rel="stylesheet" href="https:\/\/fonts[^>]+><\/noscript>)?/, () => FONT);
  h = h.replace("</title>", () => `</title>\n${HEAD}`).replace("<body>", () => `<body>\n${BODY}`);
  h = h.replace("try { ROOT.classList.add('ok'); init(); }", "if (window.__beText) return;\ntry { ROOT.classList.add('ok'); init(); }").replace(/(if \(window\.__beText\) return;\n)+/g, "if (window.__beText) return;\n");
  // Night mode: the page's palette takes the night colours over (billu-night.js)
  const night = "if (window.BILLU_NIGHT) Object.assign(C, window.BILLU_NIGHT);";
  if (!h.includes(night)) h = h.replace(/const C ?= ?\{ ?paper:[^}]*\};/, (c) => `${c}\n${night}`);
  // A reloaded page is scrolled back by the browser before the first layout is known. Drawing then failed and left people on the text version.
  if (!h.includes("__beLaid")) h = h.replace("if (playing || ignoreScroll) return;", "if (playing || ignoreScroll || !window.__beLaid) return;").replace("updBtn(); measure();", "updBtn(); measure(); window.__beLaid = true;");
  if (!h.includes("<!--load-->") || !h.includes("<!--loader-->")) throw new Error("loader not added");
  return h;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public/visual");
  for (const d of fs.readdirSync(dir)) {
    const f = path.join(dir, d, "index.html");
    if (!fs.existsSync(f) || fs.readFileSync(f, "utf8").includes('content="noindex"')) continue;
    fs.writeFileSync(f, withLoader(fs.readFileSync(f, "utf8")));
    console.log("loading screen:", d);
  }
}
