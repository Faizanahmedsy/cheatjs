BE.chapter({
  n: 1, title: "From HTML to pixels", lines: ["From HTML", "to pixels"],
  topics: [["DOM and CSSOM", "layout, paint", "script, defer"], ["reflow", "which CSS wins", "flex or grid"]],
  example: "Running example: the menu page of Billu's shop",
  blurb: "How the browser builds a page, why a script can block it, reflow and layout thrashing, specificity, and flexbox against grid.", lesson: "web",
  covers: "critical rendering path, DOM, CSSOM, render tree, layout, paint, composite, script async and defer, render blocking CSS, reflow and repaint, layout thrashing, transform and opacity, CSS cascade, specificity, box model, flexbox, grid, stacking context",
  intro: "\"What happens between the HTML and the first pixel?\" This question starts many frontend rounds. The answer has six steps, and each performance tip belongs to one of them.",
  points: ["The six steps from text to picture", "Why the place of a script tag matters", "Which CSS changes are cheap", "Which rule wins, without guessing", "When to use flex, and when grid"],
  scenes: [
    {
      name: "Rendering path", h2: "Six steps from text to a picture",
      simple: "A builder gets two papers: the list of rooms (HTML) and the list of colours and sizes (CSS). He puts them together, measures where each wall goes, paints it, and at the end puts the glass layers on top of each other.",
      tech: "1. HTML becomes the **DOM** tree. 2. CSS becomes the **CSSOM**. 3. Together they make the **render tree**: only what is visible, so `display: none` is not in it, but `visibility: hidden` is. 4. **Layout**: position and size of each box. 5. **Paint**: colours, text, shadows. 6. **Composite**: the GPU puts the layers together. CSS **blocks rendering**: the browser waits for it, so that you never see an ugly page without styles. That is why the most important CSS should be small and come early.",
      say: "HTML gives the DOM, CSS the CSSOM, together the render tree. Then layout, paint and composite. CSS is render-blocking, so I keep critical CSS small and early.",
      draw: k => `
        ${k.box('h', -460, -310, 200, 90, k.in(-360, -254, 'HTML', 's36'), k.C.lblue)}${k.box('c', -460, -170, 200, 90, k.in(-360, -114, 'CSS', 's36'), k.C.lpurple)}${k.box('d', -190, -310, 200, 90, k.in(-90, -254, 'DOM', 's36'), k.C.lblue)}${k.box('o', -190, -170, 200, 90, k.in(-90, -114, 'CSSOM', 's36'), k.C.lpurple)}${k.box('r', 90, -250, 250, 110, k.in(215, -200, 'render tree', 's34') + k.in(215, -162, 'only what is visible', 's24 cd'), k.C.focus)}
        ${k.arrow('a0', -254, -265, -198, -265)}${k.arrow('a1', -254, -125, -198, -125)}${k.arrow('a2', 16, -260, 82, -220)}${k.arrow('a3', 16, -130, 82, -170)}
        ${[['layout', 'where, how big', 'lamber'], ['paint', 'colours, text', 'lgreen'], ['composite', 'put layers together', 'lblue']].map(([n, x, c], i) => k.box('s' + i, -460 + i * 310, -20, 296, 120, k.in(-312 + i * 310, 32, n, 's36') + k.in(-312 + i * 310, 76, x, 's27 cd'), k.C[c]) + (i ? k.arrow('b' + i, -172 + (i - 1) * 310, 40, -152 + (i - 1) * 310, 40, k.C.ink, 4, 14) : '')).join('')}${k.path('dn', 'M215,-134 Q215,-50 150,-50 L-262,-50 Q-312,-50 -312,-28', k.C.ink, 5)}
        ${k.t('t', 0, 175, 'display: none is not in the render tree', 's32 m')}${k.t('e', 0, 260, 'no CSS yet? the page stays white', 's38 ct')}`,
      anim: a => { a.pop('h', 0.4); a.arr('a0', 0.9, 0.2); a.pop('d', 1.1); a.pop('c', 1.7); a.arr('a1', 2.2, 0.2); a.pop('o', 2.4); a.arr('a2 a3', 3.1, 0.3); a.pop('r', 3.6); a.draw('dn', 4.5, 0.6); a.pop('s0', 5); a.arr('b1', 5.6, 0.2); a.pop('s1', 5.8); a.arr('b2', 6.4, 0.2); a.pop('s2', 6.6); a.fin('t', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Scripts", h2: "script, defer or async?",
      simple: "The builder reads the plan aloud. A normal script says \"stop, first do this job\". `defer`: \"take the paper with you, do it when you are finished\". `async`: \"do it the moment the paper arrives, wherever you are\".",
      tech: "A normal `<script>` **stops** the HTML parser: load, run, then go on. `defer`: loads next to the parsing and runs **after** the HTML is complete, in the **order** of the page. `async`: loads next to it and runs **as soon as it is there**, so without an order. Use `defer` for your app, and `async` for things that stand alone, such as analytics. `type=\"module\"` is deferred automatically. A script also waits for the **CSS** before it, because it could ask for sizes. `DOMContentLoaded` comes after the deferred scripts, `load` after the images.",
      say: "A plain script blocks parsing. defer runs in order after parsing, async runs as soon as it is downloaded, in any order. App code gets defer, independent scripts get async.",
      draw: k => `
        ${[['script', [[-280, 150, 'lblue', 'HTML'], [-125, 130, 'lamber', 'load'], [0, 90, 'lterra', 'run'], [95, 200, 'lblue', 'HTML']], null], ['defer', [[-280, 380, 'lblue', 'HTML'], [105, 90, 'lgreen', 'run']], [-200, 130]], ['async', [[-280, 210, 'lblue', 'HTML'], [-65, 90, 'lterra', 'run'], [30, 200, 'lblue', 'HTML']], [-200, 130]]].map(([n, parts, load], r) => k.t('n' + r, -455, -240 + r * 135, n, 's34 st m') + parts.map(([x, w, c, s], i) => k.box('p' + r + i, x, -280 + r * 135, w - 6, 60, k.in(x + w / 2 - 3, -240 + r * 135, s, 's26'), k.C[c], 8)).join('') + (load ? k.box('l' + r, load[0], -212 + r * 135, load[1], 38, k.in(load[0] + load[1] / 2, -185 + r * 135, 'load', 's22'), k.C.lamber, 8) : '')).join('')}
        ${k.t('r0', 390, -240, 'stops', 's30 ct')}${k.t('r1', 390, -105, 'in order', 's30 cg')}${k.t('r2', 390, 30, 'any time', 's30 ca')}
        ${k.box('q0', -460, 115, 450, 100, k.in(-235, 160, 'your app: defer', 's34') + k.in(-235, 198, 'the order is kept', 's26 cd'), k.C.lgreen)}${k.box('q1', 10, 115, 450, 100, k.in(235, 160, 'analytics: async', 's34') + k.in(235, 198, 'needs nobody else', 's26 cd'), k.C.lamber)}
        ${k.t('e', 0, 285, 'a normal script stops the whole page', 's36 ct')}`,
      anim: a => { a.fin('n0', 0.4); a.pop('p00', 0.7); a.pop('p01', 1.2); a.pop('p02', 1.7); a.pop('p03', 2.2); a.fin('r0', 2.6); a.fin('n1', 3.4); a.pop('p10', 3.7); a.pop('l1', 4); a.pop('p11', 4.6); a.fin('r1', 5); a.fin('n2', 5.7); a.pop('p20', 6); a.pop('l2', 6.2); a.pop('p21', 6.7); a.pop('p22', 7.1); a.fin('r2', 7.4); a.pop('q0', 8.1); a.pop('q1', 8.6); a.fin('e', 9.5); }
    },
    {
      name: "Reflow", h2: "Cheap and expensive changes",
      simple: "Moving a wall means that all rooms must be measured again. Painting a wall is less work. Moving a picture on glass in front of the wall costs almost nothing.",
      tech: "Changing `width`, `top`, `font-size` or adding an element causes **layout** (a **reflow**), then paint, then composite. `color` and `box-shadow` need **paint** and composite. `transform` and `opacity` usually need only **composite**, so animate those. **Layout thrashing**: you write a style, then read `offsetHeight`, then write again, in a loop. Each read forces the browser to calculate the layout **now**. Fix: read everything first, then write everything. `content-visibility: auto` skips the work for parts that are not on the screen.",
      say: "Geometry changes trigger layout, paint and composite; transform and opacity usually only composite. I avoid layout thrashing by batching reads before writes.",
      draw: k => `
        ${[['width, top, font-size', [1, 1, 1], 'lterra'], ['color, box-shadow', [0, 1, 1], 'lamber'], ['transform, opacity', [0, 0, 1], 'lgreen']].map(([n, on, c], r) => k.box('n' + r, -460, -290 + r * 105, 400, 86, k.in(-260, -237 + r * 105, n, 's28 m'), k.C[c], 12) + ['layout', 'paint', 'composite'].map((s, i) => k.box('s' + r + i, -20 + i * 165, -290 + r * 105, 152, 86, k.in(56 + i * 165, -237 + r * 105, s, 's27'), on[i] ? k.C.focus : k.C.card, 12)).join('')).join('')}
        ${k.code('c', -460, 45, ['for (const el of list) {', '  el.style.width = "50%"      // write', '  total += el.offsetHeight    // read again', '}'], 760, 27)}${k.no('x', 300, 45, 28)}
        ${k.box('f', 325, 75, 135, 130, k.in(392, 128, 'read all,', 's26') + k.in(392, 166, 'then write', 's26'), k.C.lgreen, 12)}
        ${k.t('e', 0, 305, 'animate transform and opacity', 's38 cg')}`,
      anim: a => { for (let r = 0; r < 3; r++) { const t = 0.4 + r * 1.6; a.pop('n' + r, t); [0, 1, 2].forEach(i => i < r ? a.fin('s' + r + i, t + 0.4, 0.25) : a.pop('s' + r + i, t + 0.4 + i * 0.2)); } a.pop('c', 5.4); a.hl('c', 1, 6, 27); a.hl('c', 2, 6.5, 27); a.hl('c', 1, 7, 27); a.hl('c', 2, 7.5, 27); a.pop('x', 7.8); a.pop('f', 8.4); a.fin('e', 9.4); }
    },
    {
      name: "Which CSS wins", h2: "Which rule wins?",
      simple: "Compare it with a match: goals count first. Only if the goals are equal, you look at the next number. One ID beats a hundred classes.",
      tech: "The **cascade** decides in this order: `!important`, then the **layer** (`@layer`), then **specificity**, then which one comes **last**. Specificity has three numbers: **IDs**, **classes** (also attributes and `:hover`), **elements**. `#menu .item a` is (1,1,1), `.nav .item` is (0,2,0). Compare from the left. Inline styles beat all selectors. `:where()` counts as zero, `:is()` takes its strongest part. **Box model**: with `box-sizing: border-box` the width includes padding and border. Do not fight with `!important`: use low, flat selectors, layers or CSS modules.",
      say: "Importance and layers first, then specificity as IDs, classes, elements, then source order. I keep selectors flat with single classes, so I rarely need important.",
      draw: k => `
        ${['ID', 'class', 'element'].map((s, i) => k.t('h' + i, 60 + i * 160, -290, s, 's30 cd')).join('')}
        ${[['#menu a', [1, 0, 1]], ['.nav .item .link', [0, 3, 0]], ['ul li a', [0, 0, 3]]].map(([s, v], r) => k.box('s' + r, -460, -265 + r * 100, 420, 84, k.in(-250, -211 + r * 100, s, 's34 m'), r ? k.C.card : k.C.lgreen, 12) + v.map((x, i) => k.box('v' + r + i, 0 + i * 160, -265 + r * 100, 120, 84, k.in(60 + i * 160, -209 + r * 100, x, 's40 m'), x ? k.C.focus : k.C.card, 12)).join('')).join('')}${k.ok('o', -460, -265, 28)}
        ${['!important', '@layer', 'specificity', 'the last one'].map((s, i) => k.box('c' + i, -460 + i * 232, 60, 220, 80, k.in(-350 + i * 232, 110, s, i < 2 ? 's28 m' : 's30'), [k.C.lterra, k.C.lpurple, k.C.lblue, k.C.lamber][i], 40)).join('')}
        ${k.t('t', 0, 195, 'only if equal, go one step to the right', 's30 cd')}
        ${k.t('b', 0, 255, 'border-box: 200px stays 200px, padding included', 's32 m')}${k.t('e', 0, 318, 'one ID beats a hundred classes', 's36 cg')}`,
      anim: a => { a.fin('h0 h1 h2', 0.4); for (let r = 0; r < 3; r++) { a.pop('s' + r, 0.8 + r * 1.1); a.pop(`v${r}0 v${r}1 v${r}2`, 1.2 + r * 1.1, 0.1); } a.pop('o', 4.6); a.bump('v00', 4.8, 1.2); a.pop('c0', 5.8); a.pop('c1', 6.3); a.pop('c2', 6.8); a.pop('c3', 7.3); a.fin('t', 7.8); a.fin('b', 8.6); a.fin('e', 9.4); }
    },
    {
      name: "Flex or grid", h2: "Flexbox or grid?",
      simple: "Flex is a clothes line: things hang in one row and share the space. Grid is a shelf: rows and columns at the same time, and each thing has its box.",
      tech: "**Flexbox** works in **one** direction: a row or a column. `justify-content` moves along that direction, `align-items` across it. `flex: 1` means grow, shrink, start from 0. **Grid** works in **two** directions: `grid-template-columns: 200px 1fr`. A famous line for cards without media queries: `repeat(auto-fill, minmax(240px, 1fr))`. Centre anything: `display: grid; place-items: center`. A classic trap: text does not shrink in a flex child, because `min-width` is `auto`. Write `min-width: 0`. `position: sticky` needs a `top` and a parent that is taller.",
      say: "Flexbox is one-dimensional, grid is two-dimensional. For a toolbar I use flex, for a page or card layout grid with auto-fill and minmax. min-width zero fixes flex children that refuse to shrink.",
      draw: k => `
        ${k.t('f', -235, -285, 'flex: one direction', 's34')}${k.box('fb', -460, -260, 450, 120, '', k.C.lblue)}${[0, 1, 2].map(i => k.box('f' + i, -440 + i * 140, -240, 128, 80, k.in(-376 + i * 140, -190, i + 1, 's32 m'), k.C.focus, 10)).join('')}
        ${k.t('g', 235, -285, 'grid: two directions', 's34')}${k.box('gb', 10, -260, 450, 260, '', k.C.lgreen)}${k.box('g0', 30, -240, 410, 60, k.in(235, -200, 'header', 's28'), k.C.focus, 8)}${k.box('g1', 30, -170, 120, 150, k.in(90, -85, 'side', 's28'), k.C.focus, 8)}${k.box('g2', 160, -170, 280, 150, k.in(300, -85, 'content', 's28'), k.C.focus, 8)}
        ${k.t('fj', -235, -95, 'justify: along', 's28 cd')}${k.t('fa', -235, -50, 'align: across', 's28 cd')}
        ${k.code('c', -460, 28, ['grid-template-columns:', '  repeat(auto-fill, minmax(240px, 1fr))', 'place-items: center'], 920, 26)}
        ${k.box('m', -460, 195, 920, 74, k.in(0, 244, 'text does not shrink in a flex child?  min-width: 0', 's29 m'), k.C.lterra, 12)}
        ${k.t('e', 0, 322, 'a row: flex. a page: grid', 's38 cg')}`,
      anim: a => { a.fin('f', 0.4); a.pop('fb', 0.6); a.pop('f0 f1 f2', 1, 0.15); a.fin('fj', 1.9); a.fin('fa', 2.4); a.fin('g', 3.4); a.pop('gb', 3.6); a.pop('g0', 4); a.pop('g1', 4.4); a.pop('g2', 4.8); a.pop('c', 6); a.hl('c', 1, 6.4, 26); a.hl('c', 2, 7.2, 26); a.pop('m', 8); a.fin('e', 9); }
    },
    {
      name: "The full answer", h2: "You type an address and press Enter",
      simple: "Look up the number, call, agree on a secret language, ask for the page, read it, build it, bring it to life. Seven steps, one breath each.",
      tech: "The most famous question. **1.** Cache check, then **DNS**: name to IP. **2.** **TCP** handshake and **TLS**, or QUIC for HTTP/3. **3.** The HTTP request, often answered by a **CDN**. **4.** The server sends HTML, best as a **stream**. **5.** The browser parses, and a **preload scanner** already finds images and scripts. **6.** DOM, CSSOM, layout, paint: the **first contentful paint**. **7.** JavaScript loads and connects the events (**hydration**): the page reacts. Then ask: \"should I go deeper into the network or the rendering part?\" That shows control.",
      say: "DNS, TCP and TLS, the request, the response, parsing, rendering, then JavaScript and hydration. Then I ask which part they want in depth.",
      draw: k => [['DNS', 'name to IP', 'lblue'], ['TCP, TLS', 'connection, secret', 'lblue'], ['request', 'often the CDN answers', 'lamber'], ['HTML', 'arrives as a stream', 'lamber'], ['parse', 'finds files early', 'lgreen'], ['render', 'first paint', 'lgreen'], ['JavaScript', 'the page reacts', 'lpurple']].map(([n, d, c], i) => { const row = (i / 4) | 0, col = row ? 3 - (i - 4) - 0.5 : i; const x = -460 + col * 232, y = row ? -40 : -260; return k.box('s' + i, x, y, 214, 140, (k.in(x + 107, y + 42, i + 1, 's25 cd m') + k.in(x + 107, y + 82, n, 's32') + k.in(x + 107, y + 118, d, i === 2 ? 's20 cd' : 's23 cd')), k.C[c]); }).join('') +
        [0, 1, 2].map(i => k.arrow('a' + i, -243 + i * 232, -190, -230 + i * 232, -190, k.C.ink, 4, 12)).join('') + k.arrow('a3', 340, -112, 260, -48, k.C.ink, 5) + [0, 1].map(i => k.arrow('b' + i, 118 - i * 232, 30, 105 - i * 232, 30, k.C.ink, 4, 12)).join('') +
        k.box('q', -400, 150, 800, 80, k.in(0, 202, 'network or rendering: which part in detail?', 's34'), k.C.focus, 40) + k.t('e', 0, 300, 'first the whole way, then the depth', 's38 cg'),
      anim: a => { for (let i = 0; i < 7; i++) { a.pop('s' + i, 0.4 + i * 1); if (i < 3) a.arr('a' + i, 0.9 + i, 0.2); } a.arr('a3', 3.9, 0.2); a.arr('b0', 4.9, 0.2); a.arr('b1', 5.9, 0.2); a.pop('q', 7.8); a.fin('e', 9); }
    }
  ],
  qa: [
    ["Is display: none part of the render tree?", "No. visibility: hidden is, because it still takes space."],
    ["defer or async for your app code?", "defer: it runs in order after the HTML is parsed."],
    ["Which two properties are cheap to animate?", "transform and opacity, usually only a composite step."],
    ["Which wins: one ID or ten classes?", "The ID. Specificity is compared from the left."],
    ["What is layout thrashing?", "Writing styles and reading sizes in turns, so the browser must calculate the layout again and again."]
  ]
});
