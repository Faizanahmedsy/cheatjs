/* Read-aloud for Bird's Eye pages. Asks "with audio or without", then reads each scene's card aloud,
   highlights the word being spoken, and moves to the next scene when both the voice and the animation are done.
   Needs /class/billu-audio.js (the shared engine) and the page's window.BilluVisual. */
(function () {
  var A = window.BilluAudio, BV = window.BilluVisual;
  /* tells the loading screen that the audio question is on screen, or that there is none */
  function settled() { window.__bbSettled = true; }
  if (!A || !BV || !A.can() || !BV.ready) { settled(); return; }
  var RATE_KEY = "listen-rate";
  var on = false, paused = false, cur = { g: -1, bi: 0 }, blocks = [], stopFn = null, tracker = null, poll = 0, runId = 0, animDone = false, speechDone = false, off = 0;

  var css = document.createElement("style");
  css.textContent =
    "#bb-gate{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;background:rgba(27,42,34,.55);padding:16px}" +
    "#bb-gate .bx{background:#FFF6E5;color:#1B2A22;border:3px solid #1B2A22;border-radius:22px;box-shadow:0 6px 0 #1B2A22;padding:22px 20px;max-width:380px;width:100%;text-align:center;font:600 16px Inter,system-ui,sans-serif}" +
    "#bb-gate h3{margin:0 0 6px;font:700 22px 'Baloo 2',Inter,sans-serif}" +
    "#bb-gate p{margin:0 0 14px;font-weight:400;font-size:14.5px;opacity:.85}" +
    "#bb-gate button.go{display:block;width:100%;margin:8px 0 0;padding:13px 14px;border-radius:999px;border:3px solid #1B2A22;font:700 16px 'Baloo 2',Inter,sans-serif;cursor:pointer;background:#FFC98F;color:#1B2A22}" +
    "#bb-gate button.go.alt{background:transparent}" +
    "#bb-gate label{display:flex;gap:8px;justify-content:center;align-items:center;margin-top:14px;font-weight:400;font-size:13.5px}" +
    "#bb-audio{width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:inherit;font-size:18px;cursor:pointer;display:grid;place-items:center;flex:none;padding:0}" +
    "#bb-audio[aria-pressed=true]{background:#FFC98F;color:#1B2A22;border-color:#FFC98F}#bb-audio:focus-visible{outline:2px solid #FFC98F;outline-offset:2px}";
  document.head.appendChild(css);

  function rate() { var r = Number(localStorage.getItem(RATE_KEY)); return r > 0 ? r : 1; }
  function sceneAt(t) { var s = BV.scenes; for (var i = s.length - 1; i >= 0; i--) if (t >= s[i].start - 0.001) return i; return 0; }
  function cardOf(g) {
    var sc = BV.scenes[g], sec = sc.chapter != null ? document.querySelector('section.chap[data-ch="' + sc.chapter + '"]') : null;
    if (!sec) return document.querySelectorAll("article.card")[g] || document.querySelectorAll("#caps .cp")[g] || null;
    return sec.querySelectorAll("article.card")[sc.scene - 1];
  }
  function endDot(t) { return /[.!?]$/.test(t) ? t : t + "."; }
  function blocksOf(card) {
    var out = [];
    card.querySelectorAll("h2, h3, p, li, pre").forEach(function (el) {
      if (el.closest(".ck, [aria-hidden='true'], [hidden]")) return;
      if (el.tagName === "LI" && el.querySelector("p")) return;
      if (el.tagName !== "PRE" && el.closest("pre")) return;
      var tx = el.tagName === "PRE" ? "Here is a code example. Have a look at it on screen." : A.clean(el.textContent || "");
      if (tx.length > 1) out.push({ el: el, tx: endDot(tx) });
    });
    return out;
  }
  function nearScroll(el, card) {
    for (var p = el.parentElement; p && p !== card.parentElement; p = p.parentElement) {
      if (p.scrollHeight > p.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(p).overflowY)) {
        var d = el.getBoundingClientRect().top - p.getBoundingClientRect().top;
        if (d < 8 || d > p.clientHeight - 60) p.scrollTop += d - p.clientHeight / 3;
        return;
      }
    }
  }
  function clearMarks() {
    document.querySelectorAll(".listen-now").forEach(function (n) { n.classList.remove("listen-now"); });
    if (tracker) tracker.clear();
  }
  function halt() { if (stopFn) { stopFn(); stopFn = null; } A.stop(); }

  function startScene(g) {
    halt(); clearMarks(); clearInterval(poll);
    if (g >= BV.scenes.length) { on = false; syncPill(); return; }
    var card = cardOf(g); if (!card) { on = false; syncPill(); return; }
    cur = { g: g, bi: 0 }; blocks = blocksOf(card); animDone = false; speechDone = false; var sc = BV.scenes[g], my = ++runId;
    BV.goTo(g); BV.play(sc.end);
    speakBlock(my);
    var drift = 0;
    poll = setInterval(function () {
      if (my !== runId || paused) return;
      var t = BV.time();
      if (t >= sc.end - 0.12) { animDone = true; check(my); }
      var g2 = sceneAt(Math.max(0, t - 0.03));
      if (!animDone && g2 !== g) { if (++drift >= 2) startScene(g2); } else drift = 0;
    }, 200);
  }
  function speakBlock(my) {
    if (my !== runId || paused) return;
    if (cur.bi >= blocks.length) { speechDone = true; check(my); return; }
    var b = blocks[cur.bi];
    clearMarks(); b.el.classList.add("listen-now"); nearScroll(b.el, b.el.closest("article.card") || b.el);
    tracker = new A.Tracker(b.el);
    stopFn = A.speak(b.tx, rate(), function () { cur.bi++; speakBlock(my); }, { onWord: function (w) { tracker.say(w); } });
  }
  function check(my) {
    if (my !== runId || !animDone || !speechDone) return;
    clearInterval(poll); clearMarks();
    var g = cur.g; setTimeout(function () { if (my === runId && on && !paused) startScene(g + 1); }, 600);
  }

  function begin() { on = true; paused = false; syncPill(); startScene(sceneAt(Math.max(0, BV.time() - 0.03))); }
  function end() { on = false; paused = false; runId++; clearInterval(poll); halt(); clearMarks(); syncPill(); }

  /* lets the Prev / Next buttons restart the voice on the new scene */
  window.BilluListen = {
    isOn: function () { return on; },
    jump: function (g) {
      if (!on) return false;
      if (paused) { runId++; clearInterval(poll); halt(); clearMarks(); cur = { g: g, bi: 0 }; BV.goTo(g); BV.pause(); return true; }
      startScene(g); return true;
    }
  };

  /* the page's own Play / Pause button controls the audio loop while audio is on */
  var playBtn = document.getElementById("play");
  if (playBtn) playBtn.addEventListener("click", function (e) {
    if (!on) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (!paused) { paused = true; halt(); BV.pause(); clearInterval(poll); playBtn.classList.remove("on"); }
    else { paused = false; startScene(sceneAt(BV.time() + 0.02)); }
  }, true);

  /* the small speaker button in the top bar */
  var pill;
  function syncPill() { if (pill) { pill.setAttribute("aria-pressed", on ? "true" : "false"); pill.textContent = on ? "🔊" : "🔇"; pill.title = on ? "Audio on. Tap to mute." : "Audio muted. Tap to unmute."; pill.setAttribute("aria-label", pill.title); } }
  function addPill() {
    var ctl = document.getElementById("ctl"), pl = document.getElementById("play"); if (!ctl || !pl) return;
    pill = document.createElement("button"); pill.id = "bb-audio"; pill.type = "button";
    pill.addEventListener("click", function () {
      if (on) { A.setChoice("off"); end(); BV.play(); } else { A.setChoice("on"); begin(); }
    });
    ctl.insertBefore(pill, pl.nextSibling); syncPill();
  }

  function gate(remembered) {
    var el = document.createElement("div"); el.id = "bb-gate";
    el.innerHTML = '<div class="bx" role="dialog" aria-label="Play with audio or without"><h3>How do you want to learn?</h3><p>With audio, Billu reads each scene aloud and highlights the words. It moves on by itself.</p>' +
      '<button class="go" data-a="on">▶ Play with audio</button><button class="go alt" data-a="off">Play without audio</button>' +
      (remembered ? "" : '<label><input type="checkbox" checked> Remember my choice</label>') + "</div>";
    el.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-a]"); if (!b) return;
      var a = b.getAttribute("data-a"), cb = el.querySelector("input");
      if (!cb || cb.checked) A.setChoice(a);
      el.remove();
      if (a === "on") begin(); else { BV.play(); }
    });
    document.body.appendChild(el);
  }

  BV.ready.then(function () {
    setTimeout(function () {
      addPill();
      var ch = A.getChoice();
      if (ch !== "off") { BV.pause(); gate(ch === "on"); }
      settled();
    }, 80);
  });
})();
