/* Night mode for the Visuals. Runs in <head>, before anything is drawn.
   Follows the Billu Class theme (dark unless white mode was chosen). Videos recorded with ?mode=record keep the paper look;
   add &theme=dark to record at night. The page's own palette takes these colours over: see BILLU_NIGHT in be-engine.js. */
(function () {
  var q = new URLSearchParams(location.search), mode = q.get("theme");
  if (mode !== "dark" && mode !== "light") {
    mode = "dark";
    if (q.get("mode") === "record") mode = "light";
    else try { if (localStorage.getItem("site-mode") === "light") mode = "light"; } catch (e) { /* storage blocked */ }
  }
  if (mode !== "dark") return;
  document.documentElement.dataset.mode = "dark";
  var N = window.BILLU_NIGHT = {
    paper: "#141C18", card: "#1F2A24", ink: "#EFE6D2", depth: "#55675B", focus: "#94602F", focusD: "#D08A4A", amber: "#B0761F", terra: "#D9633F",
    green: "#36A06C", red: "#7F3A31", lgreen: "#1F4030", lterra: "#50281F", lamber: "#463519", dark: "#0B100D", blue: "#5E92D2", lblue: "#243A54", purple: "#A67BCB", lpurple: "#3E2D50"
  };
  var L = { paper: "#FFF6E5", card: "#FFFBF2", ink: "#1B2A22", depth: "#C9B48D", focus: "#FFC98F", focusD: "#C77F3F", amber: "#E8A33D", terra: "#B8432A", green: "#1E6B45", red: "#F2B5AB", lgreen: "#DCEBD9", lterra: "#F8D9D1", lamber: "#FDEBD0", dark: "#1F2B25", blue: "#3F6FA8", lblue: "#DCE7F5", purple: "#7A4E9E", lpurple: "#EADCF3" };
  /* colours a drawing names itself instead of taking them from the palette */
  var M = { "#F6DFC0": "#4A3719", "#F9E8CF": "#3A2E1B", "#FCF1E0": "#2B271C", "#F6B3A6": "#7F3A31", "#BFE3C4": "#28543D", "#B9CFEE": "#2C4A6E", "#EEE": "#33423A", "#F4E2C4": "#463519", "#FFE3C2": "#5A3F20", "#9A9278": "#9FAE9F", "#FFEBD2": "#463519", "#6B5C40": "#C3B594" };
  for (var k in L) M[L[k]] = N[k];
  function repaint(root) {
    ["fill", "stroke"].forEach(function (a) {
      root.querySelectorAll("[" + a + "^='#']").forEach(function (el) { var c = M[el.getAttribute(a).toUpperCase()]; if (c) el.setAttribute(a, c); });
    });
  }
  document.addEventListener("DOMContentLoaded", function () {
    var stage = document.getElementById("stage"); if (!stage) return;
    repaint(stage);
    // Chapters are drawn one by one, some only when they are opened
    new MutationObserver(function (list) {
      list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.parentNode) repaint(n.parentNode); }); });
    }).observe(stage, { childList: true, subtree: true });
  });
})();
