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
  var bar = document.createElement("div");
  bar.id = "billu-bar";
  bar.innerHTML = '<a class="bk" href="/class/explainers">&larr; Billu Class</a><div class="ttl"></div><div class="ch"></div>';
  bar.querySelector(".ttl").textContent = d.series || "";
  bar.querySelector(".ch").textContent = d.total && d.total !== "1" ? "Chapters " + d.n + " of " + d.total : "Visual explainer";
  document.body.appendChild(bar);
})();
