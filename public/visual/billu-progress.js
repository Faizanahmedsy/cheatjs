/* Saves Bird's Eye progress into the same store as the rest of Billu Class (cheatjs-study-v1).
   A chapter counts as done once its last scene (the recap) has been reached. */
(function () {
  var me = document.currentScript, d = me.dataset, KEY = "cheatjs-study-v1";
  var series = d.key || "backend";
  var names = { aiml: "AI and ML Bird's Eye", backend: "Backend Bird's Eye", dsa: "DSA Bird's Eye", aws: "AWS Bird's Eye", cs: "CS Core Bird's Eye", ai: "How AI learns" };
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* storage blocked */ } }
  var done = {}, lastChap = -1;
  function tick() {
    var BV = window.BilluVisual;
    if (!BV || !BV.chapters || !BV.time) return;
    var t = BV.time(), cur = null, i;
    for (i = 0; i < BV.chapters.length; i++) { var c = BV.chapters[i]; if (t >= c.start - 0.001 && t < c.end + 0.001) { cur = c; break; } }
    if (!cur) return;
    var s = null;
    if (cur.chapter !== lastChap) {
      lastChap = cur.chapter; s = read(); s.bird = { href: location.pathname + "#chapter-" + cur.chapter, title: (names[series] || "Bird's Eye") + ", chapter " + cur.chapter, t: Date.now() };
    }
    var k = "be:" + series + ":" + cur.chapter;
    var last = null;
    for (i = 0; i < BV.scenes.length; i++) { var sc = BV.scenes[i]; if (sc.chapter === cur.chapter) last = sc; }
    var atLast = last && t >= last.start - 0.001;
    if (atLast && !done[k]) {
      done[k] = 1; s = s || read(); s.done = s.done || {}; if (!s.done[k]) s.done[k] = Date.now();
    }
    if (s) write(s);
  }
  var started = false;
  function start() { if (started) return; started = true; setInterval(tick, 1500); }
  var BV = window.BilluVisual;
  if (BV && BV.ready && BV.ready.then) BV.ready.then(start); else window.addEventListener("load", start);
})();
