/* Scene kit for Visuals chapters. A scene is { name, h2, simple, tech, say, draw(k), anim(a) }.
   Ids are private to each scene, times count from the start of the scene, and the scene length is worked out from its animation. */
(function () {
  var BE = window.BE = window.BE || {};
  window.__CH = window.__CH || [];

  function drawKit(h, i) {
    var C = h.C, p = 's' + i + '_', K = { C: C, i: i };
    var esc = function (s) { return String(s).replace(/&(?!\w+;|#\d+;)/g, '&amp;').replace(/</g, '&lt;'); };
    K.t = function (id, x, y, txt, cls) { return h.T(x, y, esc(txt), cls || 's26', p + id, 0); };
    K.seq = function (id, x, y, list, cls) { return list.map(function (s, n) { return K.t(id + '_' + n, x, y, s, cls); }).join(''); };
    K.box = function (id, x, y, w, hh, inner, fill, rx) { return h.box(p + id, x, y, w, hh, inner || '', fill || C.card, rx === undefined ? 18 : rx); };
    K.in = function (x, y, txt, cls) { return h.T(x, y, esc(txt), 'ns ' + (cls || 's26')); };
    K.pill = function (id, x, y, txt, fill, fs, mono) {
      fs = fs || 24; var w = h.pw(txt, fs, mono) * 1.05 + 4, hh = fs * 1.8;
      return '<g id="' + p + id + '" class="pp" opacity="0"><rect class="bx" x="' + (x - w / 2).toFixed(1) + '" y="' + (y - hh / 2).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="' + (hh / 2).toFixed(1) + '" fill="' + (fill || C.lamber) + '" stroke="' + C.ink + '" stroke-width="3.5"/>' + h.T(x, (y + fs * 0.36).toFixed(1), esc(txt), 'ns s' + fs + (mono ? ' m' : '')) + '</g>';
    };
    K.arrow = function (id, x1, y1, x2, y2, col, sw, s) { return h.arrow(p + id, x1, y1, x2, y2, col || C.ink, sw || 5, s || 20); };
    K.line = function (id, x1, y1, x2, y2, col, sw, dash) { return h.line(p + id, x1, y1, x2, y2, col || C.depth, sw || 5, !!dash); };
    K.path = function (id, d, col, sw) { return h.path(p + id, d, col || C.terra, sw || 6); };
    /* an empty frame around something: a.draw(id) */
    K.ring = function (id, x, y, w, hh, col, sw) { var r = 12; return h.path(p + id, 'M' + (x + r) + ',' + y + ' H' + (x + w - r) + ' Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + ' V' + (y + hh - r) + ' Q' + (x + w) + ',' + (y + hh) + ' ' + (x + w - r) + ',' + (y + hh) + ' H' + (x + r) + ' Q' + x + ',' + (y + hh) + ' ' + x + ',' + (y + hh - r) + ' V' + (y + r) + ' Q' + x + ',' + y + ' ' + (x + r) + ',' + y + ' Z', col || C.terra, sw || 6); };
    K.dot = function (id, x, y, col, r) { return h.dot(p + id, x, y, col || C.amber, r || 14); };
    K.ok = function (id, x, y, r) { return h.okB(p + id, x, y, r || 24); };
    K.no = function (id, x, y, r) { return h.noB(p + id, x, y, r || 24); };
    /* icon with its label in one group */
    K.sym = function (id, name, cx, cy, w, hh, label, cls) {
      return '<g id="' + p + id + '" class="pp" opacity="0"><use href="#sym-' + name + '" x="' + (cx - w / 2) + '" y="' + (cy - hh / 2) + '" width="' + w + '" height="' + hh + '"/>' + (label ? h.T(cx, cy + hh / 2 + 30, esc(label), cls || 's24') : '') + '</g>';
    };
    /* a row of memory cells: ids id_0, id_1, ... */
    K.cells = function (id, vals, x, y, w, o) {
      w = w || 80; o = o || {}; var hh = o.h || w;
      return vals.map(function (v, n) {
        var X = x + n * (w + (o.gap || 0)), f = Array.isArray(o.fill) ? o.fill[n] : o.fill;
        return '<g id="' + p + id + '_' + n + '" class="pp" opacity="0"><rect class="bx" x="' + X + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="' + (o.rx === undefined ? 10 : o.rx) + '" fill="' + (f || C.card) + '" stroke="' + C.ink + '" stroke-width="4"/>' +
          h.T(X + w / 2, y + hh / 2 + (o.fs || 32) * 0.36, esc(v), 'ns m s' + (o.fs || 32)) +
          (o.idx ? h.T(X + w / 2, y + hh + 28, (typeof o.idx === 'function' ? o.idx(n) : n), 's20 cd m') : '') + '</g>';
      }).join('');
    };
    K.node = function (id, x, y, txt, r, fill, fs) {
      r = r || 36; fs = fs || 28;
      return '<g id="' + p + id + '" class="pp" opacity="0"><circle class="bx" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (fill || C.card) + '" stroke="' + C.ink + '" stroke-width="4.5"/>' + h.T(x, y + fs * 0.36, esc(txt), 'ns s' + fs) + '</g>';
    };
    /* a pointer below (up) or above (down) a cell */
    K.ptr = function (id, x, y, label, down, col) {
      var d = down ? 1 : -1; col = col || C.terra;
      return '<g id="' + p + id + '" opacity="0"><polygon points="' + x + ',' + y + ' ' + (x - 15) + ',' + (y - d * 26) + ' ' + (x + 15) + ',' + (y - d * 26) + '" fill="' + col + '" stroke="' + C.ink + '" stroke-width="3" stroke-linejoin="round"/>' + h.T(x, y - d * 26 + (down ? -10 : 28), esc(label), 's24') + '</g>';
    };
    /* dark code card. a.hl(id, line, t) slides the highlight */
    K.code = function (id, x, y, lines, w, fs) {
      fs = fs || 22; var lh = Math.round(fs * 1.62);
      return '<g id="' + p + id + '" class="pp" opacity="0"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (lines.length * lh + 28) + '" rx="16" fill="' + C.dark + '" stroke="' + C.ink + '" stroke-width="4"/>' +
        '<rect id="' + p + id + 'h" x="' + (x + 8) + '" y="' + (y + 14) + '" width="' + (w - 16) + '" height="' + lh + '" rx="8" fill="' + C.focus + '" fill-opacity=".28" opacity="0"/>' +
        lines.map(function (s, n) {
          var e = esc(s).replace(/(\/\/.*)$|("[^"]*"|'[^']*')|\b(\d+)\b|\b(function|return|const|let|if|else|for|while|of|new|true|false|null|SELECT|FROM|WHERE|allow|deny)\b/g, function (m, c, str, num, kw) { return '<tspan fill="' + (c ? '#B9B09A' : str ? '#A6F09A' : num ? '#8FD3FF' : '#FF9F7F') + '">' + m + '</tspan>'; });
          return '<text xml:space="preserve" class="tx st m lt s' + fs + '" x="' + (x + 20) + '" y="' + (y + 14 + lh * n + lh * 0.7).toFixed(1) + '">' + e + '</text>';
        }).join('') + '</g>';
    };
    K.lh = function (fs) { return Math.round((fs || 22) * 1.62); };
    return K;
  }

  /* every method adds to the timeline, or, in a dry run, only records when it ends */
  function animKit(h, i) {
    var p = 's' + i + '_', a = { end: 0, C: h ? h.C : {} };
    var sel = function (ids, tail) {
      return ids.split(/\s+/).map(function (s) { var x = s.slice(-1) === '*' ? '[id^="' + p + s.slice(0, -1) + '"]' : '#' + p + s; return x + (tail || ''); }).join(',');
    };
    var add = function (t, d, fn) { a.end = Math.max(a.end, t + d); if (h) fn(h.A(i, t)); };
    a.pop = function (ids, t, st) { add(t, 0.5 + (st || 0) * 6, function (T) { h.tl.to(h.X(sel(ids)), { opacity: 1, scale: 1, duration: 0.5, stagger: st || 0, ease: 'back.out(1.6)' }, T); }); };
    a.fin = function (ids, t, o, st) { add(t, 0.5, function (T) { h.tl.to(h.X(sel(ids)), { opacity: o || 1, scale: 1, duration: 0.45, stagger: st || 0, ease: 'power1.out' }, T); }); };
    a.out = function (ids, t, d) { add(t, 0.3, function (T) { h.tl.to(h.X(sel(ids)), { opacity: 0, duration: d || 0.3 }, T); }); };
    a.dim = function (ids, t, o) { add(t, 0.4, function (T) { h.tl.to(h.X(sel(ids)), { opacity: o === undefined ? 0.28 : o, duration: 0.4 }, T); }); };
    a.draw = function (ids, t, d) { add(t, d || 0.8, function (T) { h.tl.set(h.X(sel(ids)), { opacity: 1 }, T); h.tl.to(h.X(sel(ids)), { drawSVG: '100%', duration: d || 0.8, ease: 'power1.inOut' }, T); }); };
    a.show = function (ids, t, o) { add(t, 0.4, function (T) { h.tl.to(h.X(sel(ids)), { opacity: o || 0.9, duration: 0.4 }, T); }); };
    a.arr = function (ids, t, d) { ids.split(/\s+/).forEach(function (id, n) { add(t + n * 0.15, d || 0.6, function (T) { h.drawArrow(p + id, T, d || 0.6); }); }); };
    a.fill = function (ids, t, col) { add(t, 0.3, function (T) { h.tl.to(h.X(sel(ids, ' .bx')), { fill: h.C[col] || col, duration: 0.3 }, T); }); };
    a.flash = function (ids, t, col, rep) { add(t, 0.6, function (T) { h.tl.to(h.X(sel(ids, ' .bx')), { stroke: h.C[col || 'terra'] || col, strokeWidth: 8, duration: 0.2, yoyo: true, repeat: rep || 1 }, T); }); };
    a.bump = function (ids, t, s) { add(t, 0.45, function (T) { h.tl.to(h.X(sel(ids)), { scale: s || 1.14, duration: 0.2, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, T); }); };
    a.shake = function (ids, t) { add(t, 0.5, function (T) { h.tl.to(h.X(sel(ids)), { rotation: 3, duration: 0.07, yoyo: true, repeat: 5, transformOrigin: '50% 50%' }, T); }); };
    a.mv = function (ids, t, x, y, d) { add(t, d || 0.6, function (T) { h.tl.to(h.X(sel(ids)), { x: x, y: y || 0, duration: d || 0.6, ease: 'power2.inOut' }, T); }); };
    /* move along an arc, for swaps */
    a.hop = function (id, t, x, y, up, d) { d = d || 0.8; add(t, d, function (T) { var e = h.X(sel(id)); h.tl.to(e, { x: x, duration: d, ease: 'power1.inOut' }, T); h.tl.to(e, { y: y - (up || 70), duration: d / 2, ease: 'power1.out' }, T); h.tl.to(e, { y: y, duration: d / 2, ease: 'power1.in' }, T + d / 2); }); };
    a.fly = function (id, pts, t, d, keep) {
      d = d || 0.5; var n = pts.length - 1;
      add(t, d * n, function (T) {
        var e = h.X('#' + p + id);
        h.tl.set(e, { attr: { cx: pts[0][0], cy: pts[0][1] }, opacity: 1 }, T);
        for (var k = 1; k <= n; k++) h.tl.to(e, { attr: { cx: pts[k][0], cy: pts[k][1] }, duration: d * 0.98, ease: 'power1.inOut' }, T + (k - 1) * d + 0.005);
        if (!keep) h.tl.to(e, { opacity: 0, duration: 0.12 }, T + d * n);
      });
    };
    a.seq = function (id, n, t) { add(t, 0.2, function (T) { if (n > 0) h.tl.set(h.X('#' + p + id + '_' + (n - 1)), { opacity: 0 }, T); h.tl.set(h.X('#' + p + id + '_' + n), { opacity: 1 }, T); }); };
    a.hl = function (id, line, t, fs) { add(t, 0.3, function (T) { h.tl.to(h.X('#' + p + id + 'h'), { opacity: 1, y: line * Math.round((fs || 22) * 1.62), duration: 0.25 }, T); }); };
    a.grow = function (ids, t, attr, d) { add(t, d || 0.8, function (T) { h.tl.to(h.X(sel(ids, ' .bx')), { attr: attr, duration: d || 0.8, ease: 'power2.out' }, T); }); };
    return a;
  }

  BE.chapter = function (c) {
    if (BE.collect) { BE.collect(c); return; }
    var len = c.scenes.map(function (s) { var a = animKit(null, 0); s.anim(a); return Math.max(9, Math.ceil(a.end + 2.4)); });
    window.__CH.push({
      n: c.n, title: c.title, short: c.title, titleLines: c.lines, topics: c.topics, example: c.example, HT: [''],
      D: [6].concat(len, [8]),
      world: function (h) { return c.scenes.map(function (s, n) { return h.Z(n + 1, s.draw(drawKit(h, n + 1))); }).join('') + h.Z(c.scenes.length + 1, ''); },
      anim: function (h) { c.scenes.forEach(function (s, n) { s.anim(animKit(h, n + 1)); h.billu(n + 1); }); }
    });
  };
})();
