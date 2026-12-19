/* Slim Billu Class bar shown on top of every visual explainer: back button, series name, chapter. */
(function () {
  var me = document.currentScript, d = me.dataset;
  var css = document.createElement("style");
  css.textContent =
    "#billu-bar{position:fixed;top:0;left:0;right:0;height:56px;z-index:2147483000;display:flex;align-items:center;gap:10px;padding:0 12px;background:#1B2A22;color:#FFF6E5;font:700 15px 'Baloo 2',Inter,system-ui,sans-serif;box-shadow:0 2px 0 rgba(0,0,0,.25)}" +
    "#billu-bar a{color:inherit;text-decoration:none}" +
    "#billu-bar .bk{display:flex;align-items:center;gap:6px;padding:7px 12px;border:2px solid #FFF6E5;border-radius:999px;white-space:nowrap}" +
    "#billu-bar .bk:hover{background:#FFF6E5;color:#1B2A22}" +
    "#billu-bar .ttl{flex:1;min-width:0;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#billu-bar .ch{opacity:.85;white-space:nowrap;font-weight:600}" +
    "@media(max-width:480px){#billu-bar .ttl{display:none}#billu-bar .ch{margin-left:auto}}";
  document.head.appendChild(css);
  if (d.shift) { var sh = document.createElement("style"); sh.textContent = "html.ok #stage{top:56px!important}"; document.head.appendChild(sh); }
  var key = (d.key || "backend");
  if (key === "backend") {
    var s1 = document.createElement("script");
    s1.src = "/class/visual/billu-terms.js";
    s1.onload = function () { var s2 = document.createElement("script"); s2.src = "/class/visual/billu-terms-ui.js"; document.body.appendChild(s2); };
    document.body.appendChild(s1);
  }
  // Read-aloud: shared engine first, then the Bird's Eye controller (only on pages that have the scene engine).
  if (window.BilluVisual) {
    var ae = document.createElement("script");
    ae.src = "/class/billu-audio.js";
    ae.onload = function () { var le = document.createElement("script"); le.src = "/class/visual/billu-listen.js"; document.body.appendChild(le); };
    document.body.appendChild(ae);
  }
  var sp = document.createElement("script");
  sp.src = "/class/visual/billu-progress.js"; sp.dataset.key = key;
  document.body.appendChild(sp);
  var data = (window.BILLU_CHAPTERS || {})[key];
  var first = parseInt(String(d.n || "1"), 10) || 1;
  var multi = /-/.test(String(d.n || ""));
  var st = document.createElement("style");
  st.textContent =
    "#billu-bar .acts{display:flex;gap:8px;margin-left:auto}" +
    "#billu-bar .act{padding:7px 12px;border-radius:999px;background:#FFC98F;color:#1B2A22;border:2px solid #FFC98F;font:700 14px 'Baloo 2',Inter,system-ui,sans-serif;white-space:nowrap;cursor:pointer;display:inline-block}" +
    "#billu-bar .act.alt{background:transparent;color:#FFF6E5;border-color:#FFF6E5}" +
    "#billu-bar .act:hover{filter:brightness(1.08)}" +
    "@media(max-width:900px){#billu-bar .ttl,#billu-bar .ch{display:none}}" +
    "@media(max-width:480px){#billu-bar{gap:6px;padding:0 8px}#billu-bar .bk{padding:7px 10px}#billu-bar .bk span{display:none}#billu-bar .act{padding:6px 9px;font-size:12.5px}#billu-bar .acts{gap:5px}}";
  document.head.appendChild(st);
  var bar = document.createElement("div");
  bar.id = "billu-bar";
  var back = ({aiml:'/class/explainers/ai-ml',ai:'/class/explainers/ai-ml',backend:'/class/explainers/backend'})[key] || '/class/explainers';
  bar.innerHTML = '<a class="bk" href="' + back + '">&larr; <span>Billu Class</span></a><div class="ttl"></div><div class="ch"></div><div class="acts"><a class="act alt" id="bb-info" target="_blank" rel="noopener">Detailed info</a><a class="act" id="bb-gpt" target="_blank" rel="noopener">Learn in detail using GPT</a></div>';
  bar.querySelector(".ttl").textContent = d.series || "";
  bar.querySelector(".ch").textContent = d.total && d.total !== "1" ? "Chapters " + d.n + " of " + d.total : "Visual explainer";
  document.body.appendChild(bar);
  var info = bar.querySelector("#bb-info"), gpt = bar.querySelector("#bb-gpt");
  function curN() {
    if (!multi) return first;
    var m = /chapter-(\d+)/.exec(location.hash);
    return m ? +m[1] : first;
  }
  function promptFor(c) {
    var all = data.list.map(function (x) { return x.n + ". " + x.title; }).join("; ");
    var tot = data.list.length;
    return "I am a frontend engineer with about 3 years of experience, preparing for product-company interviews. I am learning \"" + data.series + "\" from a visual course in " + tot + " chapter" + (tot > 1 ? "s" : "") + ": " + all + ".\n\n" +
      "I am now on chapter " + c.n + ": " + c.title + ". It covers: " + c.topics + ". The running example in the chapter is " + c.example + ".\n\n" +
      "Please teach me this chapter in detail, step by step, in simple words:\n" +
      "1. Take each topic one by one. First a simple everyday analogy, then the proper technical explanation, then how it works inside.\n" +
      "2. Define every technical term used, in one line each, and tell me the words I should use in an interview.\n" +
      "3. For each topic, give the questions interviewers usually ask, a model answer I can say out loud, and the follow-up questions they ask next.\n" +
      "4. List the common mistakes and the tradeoffs I should mention.\n" +
      "5. Explain how this chapter fits into the big picture: what the earlier chapters set up, what the later ones build on this, and where this sits in a real system.\n" +
      "6. End with 5 practice questions. Ask them one at a time and wait for my answer.";
  }
  function refresh() {
    if (!data) { bar.querySelector(".acts").style.display = "none"; return; }
    var n = curN(), c = null;
    for (var i = 0; i < data.list.length; i++) if (data.list[i].n === n) c = data.list[i];
    if (!c) c = data.list[0];
    if (c.lesson && data.lessonBase) { info.style.display = ""; info.href = data.lessonBase + c.lesson + (c.anchor ? "#" + c.anchor : ""); } else info.style.display = "none";
    var p = promptFor(c);
    gpt.href = "https://chatgpt.com/?q=" + encodeURIComponent(p);
    gpt.onclick = function () { try { navigator.clipboard && navigator.clipboard.writeText(p); } catch (e) {} };
  }
  refresh();
  if (multi) { window.addEventListener("hashchange", refresh); setInterval(refresh, 400); }
})();
