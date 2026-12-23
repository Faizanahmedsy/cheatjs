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
