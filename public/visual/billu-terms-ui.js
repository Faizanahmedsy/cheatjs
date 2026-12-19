/* Tap any technical word in a text card to see its plain meaning and where it is first explained. */
(function () {
  var T = window.BILLU_TERMS || [];
  if (!T.length) return;
  var rx = T.map(function (t) { try { return new RegExp(t.re, "i"); } catch (e) { return null; } });
  // longer patterns first so "load balancer" wins over "load"
  var order = T.map(function (_, i) { return i; }).sort(function (a, b) { return T[b].re.length - T[a].re.length; });

  var css = document.createElement("style");
  css.textContent =
    ".tm{border-bottom:2px dotted #B8432A;cursor:help;text-decoration:none}" +
    ".tm:hover{background:rgba(255,201,143,.55)}" +
    "#tm-pop{position:fixed;z-index:2147482000;max-width:min(320px,calc(100vw - 24px));background:#FFFBF2;color:#1B2A22;border:3px solid #1B2A22;border-radius:14px;box-shadow:0 5px 0 #C9B48D;padding:10px 12px;font:600 14px/1.4 Inter,system-ui,sans-serif;display:none}" +
    "#tm-pop b{display:block;font:700 16px 'Baloo 2',Inter,sans-serif;color:#B8432A;margin-bottom:2px}" +
    "#tm-pop small{display:block;margin-top:6px;color:#4a5a50;font-weight:600}";
  document.head.appendChild(css);
  var pop = document.createElement("div"); pop.id = "tm-pop"; document.body.appendChild(pop);

  function wrapCard(card) {
    var used = {};
    var nodes = [];
    var walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (p.closest("pre,code,script,style,h2,h3,.ck,.tm,button")) return NodeFilter.FILTER_REJECT;
        if (!p.closest(".pt")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var guard = 0;
      while (node && guard++ < 6) {
        var best = null;
        for (var oi = 0; oi < order.length; oi++) {
          var i = order[oi];
          if (used[i] || !rx[i]) continue;
          var m = rx[i].exec(node.nodeValue);
          if (m && m[0].length && (!best || m.index < best.m.index)) best = { i: i, m: m };
        }
        if (!best) return;
        used[best.i] = 1;
        var m = best.m, txt = node.nodeValue;
        var span = document.createElement("span");
        span.className = "tm"; span.setAttribute("data-i", best.i); span.tabIndex = 0;
        span.textContent = m[0];
        var after = node.splitText(m.index);
        var rest = after.splitText(m[0].length);
        after.parentNode.replaceChild(span, after);
        node = rest;
      }
    });
  }
  function show(el) {
    var t = T[+el.getAttribute("data-i")];
    pop.innerHTML = "<b></b><span></span><small></small>";
    pop.querySelector("b").textContent = t.k;
    pop.querySelector("span").textContent = t.def;
    pop.querySelector("small").textContent = "First explained in chapter " + t.ch + ", scene " + t.sc + ".";
    pop.style.display = "block";
    var r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    var x = Math.min(Math.max(8, r.left), window.innerWidth - pw - 8);
    var y = r.bottom + 8; if (y + ph > window.innerHeight - 8) y = Math.max(64, r.top - ph - 8);
    pop.style.left = x + "px"; pop.style.top = y + "px";
  }
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest(".tm");
    if (el) { e.preventDefault(); show(el); } else pop.style.display = "none";
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") pop.style.display = "none";
    if (e.key === "Enter" && document.activeElement && document.activeElement.classList.contains("tm")) show(document.activeElement);
  });
  function run() {
    var cards = document.querySelectorAll("article.card");
    for (var i = 0; i < cards.length; i++) { try { wrapCard(cards[i]); } catch (e) {} }
    if (window.BilluVisual && window.BilluVisual.refit) { try { window.BilluVisual.refit(); } catch (e) {} }
  }
  if (document.readyState === "complete") setTimeout(run, 300); else window.addEventListener("load", function () { setTimeout(run, 300); });
})();
