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
