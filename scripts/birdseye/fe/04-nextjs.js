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
