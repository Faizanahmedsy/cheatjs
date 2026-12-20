/* Billu Class read-aloud engine. One voice system for every page: text notes, Visual Lab and Bird's Eye.
   Uses the browser's own speech engine (free, no server). Exposes window.BilluAudio.
   - speak(text, rate, onDone, {onWord})  speaks sentence by sentence, returns a stop function
   - Tracker(root)                        highlights the word being spoken inside root (CSS Custom Highlight API)
   - getChoice() / setChoice("on"|"off")   the learner's "with audio / without audio" choice, shared by all pages */
(function () {
  if (window.BilluAudio) return;
  var NAME_KEY = "ai-lab-voice-name", CHOICE_KEY = "billu-audio";
  var NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|fred|good news|jester|organ|superstar|trinoids|whisper|zarvox|deranged|hysterical|junior|kathy|princess|ralph|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley)\b/i;

  function can() { return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } return null; }
  function getChoice() { var v = store(CHOICE_KEY); return v === "on" || v === "off" ? v : ""; }
  function setChoice(v) { store(CHOICE_KEY, v); window.dispatchEvent(new Event("billu-audio-choice")); }

  function clean(raw) {
    return String(raw)
      .replace(/\{\{([^}|]+)\|([^}]+)\}\}/g, "$2").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1")
      .replace(/→|->/g, " to ").replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/≈/g, " about ")
      .replace(/≥/g, " at least ").replace(/≤/g, " at most ")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/[·•|]/g, ", ").replace(/\s+/g, " ").trim();
  }

  function voices() {
    var seen = {};
    return speechSynthesis.getVoices().filter(function (v) {
      if (!/^en/i.test(v.lang) || NOVELTY.test(v.name) || seen[v.name]) return false;
      seen[v.name] = 1; return true;
    });
  }
  function pickVoice() {
    var vs = voices(); if (!vs.length) return null;
    var chosen = store(NAME_KEY) || "";
    for (var i = 0; i < vs.length; i++) if (vs[i].name === chosen) return vs[i];
    function score(v) {
      return (/natural|neural|premium|enhanced/i.test(v.name) ? 40 : 0) + (/google|samantha|daniel|karen|aaron|rishi|veena|ravi|heera/i.test(v.name) ? 15 : 0) +
        (v.lang.toLowerCase() === "en-in" ? 12 : v.lang.toLowerCase() === "en-us" ? 8 : v.lang.toLowerCase() === "en-gb" ? 6 : 0) + (v.localService ? 2 : 0);
    }
    return vs.slice().sort(function (a, b) { return score(b) - score(a); })[0];
  }
  function chunks(text) {
    var out = [], parts = text.match(/[^.!?]+[.!?]*/g) || [text];
    parts.forEach(function (s) {
      var t = s.trim(); if (!t) return;
      if (t.length <= 220) out.push(t); else (t.match(/.{1,200}(\s|$)/g) || [t]).forEach(function (p) { out.push(p.trim()); });
    });
    return out;
  }

  var HOLD = [], unlocked = false;
  /* Safari (and some Opera builds) only allow speech after a tap. One silent utterance on the first tap unlocks it for every later call. */
  function unlock() {
    if (unlocked || !can()) return; unlocked = true;
    try { var u = new SpeechSynthesisUtterance("."); u.volume = 0; HOLD.push(u); speechSynthesis.speak(u); } catch (e) { /* ignore */ }
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, unlock, { capture: true, passive: true }); });

  function speak(text, rate, onDone, opts) {
    opts = opts || {};
    if (!can() || !text) { var t0 = setTimeout(onDone, 0); return function () { clearTimeout(t0); }; }
    var synth = speechSynthesis;
    if (synth.speaking || synth.pending) synth.cancel();
    try { synth.resume(); } catch (e) { /* Safari can start paused */ }
    var parts = chunks(text), stopped = false, finished = false, i = 0, voice = pickVoice(), est = null;
    var guard = setTimeout(finish, Math.max(4000, (text.length / 13) * 1000 / Math.max(0.6, rate) + 6000));
    function finish() { if (finished || stopped) return; finished = true; clearTimeout(guard); clearInterval(est); onDone(); }
    function next() {
      if (stopped || finished) return;
      if (i >= parts.length) return finish();
      var chunk = parts[i++], u = new SpeechSynthesisUtterance(chunk), got = false, estT = 0;
      u.lang = voice ? voice.lang : "en-US"; if (voice) u.voice = voice;
      u.rate = Math.min(1.6, Math.max(0.7, rate * 0.9));
      u.onboundary = function (e) {
        if (e.name && e.name !== "word") return;
        got = true; clearInterval(est);
        var len = e.charLength || ((/^\S+/.exec(chunk.slice(e.charIndex)) || [""])[0].length);
        if (opts.onWord && len) opts.onWord(chunk.substr(e.charIndex, len));
      };
      u.onstart = function () {
        // Some voices never report word positions: step through the words on a timer instead.
        estT = setTimeout(function () {
          if (got || stopped || !opts.onWord) return;
          var ws = chunk.match(/\S+/g) || [], k = 0, per = (chunk.length / (15 * u.rate) * 1000) / Math.max(1, ws.length);
          est = setInterval(function () { if (k >= ws.length || stopped) return clearInterval(est); opts.onWord(ws[k++]); }, per);
        }, 900);
      };
      u.onend = function () { clearTimeout(estT); clearInterval(est); next(); };
      u.onerror = function (e) { if (e.error === "canceled" || e.error === "interrupted") return; finish(); };
      HOLD.push(u); if (HOLD.length > 8) HOLD.shift(); // Safari and Opera drop events if the utterance is garbage collected
      synth.speak(u);
    }
    next();
    return function () { stopped = true; clearTimeout(guard); clearInterval(est); synth.cancel(); };
  }
  function stop() { if (can()) speechSynthesis.cancel(); }

  /* ---- word highlight ---- */
  var style = document.createElement("style");
  style.textContent = "::highlight(billu-word){background:#FFC98F;color:#1B2A22}.listen-now{background:rgba(255,201,143,.28);border-radius:6px;transition:background .2s}";
  (document.head || document.documentElement).appendChild(style);
  function norm(s) { return s.toLowerCase().replace(/[^a-z0-9\u00C0-\uFFFF]/g, ""); }
  function Tracker(root) {
    this.words = []; this.pos = 0;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || p.closest("script,style,svg,[hidden],[aria-hidden='true'],[data-listen-skip]")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var node;
    while ((node = walker.nextNode())) {
      var re = /\S+/g, m;
      while ((m = re.exec(node.nodeValue))) this.words.push({ node: node, s: m.index, e: m.index + m[0].length, n: norm(m[0]) });
    }
  }
  Tracker.prototype.say = function (spoken) {
    var n = norm(spoken); if (!n || !this.words.length) return;
    var lim = Math.min(this.words.length, this.pos + 16);
    for (var i = this.pos; i < lim; i++) {
      var d = this.words[i].n;
      if (d === n || (n.length >= 3 && (d.indexOf(n) === 0 || n.indexOf(d) === 0) && d.length >= 3)) { this.mark(i); this.pos = i + 1; return; }
    }
  };
  Tracker.prototype.mark = function (i) {
    if (!window.CSS || !CSS.highlights || typeof Highlight === "undefined") return;
    var w = this.words[i], r = new Range();
    try { r.setStart(w.node, w.s); r.setEnd(w.node, w.e); } catch (e) { return; }
    CSS.highlights.set("billu-word", new Highlight(r));
  };
  Tracker.prototype.clear = function () { if (window.CSS && CSS.highlights) CSS.highlights.delete("billu-word"); };

  window.BilluAudio = { unlock: unlock, can: can, speak: speak, stop: stop, clean: clean, Tracker: Tracker, getChoice: getChoice, setChoice: setChoice };
})();
