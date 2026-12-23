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

BE.chapter({
  n: 2, title: "How React renders", lines: ["How React", "renders"],
  topics: [["UI from state", "render, commit", "keys"], ["why it renders again", "state is a photo", "transitions"]],
  example: "Running example: the cart of Billu's shop",
  blurb: "UI as a function of state, the render and the commit step, keys, what causes a new render, state as a snapshot, and transitions.", lesson: "react",
  covers: "declarative UI, JSX, virtual DOM, reconciliation, render phase and commit phase, keys in lists, why components re-render, bailing out, state as a snapshot, batching, functional updates, Fiber, concurrent rendering, useTransition and useDeferredValue",
  intro: "React asks you one question again and again: \"with this state, how should the screen look?\" You answer, and React finds out what must change. Everything else follows from this.",
  points: ["Describe the result, not the steps", "Two phases: think first, then touch", "Why the index is a bad key", "Four reasons for a new render", "Why setCount three times gives 1"],
  scenes: [
    {
      name: "UI from state", h2: "The screen is a function of the state",
      simple: "With a taxi driver you do not say \"left, 200 metres, right\". You say the address. React is that driver: you describe the result, and it finds the way.",
      tech: "**Imperative** (jQuery, plain DOM): you write each step, \"find the counter, change the text, hide the button\". With many states you forget one. **Declarative**: `UI = f(state)`. A **component** is a function that gets **props** and state and returns a description. **JSX** is only nicer writing for `jsx(\"li\", { children: \"Tea\" })`, which returns a plain object. The function must be **pure**: the same input gives the same output, and it changes nothing outside. Strict Mode runs it **twice** in development to find mistakes.",
      say: "In React I describe the UI for a given state and React updates the DOM. Components must be pure during render, and Strict Mode double-invokes them in development to expose side effects.",
      draw: k => `
        ${k.box('s', -460, -290, 260, 150, k.in(-330, -240, 'state: cart', 's28 cd'), k.C.lblue)}${k.seq('sv', -330, -180, ['[ ]', '[tea]', '[tea, cake]'], 's30 m ns')}
        ${k.box('f', -110, -290, 220, 150, k.in(0, -205, 'f', 's64'), k.C.focus)}${k.arrow('a0', -192, -215, -118, -215, k.C.ink, 7)}${k.arrow('a1', 118, -215, 192, -215, k.C.ink, 7)}
        ${k.box('u', 200, -310, 260, 290, k.in(330, -265, 'screen', 's30 cd'), k.C.card)}${k.t('u0', 330, -165, 'empty', 's32 cd ns')}${k.box('u1', 225, -240, 210, 60, k.in(330, -200, 'Tea', 's30'), k.C.lgreen, 10)}${k.box('u2', 225, -170, 210, 60, k.in(330, -130, 'Cake', 's30'), k.C.lgreen, 10)}${k.box('u3', 225, -92, 210, 56, k.in(330, -54, 'Pay', 's30'), k.C.focus, 28)}
        ${k.box('i', -460, 20, 450, 150, k.in(-235, 68, 'steps', 's34') + k.in(-235, 115, 'find it, change it, hide it', 's28 ct') + k.in(-235, 152, 'forget one: a bug', 's25 cd'), k.C.lterra)}${k.box('d', 10, 20, 450, 150, k.in(235, 68, 'result', 's34') + k.in(235, 115, 'for this state, show this', 's28 cg') + k.in(235, 152, 'React does the rest', 's25 cd'), k.C.lgreen)}
        ${k.t('e', 0, 255, 'UI = f(state)', 's56 m cg')}`,
      anim: a => { a.pop('s', 0.4); a.seq('sv', 0, 0.6); a.arr('a0', 1, 0.2); a.pop('f', 1.2); a.arr('a1', 1.8, 0.2); a.pop('u', 2); a.fin('u0', 2.2); a.seq('sv', 1, 3.4); a.bump('f', 3.7); a.out('u0', 3.9); a.pop('u1 u3', 4.1, 0.1); a.seq('sv', 2, 5.2); a.bump('f', 5.5); a.pop('u2', 5.8); a.pop('i', 7); a.pop('d', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Render and commit", h2: "Render is thinking, commit is touching",
      simple: "An architect compares the old plan and the new plan on paper. Only when he is sure, he sends one worker: \"change this one window\". The house is not built again.",
      tech: "**Render phase**: React calls your components and gets a new tree of plain objects (the **virtual DOM**). It compares it with the last one: **reconciliation**. A general tree comparison would cost O(n³), so React uses two rules and needs O(n): another **type** (`div` to `span`) means throw away and build new, and **keys** name the children in a list. **Commit phase**: only the real differences go into the DOM, in one go. Then `useLayoutEffect`, then the browser paints, then `useEffect`. So \"it renders again\" does **not** mean that the DOM changes.",
      say: "In the render phase React calls components and diffs the trees, in the commit phase it applies the minimal DOM changes. Different element types are replaced, and keys match list items. A re-render is not a DOM update.",
      draw: k => {
        const T = (p, x, c) => [[x, -260], [x - 90, -165], [x + 90, -165], [x - 130, -70], [x - 50, -70], [x + 90, -70]].map(([a, b], i) => k.node(p + i, a, b, '', 26, c)).join('') + [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]].map(([a, b], i) => { const P = [[x, -260], [x - 90, -165], [x + 90, -165], [x - 130, -70], [x - 50, -70], [x + 90, -70]]; return k.line(p + 'l' + i, P[a][0], P[a][1] + 26, P[b][0], P[b][1] - 26, k.C.ink, 4); }).join('');
        return k.t('h0', -300, -305, 'before', 's28 cd') + T('a', -300, k.C.lblue) + k.t('h1', 20, -305, 'after', 's28 cd') + T('b', 20, k.C.lblue) + k.arrow('d', 175, -165, 235, -165, k.C.ink, 6) +
          k.box('dom', 245, -260, 215, 190, k.in(352, -212, 'real DOM', 's30') + k.in(352, -150, '1 change', 's36 cg'), k.C.card) +
          [['render', 'call, compare', 'lblue'], ['commit', 'change the DOM', 'focus'], ['paint', 'you see it', 'lgreen'], ['effects', 'useEffect', 'lamber']].map(([n, x, c], i) => k.box('s' + i, -460 + i * 232, 15, 220, 115, k.in(-350 + i * 232, 65, n, 's34') + k.in(-350 + i * 232, 107, x, i === 3 ? 's25 m cd' : 's26 cd'), k.C[c])).join('') +
          k.t('t', 0, 195, 'other type: build new. same type: change it. lists: look at the key', 's30') + k.t('e', 0, 275, 'a new render is not a new DOM', 's40 cg');
      },
      anim: a => { a.fin('h0', 0.4); a.pop('a0 a1 a2 a3 a4 a5', 0.6, 0.06); a.draw('al0 al1 al2 al3 al4', 1, 0.3); a.fin('h1', 2); a.pop('b0 b1 b2 b3 b4 b5', 2.2, 0.06); a.draw('bl0 bl1 bl2 bl3 bl4', 2.6, 0.3); a.fill('b4', 3.6, 'terra'); a.bump('b4', 3.7, 1.3); a.arr('d', 4.4, 0.3); a.pop('dom', 4.8); a.pop('s0', 5.8); a.pop('s1', 6.3); a.pop('s2', 6.8); a.pop('s3', 7.3); a.fin('t', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "Keys", h2: "Keys: names on the chairs",
      simple: "Three children sit on three chairs, and each has a drink. A new child sits down in front. If you only count \"chair 1, chair 2\", every child gets the wrong drink. With names, each keeps its own.",
      tech: "The **key** tells React which item is which. With `key={index}` a new first item makes React think: item 0 changed, item 1 changed, and so on. **State** and typed text in an input stay at the **position** and end up at the wrong item. Use a stable id from your data. `Math.random()` is worst: each render is a new key, so everything is built again. The index is fine only if the list never changes its order. A useful trick: give a component another `key`, and React **resets** its state: `<Form key={userId} />`.",
      say: "Keys give list items identity. With the index, inserting or sorting attaches state to the wrong item, so I use stable ids. Changing a key on purpose resets a component's state.",
      draw: k => {
        const row = (p, y, names, inputs, bad) => names.map((n, i) => k.box(p + i, -300 + i * 190, y, 176, 104, k.in(-212 + i * 190, y + 42, n, 's30') + k.in(-212 + i * 190, y + 84, inputs[i], 's25 ' + (bad && bad[i] ? 'ct' : 'cd')), bad && bad[i] ? k.C.lterra : k.C.lgreen, 12)).join('');
        return k.t('l0', -455, -245, 'before', 's28 st cd') + row('a', -310, ['Asha', 'Ravi', 'Sana'], ['tea', 'milk', 'coffee']) +
          k.t('l1', -455, -105, 'index', 's30 st ct m') + row('b', -170, ['Om', 'Asha', 'Ravi', 'Sana'], ['tea', 'milk', 'coffee', ''], [1, 1, 1, 1]) +
          k.t('l2', -455, 35, 'id', 's30 st cg m') + row('c', -30, ['Om', 'Asha', 'Ravi', 'Sana'], ['', 'tea', 'milk', 'coffee']) +
          k.code('q', -460, 115, ['list.map(p => <Row key={p.id} />)', '<Form key={userId} />      // new user: empty form'], 920, 28) + k.t('e', 0, 290, 'the key belongs to the thing, not to the place', 's36 cg');
      },
      anim: a => { a.fin('l0', 0.4); a.pop('a0 a1 a2', 0.6, 0.12); a.fin('l1', 2); a.pop('b0 b1 b2 b3', 2.2, 0.12); a.shake('b0 b1 b2 b3', 3.4); a.fin('l2', 4.4); a.pop('c0 c1 c2 c3', 4.6, 0.12); a.pop('q', 6.2); a.hl('q', 0, 6.8, 28); a.hl('q', 1, 7.6, 28); a.fin('e', 8.8); }
    },
    {
      name: "Why it renders", h2: "Why does it render again?",
      simple: "The boss gets a new idea, so all people under him must listen again, even if nothing changes for them. Unless one of them has a sign: \"only wake me if my own papers change\".",
      tech: "A component renders again when: its **state** changes, its **parent** renders, or a **context** that it reads changes. Changed props are not a reason of their own: they come **with** the parent. A normal child renders with its parent even if its props are the **same**. `React.memo` lets it skip then. If you set the **same** value (`Object.is`), React stops early. Often no memo is needed: move the state **down** to where it is used, or pass the slow part as `children`, because then it was created by another parent and stays the same.",
      say: "A component re-renders on its own state, on its parent's render, or on consumed context. Before memo I move state down or pass expensive parts as children. memo skips the render if the props are shallowly equal.",
      draw: k => {
        const P = { app: [-250, -280], a: [-390, -160], b: [-110, -160], c: [-390, -40], d: [-190, -40], e: [-30, -40] };
        return [['app', 'a'], ['app', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e']].map(([x, y]) => k.line(x + y, P[x][0], P[x][1] + 34, P[y][0], P[y][1] - 34, k.C.ink, 4)).join('') + [['app', 'App'], ['a', 'Menu'], ['b', 'Cart'], ['c', 'Item'], ['d', 'Row'], ['e', 'memo']].map(([n, s]) => k.node('n' + n, P[n][0], P[n][1], s, 40, n === 'e' ? k.C.lblue : k.C.card, 24)).join('') +
          [['its own state', 'lgreen'], ['the parent renders', 'lamber'], ['a context changes', 'lpurple']].map(([s, c], i) => k.box('r' + i, 120, -315 + i * 92, 340, 76, k.in(290, -266 + i * 92, s, 's30'), k.C[c], 12)).join('') + k.t('p', 290, -10, 'props alone: no reason', 's28 ct') +
          k.box('f0', -460, 55, 450, 110, k.in(-235, 102, 'move the state down', 's34') + k.in(-235, 144, 'fewer children under it', 's27 cd'), k.C.lgreen) + k.box('f1', 10, 55, 450, 110, k.in(235, 102, '<Slow /> as children', 's30 m') + k.in(235, 144, 'made by somebody else', 's27 cd'), k.C.lgreen) + k.t('t', 0, 220, 'first these two, then memo', 's32 cd') + k.t('e', 0, 295, 'the parent renders, so the child renders', 's36 cg');
      },
      anim: a => { a.draw('appa appb ac bd be', 0.4, 0.4); a.pop('napp na nb nc nd ne', 0.6, 0.08); a.pop('r0', 1.8); a.fill('nb', 2.4, 'focus'); a.pop('r1', 3); a.fill('nd', 3.4, 'focus'); a.flash('ne', 3.8, 'blue', 3); a.pop('r2', 4.8); a.fin('p', 5.6); a.pop('f0', 6.6); a.pop('f1', 7.2); a.fin('t', 8); a.fin('e', 9); }
    },
    {
      name: "State is a photo", h2: "State is a photo of one render",
      simple: "You take a photo of the clock at 3. The clock goes on, but in your photo it is still 3. Every handler looks at the photo of its own render.",
      tech: "`setCount(count + 1)` three times gives **1**, not 3: in this render `count` is 0 all the time, so you ask three times for \"1\". With a function you get the newest value: `setCount(c => c + 1)`. Setting state does **not** change the variable now. It orders a new render. React collects several updates into **one** render: **automatic batching**, since version 18 also in timers and promises. Never change state directly: `cart.push(x)` keeps the same address, so React sees no change. If a value can be **calculated** from others, do not store it as state.",
      say: "State is a snapshot per render, so I use functional updates when the next value depends on the previous one. Updates are batched, and state must be replaced immutably.",
      draw: k => `
        ${k.code('c', -460, -315, ['setCount(count + 1)   // 0 + 1', 'setCount(count + 1)   // 0 + 1', 'setCount(count + 1)   // 0 + 1'], 560, 28)}${k.pill('r0', 290, -240, 'result: 1', k.C.lterra, 40)}
        ${k.code('d', -460, -140, ['setCount(c => c + 1)  // 0 to 1', 'setCount(c => c + 1)  // 1 to 2', 'setCount(c => c + 1)  // 2 to 3'], 560, 28)}${k.pill('r1', 290, -65, 'result: 3', k.C.lgreen, 40)}
        ${k.box('b', -460, 45, 296, 110, k.in(-312, 92, 'three updates', 's30') + k.in(-312, 134, 'one render', 's30 cg'), k.C.lblue)}${k.box('m', -150, 45, 296, 110, k.in(-2, 92, 'cart.push(x)', 's30 m') + k.in(-2, 134, 'React sees nothing', 's27 ct'), k.C.lterra)}${k.box('n', 160, 45, 300, 110, k.in(310, 92, '[...cart, x]', 's30 m') + k.in(310, 134, 'a new list', 's27 cg'), k.C.lgreen)}
        ${k.t('t', 0, 215, 'total = sum(cart): calculate it, do not store it', 's32')}${k.t('e', 0, 290, 'set does not change it now, it orders a new photo', 's36 cg')}`,
      anim: a => { a.pop('c', 0.4); a.hl('c', 0, 1.2, 28); a.hl('c', 1, 1.7, 28); a.hl('c', 2, 2.2, 28); a.pop('r0', 2.8); a.pop('d', 3.8); a.hl('d', 0, 4.6, 28); a.hl('d', 1, 5.1, 28); a.hl('d', 2, 5.6, 28); a.pop('r1', 6.2); a.pop('b', 7); a.pop('m', 7.6); a.pop('n', 8.2); a.fin('t', 9); a.fin('e', 9.9); }
    },
    {
      name: "Transitions", h2: "Urgent and not so urgent",
      simple: "A good waiter carries a big tray of plates, but when a guest calls \"fire!\", he puts the tray down at once, helps, and then goes on with the plates.",
      tech: "**Fiber** (since React 16) cuts the render work into small units. Since React 18 rendering can be **paused**, continued or thrown away: **concurrent rendering**. `startTransition(() => setResults(...))` marks an update as **not urgent**. Typing stays quick, and the big list follows. `useTransition` also gives `isPending` for a small spinner, and `useDeferredValue(query)` gives a value that may be a little late. It does **not** make the work faster, only the order is better. Only the render phase can be interrupted. The **commit** always runs in one piece.",
      say: "Fiber makes rendering interruptible. I wrap heavy, non-urgent updates in startTransition so typing stays responsive. It is about priority, not about less work, and the commit phase is never interrupted.",
      draw: k => `
        ${k.t('h0', -455, -285, 'without', 's30 st')}${k.box('a0', -455, -262, 90, 62, k.in(-410, -222, 'key', 's25'), k.C.lblue, 8)}${k.box('a1', -360, -262, 620, 62, k.in(-50, -222, 'draw 5,000 rows', 's27'), k.C.lterra, 8)}${k.box('a2', 265, -262, 90, 62, k.in(310, -222, 'key', 's25'), k.C.lblue, 8)}${k.t('a3', 415, -222, 'late', 's28 ct')}
        ${k.t('h1', -455, -135, 'startTransition', 's30 st m')}${[['key', 90, 'lblue'], ['rows', 150, 'lgreen'], ['key', 90, 'lblue'], ['rows', 170, 'lgreen'], ['key', 90, 'lblue'], ['rows', 190, 'lgreen']].reduce((r, [s, w, c], i) => { r.h += k.box('b' + i, r.x, -112, w, 62, k.in(r.x + w / 2, -72, s, 's25'), k.C[c], 8); r.x += w + 6; return r; }, { x: -455, h: '' }).h}${k.t('b9', 410, -72, 'smooth', 's28 cg')}
        ${k.code('c', -460, 0, ['setText(e.target.value)               // urgent', 'startTransition(() => setList(big))   // can wait'], 920, 29)}
        ${[['useTransition', 'and isPending'], ['useDeferredValue', 'a little late'], ['commit', 'never interrupted']].map(([n, d], i) => k.box('k' + i, -460 + i * 310, 145, 296, 100, k.in(-312 + i * 310, 190, n, i < 2 ? 's27 m' : 's32') + k.in(-312 + i * 310, 228, d, 's26 cd'), i < 2 ? k.C.lblue : k.C.focus)).join('')}
        ${k.t('e', 0, 305, 'not less work, but a better order', 's36 cg')}`,
      anim: a => { a.fin('h0', 0.4); a.pop('a0', 0.7); a.pop('a1', 1.2); a.pop('a2', 2.2); a.fin('a3', 2.6); a.fin('h1', 3.6); a.pop('b0 b1 b2 b3 b4 b5', 3.9, 0.3); a.fin('b9', 6); a.pop('c', 6.8); a.hl('c', 0, 7.3, 29); a.hl('c', 1, 8, 29); a.pop('k0', 8.8); a.pop('k1', 9.2); a.pop('k2', 9.6); a.fin('e', 10.4); }
    }
  ],
  qa: [
    ["Render phase or commit phase: which one changes the DOM?", "The commit phase. Rendering only calls components and compares."],
    ["Why is the index a bad key?", "After an insert or a sort, state stays at the position and belongs to the wrong item."],
    ["Name the reasons for a re-render.", "Own state, the parent renders, or a consumed context changes."],
    ["setCount(count + 1) three times. Result?", "One more, because count is a snapshot. Use c => c + 1."],
    ["Does startTransition make rendering faster?", "No. It lets urgent updates go first."]
  ]
});

BE.chapter({
  n: 3, title: "Hooks and performance", lines: ["Hooks and", "performance"],
  topics: [["rules of hooks", "useEffect", "useRef"], ["memo, useMemo", "where state lives", "long lists"]],
  example: "Running example: the search page of Billu's shop",
  blurb: "Why hooks have rules, useEffect and its cleanup, refs, memo and the React Compiler, context against a store, and lists with 10,000 rows.", lesson: "react",
  covers: "rules of hooks, useState and useRef internals, useEffect timing, dependencies and cleanup, race conditions in data fetching, stale closures, useRef, memo, useMemo and useCallback, React Compiler, context, Zustand, Redux, TanStack Query, server state and client state, virtualization, lazy loading and Suspense",
  intro: "Hooks look like magic: how does a function remember something after it has ended? React keeps a small list for you. When you see that list, all the rules make sense.",
  points: ["The list behind useState", "When an effect runs, and when not to use one", "A search that shows the wrong result", "When memo helps, and when it is only noise", "Server data is not state"],
  scenes: [
    {
      name: "Rules of hooks", h2: "Why hooks must not stand in an if",
      simple: "At the cloakroom nobody writes names. They only count: first coat, second coat, third coat. If you skip the second one today, everybody gets the wrong coat.",
      tech: "For each component React keeps a **list of hooks**, in the order of the calls. The first `useState` gets place 1, the second place 2. There are **no names**. If a hook stands in an `if` or a loop, the next render has another order, and `name` gets the value of `age`. Therefore: call hooks only at the **top level**, and only in components or other hooks. Need a condition? Put it **inside** the hook. The new `use(promise)` is an exception and may stand in an `if`. A **custom hook** is only a function that calls hooks: it shares **logic**, not state.",
      say: "React matches hooks to their stored state by call order, not by name. Conditional calls would shift that order. Custom hooks share logic; every component that uses one gets its own state.",
      draw: k => `
        ${k.code('c', -460, -315, ['const [name] = useState("Asha")', 'const [age] = useState(23)', 'const ref = useRef(null)'], 560, 28)}
        ${['"Asha"', '23', '{ current }'].map((s, i) => k.box('h' + i, 140, -315 + i * 82, 320, 68, k.in(195, -271 + i * 82, i + 1, 's28 m cd') + k.in(325, -270 + i * 82, s, 's30 m'), k.C.lgreen, 12)).join('')}
        ${k.t('q', -180, -100, 'React only counts: 1, 2, 3', 's32')}
        ${k.code('d', -460, -40, ['if (login) {', '  const [name] = useState("Asha")', '}', 'const [age] = useState(23)   // now 1'], 720, 28)}${k.no('x', 260, -40, 28)}
        ${k.box('w', 285, 20, 175, 130, k.in(372, 70, 'age gets', 's28') + k.in(372, 115, '"Asha"', 's34 m ct'), k.C.lterra)}
        ${k.t('t', 0, 220, 'the condition goes inside the hook, not around it', 's34')}${k.t('e', 0, 295, 'the same order in every render', 's38 cg')}`,
      anim: a => { a.pop('c', 0.4); for (let i = 0; i < 3; i++) { a.hl('c', i, 1.2 + i * 0.8, 28); a.pop('h' + i, 1.4 + i * 0.8); } a.fin('q', 4); a.pop('d', 5); a.pop('x', 5.8); a.hl('d', 3, 6.2, 28); a.flash('h0', 6.6, 'terra', 3); a.pop('w', 7); a.fin('t', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "useEffect", h2: "useEffect: talk to the world outside",
      simple: "You rent a boat: take it, use it, give it back. If you forget to give it back and rent the next one, the lake is full of your boats.",
      tech: "An effect **synchronises** the component with something outside React: a WebSocket, a timer, a map library. It runs **after** the paint. The **dependency list** says when again: `[]` only at the start, `[id]` when `id` changes, no list after every render. The returned function is the **cleanup**: it runs before the next run and at the end. In development Strict Mode mounts twice, to show you a missing cleanup. You do **not** need an effect to calculate a value (do it in the render) or to react to a click (do it in the handler).",
      say: "useEffect synchronises with external systems after paint. The cleanup runs before the next effect and on unmount. For derived values or user events I do not use an effect at all.",
      draw: k => `
        ${k.code('c', -460, -315, ['useEffect(() => {', '  const c = connect(roomId)', '  return () => c.close()', '}, [roomId])'], 560, 29)}
        ${[['render', 'lblue'], ['paint', 'lgreen'], ['effect: connect', 'focus']].map(([s, c], i) => k.box('s' + i, 140, -315 + i * 72, 320, 60, k.in(300, -275 + i * 72, s, 's28'), k.C[c], 30)).join('')}
        ${k.t('r', -455, -40, 'room 1', 's28 st')}${k.box('b0', -330, -72, 250, 54, k.in(-205, -36, 'connected', 's26'), k.C.lgreen, 8)}${k.pill('cl', 0, -45, 'close', k.C.lterra, 28)}${k.box('b1', 80, -72, 250, 54, k.in(205, -36, 'connected', 's26'), k.C.lgreen, 8)}${k.t('r1', 345, -36, 'room 2', 's28 st')}
        ${[['[ ]', 'once'], ['[roomId]', 'when it changes'], ['no list', 'after every render']].map(([n, d], i) => k.box('d' + i, -460 + i * 310, 20, 296, 100, k.in(-312 + i * 310, 64, n, 's32 m') + k.in(-312 + i * 310, 102, d, 's26 cd'), i === 2 ? k.C.lterra : k.C.lblue)).join('')}
        ${k.box('n', -460, 150, 920, 100, k.in(-230, 196, 'full = first + last', 's30 m') + k.in(-230, 234, 'calculate it in the render', 's26 cg') + k.in(230, 196, 'onClick', 's30 m') + k.in(230, 234, 'do it in the handler', 's26 cg'), k.C.card)}${k.t('e', 0, 315, 'no world outside? no effect', 's38 cg')}`,
      anim: a => { a.pop('c', 0.4); a.pop('s0', 1.2); a.pop('s1', 1.6); a.pop('s2', 2); a.hl('c', 1, 2.6, 29); a.fin('r', 3); a.pop('b0', 3.2); a.hl('c', 2, 4.2, 29); a.pop('cl', 4.4); a.hl('c', 1, 5, 29); a.pop('b1', 5.2); a.fin('r1', 5.4); a.pop('d0', 6.4); a.pop('d1', 6.9); a.pop('d2', 7.4); a.pop('n', 8.4); a.fin('e', 9.6); }
    },
    {
      name: "Race condition", h2: "The search that shows the wrong answer",
      simple: "You ask for \"te\", then quickly for \"tea\". The answer for \"tea\" comes first, the slow one for \"te\" later. Now \"te\" is on the screen, although \"tea\" is in the box.",
      tech: "Network answers do **not** arrive in the order of the questions. In an effect the fix is a flag in the cleanup: `let old = false; ... if (!old) setData(d); return () => { old = true }`. Or cancel the request: `AbortController`. That also saves work on the server. Also **debounce** the input. In real projects use **TanStack Query** or SWR: they handle races, caching, retries and loading states. The same family of bug is the **stale closure**: a timer inside an effect with `[]` sees the state of the first render for ever.",
      say: "Responses can arrive out of order, so I ignore or abort outdated requests in the effect cleanup. In practice I use TanStack Query, which handles races, caching and retries.",
      draw: k => `
        ${k.t('n0', -455, -255, '"te"', 's34 st m')}${k.box('r0', -360, -285, 640, 56, k.in(-40, -248, 'slow answer', 's26'), k.C.lterra, 8)}${k.t('n1', -455, -165, '"tea"', 's34 st m')}${k.box('r1', -280, -195, 300, 56, k.in(-130, -158, 'quick answer', 's26'), k.C.lgreen, 8)}
        ${k.line('z0', 25, -140, 25, -100, k.C.green, 5)}${k.line('z1', 285, -228, 285, -100, k.C.terra, 5)}
        ${k.box('s', 130, -95, 330, 110, k.in(295, -55, 'the box says: tea', 's26 cd'), k.C.card)}${k.seq('sv', 295, -10, ['results for tea', 'results for te'], 's30 ns')}${k.no('x', 460, -95, 28)}
        ${k.code('c', -460, -70, ['const ac = new AbortController()', 'fetch(url, { signal: ac.signal })', 'return () => ac.abort()'], 560, 27)}
        ${[['debounce', 'ask less often', 'lblue'], ['abort', 'cancel the old one', 'lgreen'], ['TanStack Query', 'does it for you', 'lpurple']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 115, 296, 110, k.in(-312 + i * 310, 163, n, 's34') + k.in(-312 + i * 310, 205, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 295, 'the last question wins, not the last answer', 's36 cg')}`,
      anim: a => { a.fin('n0', 0.4); a.pop('r0', 0.6); a.fin('n1', 1.4); a.pop('r1', 1.6); a.draw('z0', 2.8, 0.3); a.pop('s', 3); a.seq('sv', 0, 3.1); a.draw('z1', 4.2, 0.3); a.seq('sv', 1, 4.5); a.shake('s', 4.6); a.pop('x', 5); a.pop('c', 6); a.hl('c', 2, 7, 27); a.pop('k0', 7.8); a.pop('k1', 8.3); a.pop('k2', 8.8); a.fin('e', 9.8); }
    },
    {
      name: "useRef", h2: "useRef: a drawer that nobody watches",
      simple: "State is a big board on the wall: if you change it, everybody looks up. A ref is your own drawer: put something in, take it out, nobody notices.",
      tech: "`useRef(x)` returns the **same** object `{ current: x }` in each render. Changing `.current` does **not** cause a render. Two uses. **1.** Hold a DOM node: `<input ref={ref} />`, then `ref.current.focus()`. **2.** Remember something the screen does not show: a timer id, the last value, a WebSocket. Do not read or write refs **during** the render, only in effects and handlers. If the value should be **visible**, use state. Since React 19 `ref` is a normal **prop**, so `forwardRef` is no longer needed.",
      say: "A ref is a mutable box that survives renders and does not trigger them. I use it for DOM nodes and for values that are not shown, like timer ids. Anything visible belongs in state.",
      draw: k => `
        ${k.box('s', -460, -310, 450, 270, '', k.C.lblue)}${k.t('st', -235, -262, 'useState', 's36 m ns')}${k.box('sb', -380, -230, 290, 90, '', k.C.card, 10)}${k.seq('sv', -235, -168, ['3', '4'], 's48 m ns')}${k.t('sr', -235, -85, 'change it: render', 's32 ns cg')}
        ${k.box('r', 10, -310, 450, 270, '', k.C.lamber)}${k.t('rt', 235, -262, 'useRef', 's36 m ns')}${k.box('rb', 90, -230, 290, 90, '', k.C.focus, 10)}${k.seq('rv', 235, -168, ['3', '4'], 's48 m ns')}${k.t('rr', 235, -85, 'change it: silence', 's32 ns ct')}
        ${k.code('c', -460, -5, ['const input = useRef(null)', '<input ref={input} />', 'onClick: input.current.focus()'], 560, 28)}
        ${k.box('u', 130, -5, 330, 165, k.in(295, 45, 'timer id', 's30') + k.in(295, 90, 'WebSocket', 's30') + k.in(295, 135, 'last value', 's30'), k.C.lgreen)}
        ${k.t('t', 0, 215, 'do not read it while rendering', 's32 ct')}${k.t('e', 0, 290, 'can the user see it? state. if not: ref', 's36 cg')}`,
      anim: a => { a.pop('s', 0.4); a.fin('st', 0.6); a.pop('sb', 0.8); a.seq('sv', 0, 1); a.seq('sv', 1, 2); a.flash('s', 2.1, 'green', 3); a.fin('sr', 2.4); a.pop('r', 3.6); a.fin('rt', 3.8); a.pop('rb', 4); a.seq('rv', 0, 4.2); a.seq('rv', 1, 5.2); a.fin('rr', 5.6); a.pop('c', 6.6); a.hl('c', 2, 7.4, 28); a.pop('u', 7.8); a.fin('t', 8.8); a.fin('e', 9.6); }
    },
    {
      name: "memo", h2: "memo, useMemo and useCallback",
      simple: "You ask your friend for a long calculation. Next time with the same numbers he reads the answer from his note. But writing a note for \"2 + 2\" costs more than calculating it.",
      tech: "`React.memo(Row)` skips the render if all props are the **same** (`Object.is`). A new object or function in each render breaks it: `style={{...}}`, `onClick={() => ...}`. `useCallback` keeps the **function**, `useMemo` keeps a **value**: a slow calculation or a stable object. They only help together, and they cost memory and code. Since late 2025 the **React Compiler** is stable: it adds this memoization at build time, so you write far less by hand. The order: **measure** with the React Profiler, fix the structure, then memo.",
      say: "memo compares props by reference, so it needs stable functions and objects from useCallback and useMemo. I profile first. With the React Compiler most of this is automatic.",
      draw: k => `
        ${[['memo', 'skips a render', 'lblue'], ['useCallback', 'keeps a function', 'lgreen'], ['useMemo', 'keeps a value', 'lamber']].map(([n, d, c], i) => k.box('b' + i, -460 + i * 310, -315, 296, 120, k.in(-312 + i * 310, -265, n, 's34 m') + k.in(-312 + i * 310, -220, d, 's28 cd'), k.C[c])).join('')}
        ${k.box('p', -460, -160, 260, 170, k.in(-330, -115, 'parent', 's30') + k.in(-330, -65, 'onClick =', 's28 m') + k.in(-330, -25, '() => add(id)', 's26 m'), k.C.card)}${k.arrow('a', -190, -75, -90, -75, k.C.ink, 6)}${k.box('r', -80, -160, 240, 170, k.in(40, -115, 'memo(Row)', 's30 m') + k.in(40, -60, 'same function?', 's27 cd'), k.C.lblue)}${k.seq('rv', 40, -10, ['no: render', 'yes: skip'], 's32 ns')}
        ${k.t('t0', 320, -110, 'every render', 's28')}${k.t('t1', 320, -72, 'makes a new one', 's28 ct')}${k.t('t2', 320, -10, 'useCallback', 's30 m cg')}
        ${k.box('c', -460, 45, 920, 100, k.in(-240, 108, 'React Compiler', 's38') + k.in(200, 107, 'adds all this at build time', 's30 cd'), k.C.lpurple)}
        ${['measure', 'fix the structure', 'then memo'].map((s, i) => k.box('o' + i, -430 + i * 300, 175, 260, 70, k.in(-300 + i * 300, 221, (i + 1) + '. ' + s, 's28'), k.C.focus, 35)).join('')}
        ${k.t('e', 0, 305, 'a note for 2 + 2 is slower than 2 + 2', 's36 ct')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('b1', 1); a.pop('b2', 1.6); a.pop('p', 2.8); a.arr('a', 3.4, 0.2); a.pop('r', 3.6); a.seq('rv', 0, 4); a.fin('t0 t1', 4.3); a.fin('t2', 5.6); a.seq('rv', 1, 6); a.flash('r', 6, 'green', 1); a.pop('c', 7); a.pop('o0', 8); a.pop('o1', 8.4); a.pop('o2', 8.8); a.fin('e', 9.7); }
    },
    {
      name: "Where state lives", h2: "Where should the state live?",
      simple: "Your keys are in your pocket, the salt is on the family table, the weather comes from the radio. You do not write the weather in your diary and call it your own.",
      tech: "**1. Local**: `useState` as low as possible. **2. URL**: filters, tabs and page number, so a link can be shared. **3. Server state**: data that belongs to the server, with **TanStack Query**: cache, refetch, retries. It is **not** global state. **4. Global client state**: theme, cart, a player. **Zustand** or Redux Toolkit. **Context** is made to pass things down, not to manage fast changes: every reader renders when the value changes. So split it, or use a store with **selectors**. Long lists: render only the rows that are visible (**virtualization**), and load big parts with `lazy` and `Suspense`.",
      say: "I keep state local, put shareable state in the URL, server data in TanStack Query, and only true client-global state in a store. Context is for dependency passing, not for frequently changing data.",
      draw: k => `
        ${[['local', 'useState', 'open menu', 'lblue'], ['URL', '?page=2&sort=price', 'filters, tabs', 'lgreen'], ['server', 'TanStack Query', 'orders', 'focus'], ['global', 'Zustand, Redux', 'theme, cart', 'lpurple']].map(([n, t, d, c], i) => k.box('s' + i, -460, -315 + i * 92, 560, 78, k.in(-385, -266 + i * 92, n, 's34') + k.in(-190, -266 + i * 92, t, i === 1 ? 's22 m' : 's26 m') + k.in(25, -266 + i * 92, d, 's23 cd'), k.C[c], 12)).join('')}
        ${k.box('v', 140, -315, 320, 354, '', k.C.card)}${k.t('vt', 300, -275, '10,000 rows', 's30 ns')}${Array.from({ length: 6 }, (_, i) => k.box('r' + i, 165, -250 + i * 42, 270, 34, '', i > 1 && i < 5 ? k.C.lgreen : k.C.depth, 6)).join('')}${k.ring('w', 155, -174, 290, 134, k.C.terra, 6)}${k.t('vn', 300, 22, 'only these exist', 's25 ns cg')}
        ${k.box('c', -460, 75, 920, 90, k.in(-230, 131, 'Context', 's36') + k.in(170, 130, 'every reader renders again', 's30 ct'), k.C.lterra)}
        ${k.t('t', 0, 220, 'start at the top, go down only when you must', 's32 cd')}${k.t('e', 0, 295, 'server data is a cache, not your state', 's38 cg')}`,
      anim: a => { a.pop('s0', 0.4); a.pop('s1', 1.4); a.pop('s2', 2.4); a.pop('s3', 3.4); a.fin('t', 4.2); a.pop('c', 5.2); a.pop('v', 6.4); a.fin('vt', 6.6); a.pop('r0 r1 r2 r3 r4 r5', 6.8, 0.06); a.dim('r0 r1 r5', 7.6, 0.25); a.draw('w', 7.8, 0.5); a.fin('vn', 8.3); a.fin('e', 9.4); }
    }
  ],
  qa: [
    ["Why must hooks not be inside an if?", "React finds them by the order of the calls. A skipped hook shifts all the others."],
    ["When does the cleanup of an effect run?", "Before the effect runs again, and when the component goes away."],
    ["How do you avoid showing an old search result?", "Abort or ignore the old request in the cleanup, or use TanStack Query."],
    ["State or ref?", "State if the user can see it. A ref if a change should not render."],
    ["Why does memo often not work?", "A new object or function is created on each render, so the props are never the same."]
  ]
});

BE.chapter({
  n: 4, title: "Next.js: server and browser", lines: ["Next.js: server", "and browser"],
  topics: [["CSR, SSR, SSG", "server components", "hydration"], ["streaming", "caching", "actions, routing"]],
  example: "Running example: the product page of Billu's shop",
  blurb: "CSR, SSR, SSG and ISR, server and client components, hydration errors, streaming with Suspense, caching, and server actions.", lesson: "nextjs",
  covers: "client-side rendering, server-side rendering, static generation, incremental static regeneration, React Server Components, use client boundary, hydration and hydration mismatch, streaming, Suspense, loading.tsx, use cache, revalidateTag, revalidatePath, server actions, route handlers, proxy and middleware, App Router",
  intro: "The same React component can be drawn in three places: at build time, on the server for each visitor, or in the browser. Next.js is mostly about choosing the right place for each part.",
  points: ["Four ways to make a page", "What never reaches the browser", "Why the text jumps with a hydration error", "Send the shell first, the slow part later", "How a cached page becomes fresh again"],
  scenes: [
    {
      name: "Four ways", h2: "CSR, SSR, SSG and ISR",
      simple: "CSR: you get a box of parts and build the table at home. SSR: the shop builds it when you order. SSG: it already stands in the window. ISR: it stands in the window, and a new one is built every hour.",
      tech: "**CSR**: nearly empty HTML, JavaScript draws everything. Good behind a login, weak for the first load. **SSR**: HTML for **each request**, always fresh and personal, but the server must work each time. **SSG**: HTML at **build time**, served from the CDN: the fastest and cheapest. **ISR**: like SSG, but it is made again in the background after a time or on demand. The first visitor after that still gets the **old** page. In the App Router this is a choice per **part** of a page. Product text: static. Stock: dynamic. Cart: in the browser.",
      say: "I choose per part: static when it is the same for everybody, ISR when it changes sometimes, SSR when it depends on the request, and client rendering for highly interactive or private parts.",
      draw: k => `
        ${['build', 'request', 'browser'].map((s, i) => k.t('h' + i, 0 + i * 170, -290, s, 's30 cd')).join('')}
        ${[['SSG', [1, 0, 0], 'blog, docs', 'lgreen'], ['ISR', [1, 2, 0], 'products', 'lgreen'], ['SSR', [0, 1, 0], 'my orders', 'lamber'], ['CSR', [0, 0, 1], 'dashboard', 'lblue']].map(([n, on, d, c], r) => k.box('n' + r, -460, -265 + r * 94, 340, 80, k.in(-390, -213 + r * 94, n, 's34') + k.in(-240, -214 + r * 94, d, 's27 cd'), k.C[c], 12) + on.map((x, i) => k.box('c' + r + i, -70 + i * 170, -265 + r * 94, 140, 80, x ? k.in(0 + i * 170, -214 + r * 94, x > 1 ? 'again' : 'HTML', 's27') : '', x > 1 ? k.C.lgreen : x ? k.C.focus : k.C.card, 12)).join('')).join('')}
        
        ${k.box('m', -460, 130, 920, 90, k.in(-300, 186, 'one page:', 's30 cd') + k.in(-120, 186, 'text static', 's30') + k.in(110, 186, 'stock dynamic', 's30') + k.in(340, 186, 'cart client', 's30'), k.C.lpurple)}
        ${k.t('e', 0, 290, 'the same for everybody? make it static', 's38 cg')}`,
      anim: a => { a.fin('h0 h1 h2', 0.4); for (let r = 0; r < 4; r++) { a.pop('n' + r, 0.8 + r * 1.3); a.fin(`c${r}0 c${r}1 c${r}2`, 1.1 + r * 1.3); } a.pop('m', 6.6); a.fin('e', 8.2); }
    },
    {
      name: "Server components", h2: "Server and client components",
      simple: "The kitchen and the dining room. In the kitchen there are knives, prices and secrets. Guests get only the finished plate. Only what they must touch comes to the table: the salt, the bell.",
      tech: "In the App Router every component is a **Server Component** by default. It runs only on the server, can be `async`, read the database and use secrets, and its code is **not** in the bundle. It cannot use `useState`, effects or `onClick`. `\"use client\"` marks a **border**: this file and everything it imports goes to the browser. Client Components are also rendered on the server once, for the first HTML. Put the border as **low** as possible: a button, not the page. Props over the border must be **serialisable**. A server part can be passed as `children`.",
      say: "Server Components run only on the server and add no JavaScript. use client marks the boundary, and I keep it at the leaves. Client Components are still pre-rendered on the server for the first HTML.",
      draw: k => `
        ${k.box('s', -460, -315, 540, 380, '', k.C.lgreen)}${k.t('st', -190, -272, 'server', 's32 ns')}${k.box('p', -430, -245, 480, 70, k.in(-190, -200, 'Page: await db.product()', 's28 m'), k.C.card, 10)}
        ${k.box('t', -430, -155, 230, 80, k.in(-315, -104, 'Text', 's32'), k.C.card, 10)}${k.box('r', -180, -155, 230, 80, k.in(-65, -104, 'Reviews', 's32'), k.C.card, 10)}${k.box('b', -430, -45, 480, 84, '', k.C.focus, 10)}${k.t('bt', -190, 8, '"use client" Buy button', 's30 ns')}
        ${k.box('w', 130, -315, 330, 380, '', k.C.lblue)}${k.t('wt', 295, -272, 'browser', 's32 ns')}${k.t('w0', 295, -200, 'HTML of everything', 's28 ns')}${k.box('w1', 165, -140, 260, 90, k.in(295, -84, 'JS: only the button', 's25'), k.C.focus, 10)}${k.t('w2', 295, 0, 'no secrets', 's28 ns cg')}
        ${k.arrow('a', 86, -100, 158, -95, k.C.ink, 6)}
        ${[['database, keys', 'server', 'lgreen'], ['useState, onClick', 'client', 'focus'], ['border', 'as low as possible', 'lpurple']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 90, 296, 105, k.in(-312 + i * 310, 135, n, 's30') + k.in(-312 + i * 310, 176, d, 's28 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 270, 'only what you can touch goes to the browser', 's36 cg')}`,
      anim: a => { a.pop('s', 0.4); a.fin('st', 0.6); a.pop('p', 1); a.pop('t', 1.6); a.pop('r', 1.9); a.pop('b', 2.6); a.fin('bt', 2.8); a.pop('w', 3.8); a.fin('wt', 4); a.fin('w0', 4.3); a.arr('a', 5, 0.3); a.pop('w1', 5.3); a.fin('w2', 6); a.pop('k0', 7); a.pop('k1', 7.5); a.pop('k2', 8); a.fin('e', 9); }
    },
    {
      name: "Hydration", h2: "Hydration: a picture gets hands",
      simple: "First you get a photo of the shop: you can read everything, but no door opens. Then somebody comes and puts handles on the doors. If the photo and the real shop are different, he is confused.",
      tech: "The server sends HTML, so the page is **visible** at once. Then React loads, calls the components again and connects the events: **hydration**. Before that a click does nothing (or is played back later). React expects the **same** output. A **mismatch** comes from `Date.now()`, `Math.random()`, `window` or `localStorage` in the render, time zones, or a browser extension that changes the HTML. Fix: read such values in an **effect** after the start, or use `useSyncExternalStore` with a server value. `suppressHydrationWarning` only for one text, like a date.",
      say: "Hydration attaches React to server HTML and expects identical output. Mismatches come from time, randomness, window or localStorage during render, so I move those reads into an effect or useSyncExternalStore.",
      draw: k => `
        ${[['HTML', 'you can read', 'lblue'], ['JavaScript loads', 'clicks do nothing', 'lterra'], ['hydrated', 'you can click', 'lgreen']].map(([n, d, c], i) => k.box('s' + i, -460 + i * 310, -315, 296, 120, k.in(-312 + i * 310, -265, n, 's32') + k.in(-312 + i * 310, -219, d, 's28 cd'), k.C[c]) + (i ? k.arrow('a' + i, -172 + (i - 1) * 310, -255, -152 + (i - 1) * 310, -255, k.C.ink, 4, 13) : '')).join('')}
        ${k.box('l', -460, -160, 296, 150, k.in(-312, -118, 'server', 's28 cd') + k.in(-312, -55, '10:00', 's50 m'), k.C.lamber)}${k.box('r', 160, -160, 296, 150, k.in(308, -118, 'browser', 's28 cd') + k.in(308, -55, '15:30', 's50 m'), k.C.lamber)}${k.t('n', 0, -70, 'not the same!', 's34 ct')}${k.no('x', 0, -125, 30)}
        ${k.code('c', -460, 20, ['const [time, setTime] = useState(null)', 'useEffect(() => setTime(now()), [])   // browser only'], 920, 28)}
        ${['Date.now()', 'Math.random()', 'localStorage', 'window'].map((s, i) => k.pill('w' + i, -345 + i * 230, 180, s, k.C.lterra, 25, true)).join('')}
        ${k.t('e', 0, 280, 'the first picture must be the same on both sides', 's36 cg')}`,
      anim: a => { a.pop('s0', 0.4); a.arr('a1', 1.1, 0.2); a.pop('s1', 1.3); a.arr('a2', 2.1, 0.2); a.pop('s2', 2.3); a.pop('l', 3.6); a.pop('r', 4.1); a.fin('n', 4.8); a.pop('x', 5); a.shake('r', 5.2); a.pop('c', 6.2); a.hl('c', 1, 7, 28); a.pop('w0 w1 w2 w3', 7.8, 0.15); a.fin('e', 9.2); }
    },
    {
      name: "Streaming", h2: "Streaming: do not wait for the slowest",
      simple: "In a good restaurant bread and water come at once. The soup follows. Nobody sits at an empty table for 40 minutes because the roast is not ready.",
      tech: "Without streaming the slowest query holds the **whole** page. With **Suspense** the server sends the ready HTML at once, with a **fallback** for the slow part, and later more HTML in the **same** response. React puts it into the right place, even before all JavaScript is there. In Next.js: a `loading.tsx` for the route, or `<Suspense fallback={<Skeleton />}>` around one slow component. Give the fallback the **same size**, otherwise the page jumps (CLS). Start independent queries **together**, because `await` one after the other makes a **waterfall**.",
      say: "Streaming sends the shell immediately and fills Suspense boundaries as data arrives. I wrap only slow parts, give skeletons a fixed size, and start independent fetches in parallel to avoid waterfalls.",
      draw: k => `
        ${k.t('h0', -455, -285, 'without', 's30 st')}${k.box('w', -300, -315, 640, 54, k.in(20, -279, 'white page', 's26'), k.C.lterra, 8)}${k.box('w1', 346, -315, 110, 54, k.in(401, -279, 'all', 's26'), k.C.lgreen, 8)}
        ${k.t('h1', -455, -205, 'stream', 's30 st')}${k.box('s0', -300, -235, 110, 54, k.in(-245, -199, 'shell', 's26'), k.C.lgreen, 8)}${k.box('s1', -80, -235, 130, 54, k.in(-15, -199, 'product', 's25'), k.C.lgreen, 8)}${k.box('s2', 346, -235, 110, 54, k.in(401, -199, 'reviews', 's24'), k.C.lgreen, 8)}
        ${k.box('p', -460, -145, 420, 300, '', k.C.card)}${k.box('p0', -440, -128, 380, 46, k.in(-250, -96, 'menu', 's26'), k.C.lblue, 8)}${k.box('p1', -440, -70, 380, 90, k.in(-250, -18, 'product', 's30'), k.C.lblue, 8)}${k.box('p2', -440, 34, 380, 104, '', k.C.depth, 8)}${k.seq('pv', -250, 95, ['loading ...', 'reviews'], 's30 ns')}
        ${k.code('c', 0, -145, ['<Product />', '<Suspense', '  fallback={<Bones />}>', '  <Reviews />', '</Suspense>'], 460, 28)}
        ${k.t('q', 230, 145, 'the same size as the real thing', 's27 cd')}
        ${k.t('t', 0, 215, 'await a, then await b: a waterfall', 's32 ct')}${k.t('e', 0, 290, 'one slow part must not hold the page', 's38 cg')}`,
      anim: a => { a.fin('h0', 0.4); a.pop('w', 0.6); a.pop('w1', 2); a.fin('h1', 3); a.pop('s0', 3.2); a.pop('p', 3.4); a.pop('p0', 3.6); a.pop('p2', 3.8); a.seq('pv', 0, 3.9); a.pop('s1', 4.6); a.pop('p1', 4.8); a.pop('s2', 6.2); a.fill('p2', 6.4, 'lblue'); a.seq('pv', 1, 6.4); a.pop('c', 7.2); a.hl('c', 2, 7.8, 28); a.fin('q', 8); a.fin('t', 8.8); a.fin('e', 9.7); }
    },
    {
      name: "Caching", h2: "Caching, and making it fresh again",
      simple: "The baker puts bread in the window. A sign says \"new every hour\". When the recipe changes, he takes all bread with this name out at once.",
      tech: "The defaults changed. Up to version 14 `fetch` was cached by itself. Since **15** it is **not**: you choose. With **Cache Components** (version 16) you write `\"use cache\"` in a function or component, set a time with `cacheLife`, and a name with `cacheTag(\"menu\")`. After a change call `revalidateTag` or `updateTag`: everything with this name becomes fresh. `revalidatePath(\"/menu\")` does it for a page. Four places can hold old data: the request itself, the server's data cache, the static page, and the **router cache** in the browser. If you see old data, ask: which of them?",
      say: "Since Next.js 15 fetches are not cached by default. I opt in with use cache, a lifetime and tags, and invalidate by tag after a mutation. For stale data I check data cache, page cache and the client router cache.",
      draw: k => `
        ${k.code('c', -460, -315, ['async function menu() {', '  "use cache"', '  cacheTag("menu")', '  return db.menu.findMany()', '}'], 480, 27)}
        ${k.box('w', 60, -315, 400, 235, k.in(260, -270, 'cache', 's30 cd'), k.C.lgreen)}${k.box('w0', 85, -245, 165, 74, k.in(167, -199, 'menu', 's30 m'), k.C.focus, 10)}${k.box('w1', 270, -245, 165, 74, k.in(352, -199, 'price', 's30 m'), k.C.focus, 10)}${k.seq('wv', 260, -115, ['a hit: 5 ms', 'updateTag("menu")', 'fresh again'], 's30 ns')}
        ${[['14', 'cached by itself', 'lterra'], ['15', 'you choose', 'lgreen'], ['16', '"use cache"', 'lgreen']].map(([n, d, c], i) => k.box('v' + i, -460 + i * 310, -50, 296, 100, k.in(-410 + i * 310, 12, n, 's40 m') + k.in(-270 + i * 310, 10, d, 's27'), k.C[c])).join('')}
        ${k.t('h', 0, 100, 'old data on the screen? look here:', 's32')}
        ${['data cache', 'static page', 'CDN', 'router cache'].map((s, i) => k.box('p' + i, -460 + i * 232, 125, 220, 80, k.in(-350 + i * 232, 175, s, 's30'), k.C.lamber, 40)).join('')}
        ${k.t('e', 0, 285, 'name it with a tag, then throw it out by name', 's36 cg')}`,
      anim: a => { a.pop('c', 0.4); a.pop('w', 1.2); a.hl('c', 1, 1.8, 27); a.pop('w0 w1', 2.2, 0.15); a.seq('wv', 0, 2.8); a.hl('c', 2, 3.8, 27); a.seq('wv', 1, 4.2); a.dim('w0', 4.4, 0.15); a.seq('wv', 2, 5.4); a.fin('w0', 5.4); a.bump('w0', 5.6); a.pop('v0', 6.4); a.pop('v1', 6.8); a.pop('v2', 7.2); a.fin('h', 8); a.pop('p0 p1 p2 p3', 8.3, 0.15); a.fin('e', 9.6); }
    },
    {
      name: "Actions, routing", h2: "Server actions and the folder rules",
      simple: "You press a button in the room, and a bell rings in the kitchen. You do not see the cable. But the cook still checks who rang and what he wants.",
      tech: "A **Server Action** is an `async` function with `\"use server\"`. A form or a click can call it, and Next.js makes the request. It is a **public endpoint**: check the login and the input inside it, always. Then `revalidatePath`. For other clients (a mobile app, a webhook) use a **Route Handler**: `route.ts`. The folders make the routes: `page`, `layout` (stays when you navigate), `loading`, `error`, `[id]`, `(group)`. Code before each request, such as redirects or languages, lives in `middleware.ts`, since version 16 called `proxy.ts`. Do not put the only login check there.",
      say: "Server Actions are RPC-style mutations, but they are public endpoints, so I authorise and validate inside. External clients use route handlers. The proxy or middleware is for redirects, not the only place for auth.",
      draw: k => `
        ${k.sym('u', 'user', -400, -240, 60, 72, '')}${k.box('b', -330, -280, 170, 80, k.in(-245, -229, 'Buy', 's34'), k.C.focus, 40)}${k.arrow('a', -152, -240, -60, -240, k.C.ink, 6)}
        ${k.code('c', -50, -315, ['"use server"', 'const user = await auth()', 'const data = Input.parse(form)', 'await db.order.create(data)', 'revalidatePath("/orders")'], 510, 27)}
        ${['who?', 'valid?', 'save', 'fresh'].map((s, i) => k.pill('k' + i, -390 + (i % 2) * 160, -120 + ((i / 2) | 0) * 65, s, [k.C.lterra, k.C.lamber, k.C.lgreen, k.C.lblue][i], 28)).join('')}
        ${[['page', 'the screen'], ['layout', 'stays'], ['loading', 'while waiting'], ['error', 'if it breaks'], ['route', 'for other apps'], ['proxy', 'comes first']].map(([n, d], i) => k.box('f' + i, -460 + (i % 3) * 310, 20 + ((i / 3) | 0) * 100, 296, 84, k.in(-385 + (i % 3) * 310, 72 + ((i / 3) | 0) * 100, n, 's30 m') + k.in(-240 + (i % 3) * 310, 72 + ((i / 3) | 0) * 100, d, 's22 cd'), k.C.lblue, 12)).join('')}
        ${k.t('e', 0, 290, 'an action is a public door: check who comes in', 's36 ct')}`,
      anim: a => { a.pop('u b', 0.4, 0.2); a.arr('a', 1.2, 0.3); a.pop('c', 1.5); a.hl('c', 1, 2.4, 27); a.pop('k0', 2.6); a.hl('c', 2, 3.2, 27); a.pop('k1', 3.4); a.hl('c', 3, 4, 27); a.pop('k2', 4.2); a.hl('c', 4, 4.8, 27); a.pop('k3', 5); a.pop('f0 f1 f2 f3 f4 f5', 6.2, 0.3); a.fin('e', 9.2); }
    }
  ],
  qa: [
    ["SSG or SSR for a blog post?", "SSG, or ISR if it changes sometimes. It is the same for everybody."],
    ["Is a Client Component rendered on the server too?", "Yes, once for the first HTML. Then it is hydrated in the browser."],
    ["Name two causes of a hydration mismatch.", "Time or random values in the render, and reading window or localStorage."],
    ["What does Suspense do on the server?", "It lets the server send the rest of the page first and stream the slow part later."],
    ["Is a Server Action safe by itself?", "No. It is a public endpoint. Check the user and the input inside."]
  ]
});

BE.chapter({
  n: 5, title: "Fast pages", lines: ["Fast", "pages"],
  topics: [["Core Web Vitals", "LCP", "INP"], ["CLS", "smaller bundles", "lab and field"]],
  example: "Running example: the slow home page of Billu's shop",
  blurb: "LCP, INP and CLS with their limits, how to fix each one, smaller bundles, and the difference between lab and field data.", lesson: "web",
  covers: "Core Web Vitals, LCP, INP, CLS and their thresholds, image optimisation, preload and fetchpriority, font-display, long tasks, layout shift, code splitting, tree shaking, bundle analysis, caching, compression, Lighthouse, field data and CrUX, performance budget",
  intro: "\"The page is slow. What do you do?\" Do not answer with a list of tricks. First say what slow means: late to appear, late to react, or jumping around. Each one has its own number and its own fix.",
  points: ["Three numbers that Google measures", "Where the time before the big picture goes", "Why a click feels like glue", "Why you clicked on the wrong button", "What is hidden in your bundle"],
  scenes: [
    {
      name: "Three numbers", h2: "Three numbers: LCP, INP, CLS",
      simple: "In a restaurant: how long until the food is on the table (LCP), how quickly the waiter reacts when you raise your hand (INP), and does somebody move the table while you eat (CLS).",
      tech: "**LCP** (largest contentful paint): when the biggest picture or text is visible. Good: **2.5 s** or less. **INP** (interaction to next paint): how long from a click to the next picture, nearly the worst one of the visit. Good: **200 ms**. It replaced FID in 2024. **CLS** (cumulative layout shift): how much the content jumps. Good: **0.1**. Google looks at **real users** and takes the **75th percentile**: three of four visits must be good. Other useful numbers: **TTFB** (first byte, under 0.8 s) and **FCP** (first content).",
      say: "Core Web Vitals are LCP under 2.5 seconds, INP under 200 milliseconds and CLS under 0.1, measured at the 75th percentile of real visits.",
      draw: k => `
        ${[['LCP', 'is it there?', '2.5 s', '4 s', 'lblue'], ['INP', 'does it react?', '200 ms', '500 ms', 'lamber'], ['CLS', 'does it stay?', '0.1', '0.25', 'lpurple']].map(([n, q, g, b, c], i) => k.box('n' + i, -460, -310 + i * 125, 260, 105, k.in(-330, -262 + i * 125, n, 's42') + k.in(-330, -222 + i * 125, q, 's27 cd'), k.C[c]) + k.box('g' + i, -180, -290 + i * 125, 250, 64, k.in(-55, -249 + i * 125, 'good: ' + g, 's27'), k.C.lgreen, 8) + k.box('m' + i, 76, -290 + i * 125, 180, 64, '', k.C.focus, 8) + k.box('b' + i, 262, -290 + i * 125, 198, 64, k.in(361, -249 + i * 125, 'bad: ' + b, 's27'), k.C.lterra, 8)).join('')}
        ${Array.from({ length: 4 }, (_, i) => k.sym('u' + i, 'user', -390 + i * 90, 120, 56, 68, '')).join('')}${k.t('p', 180, 110, 'three of four visits', 's34')}${k.t('p2', 180, 152, 'must be good (p75)', 's30 cd')}
        ${k.t('e', 0, 250, 'real visitors count, not your fast laptop', 's38 cg')}`,
      anim: a => { for (let i = 0; i < 3; i++) { const t = 0.4 + i * 1.8; a.pop('n' + i, t); a.pop('g' + i, t + 0.5); a.pop('m' + i, t + 0.8); a.pop('b' + i, t + 1); } a.pop('u0 u1 u2 u3', 6, 0.12); a.fin('p p2', 6.8); a.dim('u3', 7, 0.25); a.fin('e', 8.4); }
    },
    {
      name: "LCP", h2: "LCP: the big picture comes late",
      simple: "The guest waits for the main dish. Where does the time go? The kitchen started late, or nobody told them, or the pot is too big, or the plate stands on the counter and nobody brings it.",
      tech: "Four parts. **1. TTFB**: a slow server. Use a CDN, a cache, streaming. **2. Load delay**: the browser **finds** the image too late, for example in CSS or set by JavaScript. Put it as `<img>` into the HTML, add `fetchpriority=\"high\"` and **never** `loading=\"lazy\"` on it. **3. Load time**: the file is too big. AVIF or WebP, the right size with `srcset`. **4. Render delay**: CSS or JavaScript blocks. In Next.js `<Image>` with `preload` (before version 16 `priority`) does most of this. **Fonts**: `font-display: swap`, own files, only the letters you need.",
      say: "I split LCP into TTFB, load delay, load time and render delay. The usual fix is to make the hero image discoverable in the HTML, give it high priority, never lazy-load it, and serve AVIF at the right size.",
      draw: k => `
        ${[['TTFB', 190, 'lblue', 'CDN, cache'], ['found late', 260, 'lterra', 'img in the HTML'], ['loads', 260, 'lamber', 'AVIF, right size'], ['blocked', 200, 'lpurple', 'less CSS, JS']].reduce((r, [n, w, c, f], i) => { r.h += k.box('b' + i, r.x, -300, w - 6, 84, k.in(r.x + w / 2 - 3, -248, n, 's29'), k.C[c], 8) + k.t('f' + i, r.x + w / 2 - 3, -180, f, 's25 cg'); r.x += w; return r; }, { x: -455, h: '' }).h}
        ${k.box('i', -460, -130, 400, 230, '', k.C.card)}${k.box('hero', -440, -110, 360, 150, k.in(-260, -25, 'biggest picture', 's30'), k.C.lgreen, 10)}${k.box('tx', -440, 52, 250, 30, '', k.C.depth, 8)}
        ${k.code('c', -30, -130, ['<img src="hero.avif"', '  width="1200" height="600"', '  fetchpriority="high"', '/>'], 490, 28)}${k.ok('o', 450, -130, 28)}
        ${k.t('n', 215, 120, 'loading="lazy" here? never', 's28 m ct')}
        ${k.t('t', 0, 195, 'an image in CSS is found late', 's34 ct')}${k.t('e', 0, 275, 'the browser must see it in the first HTML', 's38 cg')}`,
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('b' + i, 0.4 + i * 1); a.fin('f' + i, 0.9 + i * 1); } a.pop('i', 4.6); a.pop('hero', 5); a.pop('tx', 5.2); a.pop('c', 6); a.hl('c', 2, 6.8, 28); a.pop('o', 7.2); a.fin('n', 7.8); a.fin('t', 8.6); a.fin('e', 9.5); }
    },
    {
      name: "INP", h2: "INP: the click feels like glue",
      simple: "You press the bell. The waiter hears it, but first he finishes counting 500 spoons. He is not slow, he is busy with something that could wait.",
      tech: "The time has three parts. **Input delay**: another long task is running. **Processing**: your handler does too much. **Presentation**: the new picture is expensive, for example 5,000 changed nodes. Fixes: show the change **first** and do the rest later: `await scheduler.yield()`. Use `startTransition` for heavy React updates. Render fewer rows. Move calculations to a **worker**. And look at **third-party** scripts: chat widgets and tag managers are often the longest tasks on the page. Measure on a middle-class phone: it is about **4 times** slower than your laptop.",
      say: "INP is input delay plus processing plus presentation delay. I give visual feedback first, yield before the heavy part, use transitions, virtualise long lists and check third-party scripts.",
      draw: k => `
        ${[['waits', 'another task runs', 270, 'lterra'], ['handler', 'does too much', 330, 'lamber'], ['new picture', 'too many nodes', 310, 'lpurple']].reduce((r, [n, d, w, c], i) => { r.h += k.box('b' + i, r.x, -290, w - 8, 110, k.in(r.x + w / 2 - 4, -242, n, 's32') + k.in(r.x + w / 2 - 4, -202, d, 's25 cd'), k.C[c], 10); r.x += w; return r; }, { x: -455, h: '' }).h}${k.ptr('c0', -455, -290, 'click', true, k.C.terra)}${k.ptr('c1', 447, -290, 'you see it', true, k.C.green)}
        ${k.code('q', -460, -130, ['button.onclick = async () => {', '  showSpinner()               // first the answer', '  await scheduler.yield()     // let it paint', '  buildReport()               // then the work', '}'], 920, 28)}
        ${[['startTransition', 'lblue'], ['fewer rows', 'lblue'], ['worker', 'lblue'], ['chat widgets', 'lterra']].map(([s, c], i) => k.box('f' + i, -460 + i * 232, 145, 220, 76, k.in(-350 + i * 232, 193, s, i ? 's29' : 's21 m'), k.C[c], 38)).join('')}
        ${k.t('e', 0, 295, 'answer first, work later', 's40 cg')}`,
      anim: a => { a.fin('c0', 0.4); a.pop('b0', 0.8); a.pop('b1', 1.7); a.pop('b2', 2.6); a.fin('c1', 3.4); a.pop('q', 4.4); a.hl('q', 1, 5.2, 28); a.hl('q', 2, 6, 28); a.hl('q', 3, 6.8, 28); a.pop('f0', 7.6); a.pop('f1', 7.9); a.pop('f2', 8.2); a.pop('f3', 8.6); a.fin('e', 9.6); }
    },
    {
      name: "CLS", h2: "CLS: do not move the table",
      simple: "You want to press \"Cancel\". In this moment an advert appears above, everything slides down, and you press \"Buy\". That is a layout shift.",
      tech: "The score is how much of the screen moves, times how far. Causes: images without **size**, adverts and banners that push content, a font that changes the width of the text, content that is put in above. Fixes: always set `width` and `height` or `aspect-ratio`, **reserve** the space for late content, put new messages **over** the page, not into it, and use a fallback font with nearly the same size (`size-adjust`, `next/font` does this). Shifts within **500 ms** after a click do not count. Animate with `transform`, never with `top`.",
      say: "I reserve space for everything that arrives late: width and height on images, fixed slots for ads, skeletons with the final size. Shifts caused by a user action within half a second are not counted.",
      draw: k => `
        ${k.box('p', -460, -315, 300, 400, '', k.C.card)}${k.box('t0', -440, -295, 260, 60, k.in(-310, -255, 'text', 's28'), k.C.lblue, 8)}${k.box('ad', -440, -222, 260, 66, k.in(-310, -180, 'advert', 's30'), k.C.lterra, 8)}${k.box('b0', -440, -222, 260, 64, k.in(-325, -180, 'Buy', 's30'), k.C.focus, 32)}${k.box('b1', -440, -145, 260, 64, k.in(-325, -103, 'Cancel', 's30'), k.C.lgreen, 32)}
        ${k.dot('hand', -215, 60, k.C.ink, 16)}${k.t('ht', -325, 52, 'you hit Buy', 's27 ns ct')}
        ${[['image', 'width, height'], ['advert', 'a fixed place'], ['font', 'next/font'], ['message', 'over the page']].map(([n, d], i) => k.box('k' + i, -120, -315 + i * 102, 580, 86, k.in(10, -261 + i * 102, n, 's32') + k.in(265, -261 + i * 102, d, 's30 cg'), k.C.lgreen, 12)).join('')}
        ${k.code('c', -460, 125, ['img { width: 100%; height: auto; aspect-ratio: 2 / 1 }'], 920, 26)}
        ${k.t('e', 0, 265, 'keep the place free for everything that comes late', 's36 cg')}`,
      anim: a => { a.pop('p', 0.4); a.pop('t0', 0.7); a.pop('b0', 1); a.pop('b1', 1.2); a.pop('hand', 1.8); a.mv('hand', 2, 0, -172, 0.9); a.pop('ad', 3); a.mv('b0 b1', 3, 0, 77, 0.2); a.fin('ht', 3.8); for (let i = 0; i < 4; i++) a.pop('k' + i, 4.8 + i * 0.8); a.pop('c', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "Bundles", h2: "What is hidden in the bundle?",
      simple: "You go on a weekend trip with three suitcases. Open them: a winter coat, a second pair of skis, a book you have read. Leave them at home, or send them later.",
      tech: "Each kB of JavaScript costs three times: loading, **parsing** and running. **Look** first: a bundle analyzer. Typical finds: a date library with all languages, an icon pack with 2,000 icons, a chart that only one page needs, the same package in two versions. Fix: **code splitting** with `import()` or `next/dynamic`, import only what you use, a smaller library, and Server Components: their code is not sent at all. On the network: **Brotli**, long caching for files with a hash, HTTP/2 or 3. Set a **budget** in the CI, or it grows back.",
      say: "I open the bundle analyzer, split rarely used parts with dynamic import, replace heavy libraries and keep a size budget in CI. JavaScript is the most expensive byte, because it must also be parsed and executed.",
      draw: k => `
        ${k.t('h0', -235, -285, 'before: 480 kB', 's34 ct')}${k.box('o', -460, -260, 450, 250, '', k.C.card)}${[['charts', 0, 0, 200, 150, 'lterra'], ['dates', 206, 0, 120, 150, 'lamber'], ['icons', 332, 0, 98, 150, 'lterra'], ['React', 0, 156, 180, 74, 'lblue'], ['your code', 186, 156, 244, 74, 'lgreen']].map(([n, x, y, w, h, c], i) => k.box('p' + i, -450 + x, -250 + y, w, h, k.in(-450 + x + w / 2, -250 + y + h / 2 + 10, n, 's27'), k.C[c], 6)).join('')}
        ${k.t('h1', 235, -285, 'after: 190 kB', 's34 cg')}${k.box('n', 10, -260, 450, 110, '', k.C.card)}${k.box('n0', 20, -250, 180, 90, k.in(110, -196, 'React', 's27'), k.C.lblue, 6)}${k.box('n1', 206, -250, 244, 90, k.in(328, -196, 'your code', 's27'), k.C.lgreen, 6)}
        ${k.box('l', 10, -125, 450, 115, k.in(235, -78, 'charts: only when you open it', 's27') + k.in(235, -36, 'import("./chart")', 's30 m'), k.C.lpurple)}
        ${[['load', 'lblue'], ['parse', 'lamber'], ['run', 'lterra']].map(([s, c], i) => k.box('c' + i, -430 + i * 300, 30, 260, 76, k.in(-300 + i * 300, 79, s, 's34'), k.C[c], 38)).join('')}${k.t('ct', 0, 150, 'every kB of JavaScript costs three times', 's32')}
        ${k.t('t', 0, 220, 'a budget in the CI, or it grows back', 's32 ca')}${k.t('e', 0, 295, 'look inside before you optimise', 's38 cg')}`,
      anim: a => { a.fin('h0', 0.4); a.pop('o', 0.6); a.pop('p0 p1 p2 p3 p4', 0.9, 0.15); a.flash('p0 p1 p2', 2.4, 'terra', 3); a.fin('h1', 3.6); a.pop('n', 3.8); a.pop('n0 n1', 4.1, 0.1); a.pop('l', 5); a.pop('c0', 6.2); a.pop('c1', 6.6); a.pop('c2', 7); a.fin('ct', 7.4); a.fin('t', 8.4); a.fin('e', 9.3); }
    },
    {
      name: "Lab and field", h2: "Lab data and field data",
      simple: "A car test on an empty track is good for comparing two engines. But if you want to know how people really get to work, ask the people in the traffic.",
      tech: "**Lab**: Lighthouse, WebPageTest. One device, one network, the same each time. Good for finding causes and for the CI. It cannot measure INP well, because nobody clicks. **Field** (RUM): real visits. The **Chrome UX Report**, the `web-vitals` library, Vercel Speed Insights. Good for the truth: which page, which country, which phone. So: field tells you **where** it hurts, lab tells you **why**. The way to work: pick the worst page with much traffic, find the reason in the Performance panel, change **one** thing, and compare p75 after a week.",
      say: "Field data shows where real users suffer, lab data shows why. I pick the worst high-traffic page from RUM, reproduce it with throttling, change one thing, and verify at p75.",
      draw: k => `
        ${k.box('l', -460, -310, 450, 220, k.in(-235, -260, 'lab', 's42') + k.in(-235, -205, 'Lighthouse', 's30 cd') + k.in(-235, -160, 'always the same', 's30') + k.in(-235, -115, 'tells you why', 's32 cg'), k.C.lblue)}${k.box('f', 10, -310, 450, 220, k.in(235, -260, 'field', 's42') + k.in(235, -205, 'real visits', 's30 cd') + k.in(235, -160, 'old phones, bad network', 's30') + k.in(235, -115, 'tells you where', 's32 cg'), k.C.lgreen)}
        ${['worst page', 'find the reason', 'change one thing', 'compare p75'].map((s, i) => k.box('s' + i, -460 + i * 232, -50, 214, 90, k.in(-353 + i * 232, 6, s, 's25'), k.C.focus, 14) + (i ? k.arrow('a' + i, -248 + (i - 1) * 232, -5, -232 + (i - 1) * 232, -5, k.C.ink, 4, 12) : '')).join('')}${k.path('b', 'M343,48 C300,120 -300,120 -353,50', k.C.ink, 5)}
        ${k.box('w', -330, 145, 660, 80, k.in(0, 197, 'Lighthouse 100, and users still wait', 's34 ct'), k.C.lterra, 14)}
        ${k.t('e', 0, 295, 'a score is a hint, the visitor is the truth', 's36 cg')}`,
      anim: a => { a.pop('l', 0.4); a.pop('f', 1.8); for (let i = 0; i < 4; i++) { if (i) a.arr('a' + i, 3.4 + i * 0.9, 0.2); a.pop('s' + i, 3.6 + i * 0.9); } a.draw('b', 7.2, 0.7); a.pop('w', 8.2); a.fin('e', 9.4); }
    }
  ],
  qa: [
    ["What are good values for LCP, INP and CLS?", "2.5 seconds, 200 milliseconds and 0.1, at the 75th percentile."],
    ["Should the hero image be lazy?", "No. It must be in the first HTML with a high priority."],
    ["What are the three parts of INP?", "Input delay, processing in the handler, and drawing the new picture."],
    ["How do you stop layout shift from images?", "Set width and height or an aspect ratio, so the place is reserved."],
    ["Lab or field data?", "Field shows where real users suffer. Lab helps to find out why."]
  ]
});

BE.chapter({
  n: 6, title: "The frontend design round", lines: ["The frontend", "design round"],
  topics: [["the plan", "autocomplete", "news feed"], ["live chat", "security", "for everybody"]],
  example: "Running example: 45 minutes with an interviewer",
  blurb: "A plan for the round, then autocomplete, an endless feed, a live chat, security in the browser, and accessibility.", lesson: "web",
  covers: "frontend system design interview, requirements, architecture, data model, API, optimisation, autocomplete with debounce, caching and race conditions, infinite feed with cursor pagination and virtualization, optimistic updates, chat with WebSocket, offline and reconnect, XSS, CSRF, CSP, accessibility, keyboard and ARIA",
  intro: "\"Design the search box of a shop.\" It sounds small, and that is the point. They want to see how many real problems you notice in a small thing.",
  points: ["Five steps that fill 45 minutes", "What a good search box does", "A feed that never ends and stays quick", "A chat when the train goes into a tunnel", "Three attacks and their answers"],
  scenes: [
    {
      name: "The plan", h2: "Five steps for any question",
      simple: "A cook who gets an unknown dish does not start to fry. He asks who eats, looks at the kitchen, writes the list, and only then he lights the fire. At the end he says what he would do better.",
      tech: "**1. Requirements** (5 min): who, which device, what is **out** of scope. Offline? Languages? **2. Architecture** (10): draw the parts: view, state, API layer, server. **3. Data** (5): which data, and where it lives (server cache, local, URL). **4. Interface** (10): the props of the component and the API calls, with real names. **5. Deep dive** (15): performance, errors, accessibility, security. Say the **trade-off** aloud: \"cursor pagination, because new posts arrive all the time\". Let the interviewer choose which part goes deep.",
      say: "I go through requirements, architecture, data model, interface, and then optimisations. I state what is out of scope, and I give a reason for each decision.",
      draw: k => `
        ${[['ask', 5, 'lamber'], ['draw', 10, 'lblue'], ['data', 5, 'lgreen'], ['interface', 10, 'lblue'], ['deep dive', 15, 'lpurple']].reduce((r, [s, m, c], i) => { const w = m * 20.4; r.h += k.box('b' + i, r.x, -310, w - 8, 110, k.in(r.x + w / 2 - 4, -262, s, m > 5 ? 's32' : 's27') + k.in(r.x + w / 2 - 4, -222, m + ' min', 's25 cd'), k.C[c], 12); r.x += w; return r; }, { x: -459, h: '' }).h}
        ${[['view', -340, -90, 'lblue'], ['state', -110, -90, 'lamber'], ['API layer', 130, -90, 'lgreen'], ['server', 360, -90, 'lpurple']].map(([s, x, y, c], i) => k.box('v' + i, x - 95, y - 45, 190, 90, k.in(x, y + 11, s, 's32'), k.C[c]) + (i ? k.arrow('a' + i, x - 135, y, x - 102, y) : '')).join('')}
        ${[['offline?', 'who, what, how many'], ['<Search onPick />', 'names and props'], ['GET /search?q=', 'and its answer']].map(([n, d], i) => k.box('q' + i, -460 + i * 310, 20, 296, 110, k.in(-312 + i * 310, 66, n, 's27 m') + k.in(-312 + i * 310, 108, d, 's26 cd'), k.C.card)).join('')}
        ${k.box('w', -460, 160, 920, 80, k.in(0, 212, '"cursor pagination, because new posts arrive all the time"', 's30'), k.C.focus, 14)}
        ${k.t('e', 0, 305, 'every decision with a because', 's38 cg')}`,
      anim: a => { for (let i = 0; i < 5; i++) a.pop('b' + i, 0.4 + i * 0.6); a.pop('v0', 3.8); a.arr('a1', 4.1, 0.2); a.pop('v1', 4.2); a.arr('a2', 4.5, 0.2); a.pop('v2', 4.6); a.arr('a3', 4.9, 0.2); a.pop('v3', 5); a.pop('q0', 6); a.pop('q1', 6.5); a.pop('q2', 7); a.pop('w', 8); a.fin('e', 9.2); }
    },
    {
      name: "Autocomplete", h2: "Design a search box",
      simple: "A good shop assistant does not jump at your first letter. He waits until you take a breath, remembers what you asked a minute ago, and never answers your old question.",
      tech: "The path of a key press: **debounce** 200 to 300 ms, minimum length, look into the **cache** (`Map` by query), then the request with an **AbortController**, so that an old answer never wins. Limit to about 10 results. The states: empty, loading, results, **nothing found**, error. **Keyboard**: arrows, Enter, Escape. Accessibility: `role=\"combobox\"`, `aria-expanded`, `aria-activedescendant`. Show matching letters without `innerHTML`. Later: popular searches before typing, recent ones in `localStorage`, results from a **trie** or a search engine on the server.",
      say: "Debounce, check the cache, abort outdated requests, cap the results, and handle empty and error states. Then keyboard support with the combobox pattern, and safe highlighting without innerHTML.",
      draw: k => `
        ${k.box('i', -460, -310, 380, 74, k.in(-370, -262, 'phon', 's36 m'), k.C.card, 37)}${k.box('l', -460, -225, 380, 210, '', k.C.card)}${['phone', 'phone case', 'headphones'].map((s, i) => k.box('r' + i, -446, -212 + i * 64, 352, 54, k.in(-300, -175 + i * 64, s, 's28'), i === 1 ? k.C.focus : k.C.lblue, 8)).join('')}
        ${[['debounce', '250 ms', 'lamber'], ['cache?', 'yes: show it', 'lgreen'], ['fetch', 'abort the old one', 'lblue'], ['show', 'at most 10', 'lgreen']].map(([n, d, c], i) => k.box('s' + i, -30 + (i % 2) * 250, -310 + ((i / 2) | 0) * 150, 235, 120, k.in(87 + (i % 2) * 250, -258 + ((i / 2) | 0) * 150, n, 's34') + k.in(87 + (i % 2) * 250, -214 + ((i / 2) | 0) * 150, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('h', 0, 40, 'five states, not one', 's32')}${['empty', 'loading', 'results', 'nothing', 'error'].map((s, i) => k.pill('p' + i, -360 + i * 180, 90, s, [k.C.card, k.C.lamber, k.C.lgreen, k.C.lblue, k.C.lterra][i], 28)).join('')}
        ${k.box('k', -460, 140, 920, 90, k.in(-240, 196, '↑  ↓  Enter  Esc', 's34 m') + k.in(220, 195, 'role="combobox"', 's32 m'), k.C.lpurple)}
        ${k.t('e', 0, 300, 'the old answer must never win', 's38 cg')}`,
      anim: a => { a.pop('i', 0.4); a.pop('s0', 1.2); a.pop('s1', 2); a.pop('s2', 2.8); a.pop('s3', 3.6); a.pop('l', 4); a.pop('r0 r1 r2', 4.2, 0.12); a.fin('h', 5.4); a.pop('p0 p1 p2 p3 p4', 5.6, 0.15); a.pop('k', 7.2); a.fin('e', 8.8); }
    },
    {
      name: "Endless feed", h2: "Design a feed that never ends",
      simple: "A long paper roll with news. You cannot hang the whole roll on the wall. So you show only a window, and when you come near the end, somebody already brings the next metre.",
      tech: "**Cursor**, not page numbers: new posts at the top would move everything and show items twice. Load the next part **before** the end, with an `IntersectionObserver` on a marker. After some hundred posts use **virtualization**, or `content-visibility`. Images: fixed size and `loading=\"lazy\"`. A like is **optimistic**: change it at once, send it, and take it back on an error. Keep posts **normalised** by id, so a like is right everywhere. New posts: do not push the page down, show a button \"3 new posts\". Keep the scroll position when the user comes back.",
      say: "Cursor pagination, prefetch with IntersectionObserver, virtualise long lists, reserve image space, optimistic likes with rollback, normalised entities, and restore scroll on back navigation.",
      draw: k => `
        ${k.box('f', -460, -315, 260, 460, '', k.C.card)}${Array.from({ length: 6 }, (_, i) => k.box('p' + i, -440, -300 + i * 74, 220, 62, '', k.C.lblue, 8)).join('')}${k.ring('w', -452, -230, 244, 226, k.C.green, 7)}${k.t('wt', -112, -110, 'the window', 's28 cg')}${k.line('m', -452, 72, -208, 72, k.C.terra, 6, true)}${k.t('mt', -80, 80, 'near the end: load', 's27 ct')}
        ${[['?cursor=p81', 'not ?page=5', 'lgreen'], ['like: at once', 'take it back on error', 'lamber'], ['"3 new posts"', 'do not push the page', 'lblue'], ['scroll place', 'is there after Back', 'lpurple']].map(([n, d, c], i) => k.box('k' + i, 40, -315 + i * 105, 420, 90, k.in(250, -274 + i * 105, n, i ? 's30' : 's30 m') + k.in(250, -238 + i * 105, d, 's26 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 195, 'page numbers: a new post, and you see one twice', 's32 ct')}${k.t('e', 0, 275, '10,000 posts in the data, 12 in the DOM', 's38 cg')}`,
      anim: a => { a.pop('f', 0.4); a.pop('p0 p1 p2 p3 p4 p5', 0.7, 0.08); a.draw('w', 1.6, 0.5); a.fin('wt', 2); a.dim('p0 p4 p5', 2.2, 0.35); a.show('m', 3.2); a.fin('mt', 3.4); a.pop('k0', 4.4); a.pop('k1', 5.2); a.pop('k2', 6); a.pop('k3', 6.8); a.fin('t', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Live chat", h2: "Design a chat",
      simple: "You speak on the phone in the train. In the tunnel the line breaks. You go on writing your notes, and when the line is back, you say everything that is missing, once, in the right order.",
      tech: "**WebSocket** for both directions. **SSE** if only the server talks (notifications, AI answers). Each message gets an **id from the client**, so a retry does not create a second one. States of a message: sending, sent, delivered, failed. When the line breaks: a **queue** in IndexedDB, reconnect with **exponential backoff and jitter**, then ask \"what is new since number 81?\". The order comes from the **server**, not from the clock of the phone. Many tabs: one connection with a `SharedWorker` or `BroadcastChannel`. Scroll down only if the user is already at the bottom.",
      say: "WebSocket with client-generated ids for idempotent retries, an offline queue, backoff with jitter, and a sync from the last sequence number after reconnect. The server decides the order.",
      draw: k => `
        ${k.sym('a', 'phone', -400, -200, 80, 130, 'you', 's28')}${k.sym('s', 'server', 0, -200, 90, 126, 'server', 's28')}${k.sym('b', 'phone', 400, -200, 80, 130, 'Ravi', 's28')}
        ${k.line('l0', -345, -200, -60, -200, k.C.green, 7)}${k.line('l1', 60, -200, 345, -200, k.C.green, 7)}${k.no('x', -205, -200, 30)}${k.t('xt', -205, -245, 'tunnel', 's27 ct')}
        ${k.box('q', -460, -70, 300, 110, k.in(-310, -28, 'queue on the phone', 's27 cd'), k.C.lamber)}${['m1', 'm2'].map((m, i) => k.pill('m' + i, -360 + i * 100, 8, m, k.C.focus, 27, true)).join('')}
        ${k.box('y', -130, -70, 590, 110, k.in(165, -26, '"what is new since 81?"', 's34') + k.in(165, 18, 'then everything in the order of the server', 's26 cd'), k.C.lgreen)}
        ${['1 s', '2 s', '4 s', '8 s'].map((s, i) => k.pill('t' + i, -390 + i * 125, 105, s, k.C.lblue, 28)).join('')}${k.t('tt', 260, 114, 'wait longer each time, plus chance', 's26 cd')}
        ${['sending', 'sent', 'delivered', 'failed'].map((s, i) => k.box('z' + i, -460 + i * 232, 155, 220, 70, k.in(-350 + i * 232, 201, s, 's30'), [k.C.lamber, k.C.lblue, k.C.lgreen, k.C.lterra][i], 35)).join('')}
        ${k.t('e', 0, 295, 'an id from the client: a retry is never a double', 's36 cg')}`,
      anim: a => { a.pop('a s b', 0.4, 0.1); a.draw('l0 l1', 1, 0.4); a.pop('x', 2.2); a.fin('xt', 2.3); a.out('l0', 2.4); a.pop('q', 3); a.pop('m0 m1', 3.4, 0.3); a.pop('t0 t1 t2 t3', 4.4, 0.4); a.fin('tt', 5.6); a.out('x xt', 6); a.draw('l0', 6.1, 0.4); a.pop('y', 6.6); a.fill('m0 m1', 7.2, 'lgreen'); a.pop('z0 z1 z2 z3', 7.8, 0.15); a.fin('e', 9.4); }
    },
    {
      name: "Security", h2: "Three attacks on the browser",
      simple: "XSS: somebody writes a magic sentence into the guest book, and everyone who reads it obeys. CSRF: a stranger sends a letter in your name, and the bank sees your stamp. Clickjacking: a glass pane over a harmless button.",
      tech: "**XSS**: foreign code runs in your page. React escapes text by itself. The holes are `dangerouslySetInnerHTML`, `href={userInput}` with `javascript:`, and packages. Clean HTML with **DOMPurify** and send a **Content Security Policy**. **CSRF**: another site sends a request with your cookie. Use `SameSite=Lax` cookies plus a token or a check of the **Origin**. **Clickjacking**: `frame-ancestors 'none'`. Never put secrets into the frontend: `NEXT_PUBLIC_` is visible for everybody. **CORS** is not a protection of your server: it only decides whether a **browser** may read the answer.",
      say: "Against XSS: escaping, sanitising and a CSP. Against CSRF: SameSite cookies and an origin or token check. Clickjacking: frame-ancestors. CORS only controls what browsers may read; it does not secure the API.",
      draw: k => `
        ${[['XSS', 'foreign code runs', 'escape, clean, CSP', 'lterra'], ['CSRF', 'a request in your name', 'SameSite, token', 'lamber'], ['clickjacking', 'glass over a button', 'frame-ancestors', 'lpurple']].map(([n, d, f, c], i) => k.box('a' + i, -460, -315 + i * 108, 480, 94, k.in(-335, -258 + i * 108, n, 's36') + k.in(-110, -259 + i * 108, d, 's25 cd'), k.C[c]) + k.arrow('r' + i, 28, -268 + i * 108, 92, -268 + i * 108) + k.box('f' + i, 100, -315 + i * 108, 360, 94, k.in(280, -258 + i * 108, f, 's28'), k.C.lgreen)).join('')}
        ${k.code('c', -460, 25, ['<p>{comment}</p>                       // safe: text', '<p dangerouslySetInnerHTML={...} />    // clean it first'], 920, 26)}
        ${k.box('n', -460, 145, 450, 90, k.in(-235, 201, 'NEXT_PUBLIC_ = public', 's30 m'), k.C.lterra)}${k.box('o', 10, 145, 450, 90, k.in(235, 201, 'CORS does not protect you', 's30'), k.C.lterra)}
        ${k.t('e', 0, 300, 'the browser is the visitor\'s, not yours', 's36 ct')}`,
      anim: a => { for (let i = 0; i < 3; i++) { a.pop('a' + i, 0.4 + i * 1.6); a.arr('r' + i, 1 + i * 1.6, 0.2); a.pop('f' + i, 1.2 + i * 1.6); } a.pop('c', 5.6); a.hl('c', 1, 6.4, 26); a.pop('n', 7.4); a.pop('o', 8); a.fin('e', 9.2); }
    },
    {
      name: "For everybody", h2: "Accessibility: a door for everybody",
      simple: "A ramp at the entrance is built for a wheelchair. Then come parents with a pram, somebody with a suitcase, somebody with a broken leg. Good access helps everybody.",
      tech: "Use the right **HTML** first: `<button>`, `<a>`, `<label>`, headings in order. A `div` with `onClick` has no focus, no Enter key and no name. Everything must work with the **keyboard**, and the **focus** must be visible. In a dialog: focus goes in, stays in (`<dialog>` helps), and returns after closing. **Contrast** at least **4.5 : 1** for normal text. `alt` for pictures. New messages in an `aria-live` region. `aria` only when HTML is not enough: **no ARIA is better than bad ARIA**. Respect `prefers-reduced-motion`. Test: put the mouse away for five minutes.",
      say: "Semantic HTML first, full keyboard support, visible focus, 4.5 to 1 contrast, labels and alt texts, and focus management in dialogs. I test with the keyboard and a screen reader, not only with axe.",
      draw: k => `
        ${k.code('a', -460, -315, ['<div onClick={pay}>Pay</div>'], 545, 30)}${k.no('x', 85, -315, 26)}${k.code('b', -460, -225, ['<button onClick={pay}>Pay</button>'], 640, 30)}${k.ok('o', 180, -225, 26)}
        ${k.t('n0', 300, -275, 'no focus, no Enter', 's27 ct')}${k.t('n1', 335, -190, 'all included', 's28 cg')}
        ${[['Tab', 'reaches all'], ['Enter', 'does it'], ['Esc', 'closes it']].map(([k1, d], i) => k.box('k' + i, -460 + i * 310, -115, 296, 100, k.in(-385 + i * 310, -54, k1, 's34 m') + k.in(-260 + i * 310, -55, d, 's27 cd'), k.C.lblue)).join('')}
        ${k.box('c0', -460, 15, 450, 100, '', k.C.card)}${k.t('c0t', -330, 78, 'Pay', 's44 ns ca')}${k.t('c0n', -140, 76, '3.1 : 1', 's30 ns ct m')}${k.box('c1', 10, 15, 450, 100, '', k.C.card)}${k.t('c1t', 140, 78, 'Pay', 's44 ns')}${k.t('c1n', 330, 76, '14.5 : 1', 's30 ns cg m')}
        ${k.box('d', -460, 140, 920, 84, k.in(0, 194, 'dialog: the focus goes in, stays in, comes back', 's34'), k.C.lpurple)}
        ${k.t('e', 0, 300, 'put the mouse away for five minutes', 's38 cg')}`,
      anim: a => { a.pop('a', 0.4); a.pop('x', 1); a.fin('n0', 1.2); a.pop('b', 2.2); a.pop('o', 2.8); a.fin('n1', 3); a.pop('k0', 4.2); a.pop('k1', 4.8); a.pop('k2', 5.4); a.pop('c0', 6.4); a.fin('c0t c0n', 6.6); a.pop('c1', 7.1); a.fin('c1t c1n', 7.3); a.pop('d', 8.2); a.fin('e', 9.4); }
    }
  ],
  qa: [
    ["What comes first in a frontend design round?", "Questions: users, devices, scope, offline, and what you leave out."],
    ["Name three things a good autocomplete needs.", "Debounce, aborting old requests, and keyboard support."],
    ["Why cursor pagination for a feed?", "New posts shift page numbers, so items would appear twice or be missed."],
    ["How do you avoid double messages after a retry?", "The client gives each message an id, and the server ignores a known one."],
    ["Does CORS protect your API?", "No. It only tells browsers which sites may read the answer."]
  ]
});
