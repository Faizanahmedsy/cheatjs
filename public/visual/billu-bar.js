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
  // Read-aloud: shared engine first, then the Visuals controller (only on pages that have the scene engine).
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
    "#billu-bar .md{flex:none;display:grid;place-items:center;width:40px;height:40px;padding:0;border:0;border-radius:999px;background:transparent;cursor:pointer}#billu-bar .md:hover{background:rgba(255,246,229,.14)}#billu-bar .md:focus-visible{outline:2px solid #FFC98F}" +
    "@media(max-width:900px){#billu-bar .ttl,#billu-bar .ch{display:none}}" +
    "@media(max-width:480px){#billu-bar{gap:6px;padding:0 8px}#billu-bar .bk{padding:7px 10px}#billu-bar .bk span{display:none}#billu-bar .act{padding:6px 9px;font-size:12.5px}#billu-bar .acts{gap:5px}}";
  document.head.appendChild(st);
  var bar = document.createElement("div");
  bar.id = "billu-bar";
  var back = (data && data.back) || '/class/explainers';
  bar.innerHTML = '<a class="bk" href="' + back + '">&larr; <span>Billu Class</span></a><div class="ttl"></div><div class="ch"></div><div class="acts"><a class="act alt" id="bb-info" target="_blank" rel="noopener">Detailed info</a><a class="act" id="bb-gpt" target="_blank" rel="noopener">Learn in detail using GPT</a><button class="md" id="bb-mode" type="button"></button></div>';
  bar.querySelector(".ttl").textContent = d.series || "";
  bar.querySelector(".ch").textContent = d.total && d.total !== "1" ? "Chapters " + d.n + " of " + d.total : "Visual explainer";
  document.body.appendChild(bar);
  /* Paper or night. The drawings are painted once, so the page opens again in the other colours, at the same scene. */
  var night = document.documentElement.dataset.mode === "dark", mb = bar.querySelector("#bb-mode");
  mb.title = night ? "White mode" : "Dark mode"; mb.setAttribute("aria-label", "Switch to " + mb.title.toLowerCase());
  mb.innerHTML = night
    ? '<svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true"><g stroke="#F7C048" stroke-width="4" stroke-linecap="round"><path d="M24 4v5M24 39v5M4 24h5M39 24h5M9.9 9.9l3.5 3.5M34.600 34.600l3.500 3.500M38.100 9.900l-3.500 3.500M13.400 34.600l-3.500 3.500"/></g><circle cx="24" cy="24" r="11" fill="#F7C048"/><path d="M16.700 21.500c.7-2.300 2.200-3.900 4.500-4.700" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.600" stroke-linecap="round"/></svg>'
    : '<svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true"><path d="M38.500 30.500A17 17 0 1 1 20.200 6.200a14 14 0 0 0 18.300 24.300Z" fill="#B79BF5"/><path d="M34 7l1.700 3.600 3.800.5-2.800 2.700.7 3.900-3.400-1.900-3.400 1.900.7-3.900-2.800-2.700 3.800-.5Z" fill="#F7C048"/></svg>';
  mb.addEventListener("click", function () {
    var BV = window.BilluVisual, n = 0;
    if (BV && BV.scenes && BV.time) { var t = BV.time(); for (var i = 0; i < BV.scenes.length; i++) if (t >= BV.scenes[i].start - 0.05) n = i; }
    try { localStorage.setItem("site-mode", night ? "light" : "dark"); sessionStorage.setItem("bb-scene", location.pathname + "|" + n); } catch (e) { return; }
    location.reload();
  });
  try {
    var kept = (sessionStorage.getItem("bb-scene") || "").split("|"); sessionStorage.removeItem("bb-scene");
    if (kept[0] === location.pathname && window.BilluVisual && window.BilluVisual.ready) window.BilluVisual.ready.then(function () { setTimeout(function () { window.BilluVisual.goTo(+kept[1]); }, 0); });
  } catch (e) { /* storage blocked */ }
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
    if (!data) { info.style.display = gpt.style.display = "none"; return; }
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

  /* Prev / Next scene buttons next to Play, so phones do not have to scroll the visual. */
  if (window.BilluVisual) {
    var navTry = 0, navT = setInterval(function () {
      var BV = window.BilluVisual, ctl = document.getElementById("ctl");
      if (++navTry > 60) clearInterval(navT);
      if (!BV || !BV.ready || !BV.scenes || !ctl || document.getElementById("bb-prev")) return;
      clearInterval(navT);
      var st = document.createElement("style");
      st.textContent = "#bb-prev,#bb-next{min-width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:inherit;font:700 15px system-ui,sans-serif;cursor:pointer;padding:0 12px}#bb-prev:disabled,#bb-next:disabled{opacity:.35;cursor:default}#bb-prev:focus-visible,#bb-next:focus-visible{outline:2px solid #FFC98F;outline-offset:2px}";
      document.head.appendChild(st);
      function idx() {
        var t = BV.time(), sc = BV.scenes, k = 0;
        for (var i = 0; i < sc.length; i++) if (t >= sc[i].start - 0.05) k = i;
        return k;
      }
      function range() {
        var m = /chapter-(\d+)/.exec(location.hash), sc = BV.scenes, lo = 0, hi = sc.length - 1;
        if (m) { var a = sc.filter(function (x) { return x.chapter === +m[1]; }); if (a.length) { lo = sc.indexOf(a[0]); hi = sc.indexOf(a[a.length - 1]); } }
        return { lo: lo, hi: hi };
      }
      var prev = document.createElement("button"), next = document.createElement("button");
      prev.id = "bb-prev"; prev.type = "button"; prev.setAttribute("aria-label", "Previous scene"); prev.textContent = "\u2039 Prev";
      next.id = "bb-next"; next.type = "button"; next.setAttribute("aria-label", "Next scene"); next.textContent = "Next \u203A";
      var play = document.getElementById("play");
      ctl.insertBefore(prev, play); ctl.insertBefore(next, play.nextSibling);
      function go(d) {
        var r = range(), n = Math.max(r.lo, Math.min(r.hi, idx() + d));
        if (window.BilluListen && window.BilluListen.isOn() && window.BilluListen.jump(n)) return;
        BV.goTo(n); BV.play(BV.scenes[n].end);
      }
      prev.addEventListener("click", function () { go(-1); });
      next.addEventListener("click", function () { go(1); });
      setInterval(function () { var r = range(), i = idx(); prev.disabled = i <= r.lo; next.disabled = i >= r.hi; }, 300);
    }, 250);
  }

  /* The chapter menu lists every chapter of the series, not just the ones in this file. */
  if (window.BilluVisual && data && data.list && data.list.length > 1) {
    var mTry = 0, mT = setInterval(function () {
      var menu = document.getElementById("menu"), BV = window.BilluVisual;
      if (++mTry > 60) clearInterval(mT);
      if (!menu || !BV || !BV.chapters || !menu.querySelector("button[data-c]") || menu.getAttribute("data-all")) return;
      clearInterval(mT);
      menu.setAttribute("data-all", "1");
      function fileFor(n) { for (var i = 0; i < data.list.length; i++) if (data.list[i].n === n) return data.list[i].page; return null; }
      if (!data.list.some(function (c) { return c.page !== data.list[0].page; })) return;
      var local = {};
      BV.chapters.forEach(function (c, i) { local[c.chapter] = i; });
      var cur = (/chapter-(\d+)/.exec(location.hash) || [])[1];
      menu.innerHTML = '<div class="mh">Jump to a chapter (all ' + data.list.length + ')</div>' + data.list.map(function (c) {
        var t = c.title.replace(/</g, "&lt;");
        if (local[c.n] !== undefined) return '<button type="button" data-c="' + local[c.n] + '"><b>' + c.n + "</b><span>" + t + "</span><i>" + BV.chapters[local[c.n]].scenes + " scenes</i></button>";
        return '<button type="button" data-go="' + fileFor(c.n) + "#chapter-" + c.n + '"><b>' + c.n + "</b><span>" + t + "</span><i>open</i></button>";
      }).join("");
      menu.addEventListener("click", function (e) {
        var b = e.target.closest && e.target.closest("button[data-go]"); if (!b) return;
        e.stopPropagation(); location.href = "/class/visual/" + b.getAttribute("data-go");
      }, true);
    }, 300);
  }
})();
