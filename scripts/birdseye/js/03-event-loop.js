BE.chapter({
  n: 3, title: "The event loop and promises", lines: ["The event loop", "and promises"],
  topics: [["one thread", "the loop", "micro and macro"], ["promises", "async, await", "long tasks"]],
  example: "Running example: one waiter in Billu's tea stall",
  blurb: "One thread, the event loop, why promises run before timers, async and await, Promise.all, and what to do with long tasks.", lesson: "js-core",
  covers: "event loop, call stack, task queue, microtask queue, setTimeout, promises, promise states, then and catch, async and await, Promise.all, allSettled, race and any, error handling, long tasks, requestAnimationFrame, Web Workers, process.nextTick and setImmediate",
  intro: "JavaScript can do only one thing at a time. And still a page loads data, plays a film and reacts to your click. The trick is a simple loop, and the order in which it takes the work.",
  points: ["Why one waiter is enough", "What really happens with setTimeout 0", "Solve any \"what is the output\" question", "Await in a loop: slow by accident", "How to keep a page smooth"],
  scenes: [
    {
      name: "One waiter", h2: "One thread, and still not blocked",
      simple: "One waiter serves all tables. He gives the order to the kitchen and goes on. He does not stand in front of the oven. But if he himself starts to cook for ten minutes, nobody gets anything.",
      tech: "Your JavaScript runs on **one thread**. Slow things (network, timers, files) are done by the **browser** or by Node's **libuv** in the background. When they are ready, your callback is put into a queue. This is **non-blocking I/O**, and it is why one Node process can hold thousands of open connections. What does block is **your own** long calculation: a big loop, a huge `JSON.parse`, a bad regular expression. During that time no click, no request and no timer is handled.",
      say: "JavaScript has a single thread, but I/O is handed to the runtime and comes back as a callback. Only CPU-heavy work in my own code blocks the thread.",
      draw: k => `
        ${k.node('w', -30, -190, 'waiter', 62, k.C.focus, 30)}${[[-380, -270], [-380, -150], [-380, -30]].map(([x, y], i) => k.box('t' + i, x - 75, y - 40, 150, 80, k.in(x, y + 11, 'table ' + (i + 1), 's28'), k.C.lblue, 12) + k.line('l' + i, x + 80, y, -95, -190 + (i - 1) * 22, k.C.depth, 4)).join('')}
        ${k.box('k', 200, -290, 260, 200, k.in(330, -240, 'kitchen', 's36') + k.in(330, -190, 'network, timers,', 's27 cd') + k.in(330, -150, 'files', 's27 cd'), k.C.lgreen)}${k.arrow('a', 40, -205, 192, -205, k.C.ink, 6)}${k.arrow('b', 192, -165, 40, -165, k.C.green, 6)}
        ${k.dot('d', -30, -190, k.C.terra, 14)}
        ${k.box('g', -460, 60, 450, 130, k.in(-235, 112, 'gives it away', 's34') + k.in(-235, 160, 'thousands at the same time', 's28 cg'), k.C.lgreen)}${k.box('h', 10, 60, 450, 130, k.in(235, 112, 'cooks himself', 's34') + k.in(235, 160, 'everybody waits', 's28 ct'), k.C.lterra)}
        ${k.t('e', 0, 275, 'waiting is free, calculating is not', 's40 cg')}`,
      anim: a => { a.pop('w', 0.4); a.pop('t0 t1 t2', 0.8, 0.15); a.draw('l0 l1 l2', 1.3, 0.3); a.pop('k', 1.8); a.arr('a', 2.6, 0.3); a.fly('d', [[-380, -270], [-30, -190], [330, -190]], 2.9, 0.5); a.fly('d', [[-380, -150], [-30, -190], [330, -190]], 4.1, 0.5); a.arr('b', 5.4, 0.3); a.fly('d', [[330, -190], [-30, -190], [-380, -270]], 5.6, 0.5); a.pop('g', 7); a.pop('h', 7.8); a.fin('e', 9); }
    },
    {
      name: "The loop", h2: "The event loop, step by step",
      simple: "The waiter has a rule: first finish the table you are at. Then look at the small urgent notes, all of them. Then take **one** order from the queue. Then start again.",
      tech: "The **call stack** runs your code. When it is empty, the loop takes work. There are two queues. **Tasks** (macrotasks): timers, clicks, network events. **Microtasks**: promise callbacks, `queueMicrotask`, `MutationObserver`. The loop runs **one task**, then **all microtasks**, then the browser may **paint**, and again. So `setTimeout(fn, 0)` does not mean now. It means: not before the current code and all microtasks are done. The number is a **minimum**, not a promise.",
      say: "One task runs to the end, then all microtasks are drained, then the browser can render, and the loop repeats. Therefore a zero timeout always runs after promise callbacks.",
      draw: k => `
        ${k.box('s', -460, -315, 270, 300, k.in(-325, -270, 'call stack', 's32'), k.C.card)}${k.seq('sv', -325, -110, ['main code', 'empty', 'then()', 'timer()'], 's34 m ns')}
        ${k.box('m', 0, -315, 460, 130, k.in(110, -240, 'microtasks', 's32'), k.C.lgreen)}${k.pill('mp', 355, -250, 'then()', k.C.focus, 30, true)}
        ${k.box('q', 0, -145, 460, 130, k.in(80, -70, 'tasks', 's32'), k.C.lamber)}${k.pill('qp', 345, -80, 'timer()', k.C.focus, 30, true)}
        ${k.arrow('a1', -8, -250, -182, -215, k.C.green, 6)}${k.arrow('a2', -8, -80, -182, -120, k.C.amber, 6)}${k.t('n1', -95, -262, 'first', 's28 cg')}${k.t('n2', -95, -55, 'then one', 's28 ca')}
        ${[['one task', 'lamber'], ['all microtasks', 'lgreen'], ['paint', 'lpurple']].map(([s, c], i) => k.box('r' + i, -430 + i * 300, 50, 250, 90, k.in(-305 + i * 300, 107, s, 's32'), k.C[c], 45) + (i ? k.arrow('g' + i, -174 + (i - 1) * 300, 95, -137 + (i - 1) * 300, 95) : '')).join('')}${k.path('back', 'M295,148 C200,215 -200,215 -305,152', k.C.ink, 5)}
        ${k.t('e', 0, 285, 'setTimeout 0 means: later, not now', 's38 ct')}`,
      anim: a => { a.pop('s', 0.4); a.pop('m', 0.8); a.pop('q', 1.2); a.seq('sv', 0, 1.6); a.pop('qp', 2.2); a.pop('mp', 2.8); a.seq('sv', 1, 3.8); a.arr('a1', 4.2, 0.4); a.fin('n1', 4.3); a.out('mp', 4.6); a.seq('sv', 2, 4.7); a.arr('a2', 5.8, 0.4); a.fin('n2', 5.9); a.out('qp', 6.2); a.seq('sv', 3, 6.3); a.pop('r0', 7.2); a.arr('g1', 7.5, 0.2); a.pop('r1', 7.6); a.arr('g2', 8, 0.2); a.pop('r2', 8.1); a.draw('back', 8.5, 0.6); a.fin('e', 9.4); }
    },
    {
      name: "Output puzzle", h2: "What is the output?",
      simple: "Three heaps: now, urgent, later. Put each line into its heap. Then read: all of now, all of urgent, then later one by one.",
      tech: "Go line by line. `log(1)`: now. `setTimeout`: the callback is a **task**. `Promise.resolve().then(...)`: a **microtask**. `log(4)`: now. Result: **1, 4, 3, 2**. Details that interviewers add: the code inside `new Promise(...)` runs **at once**. After `await`, the rest of the function is a **microtask**. A microtask that creates another one runs it **before** the next task, so an endless chain can freeze the page. In Node, `process.nextTick` comes even before promises.",
      say: "I sort the lines into synchronous, microtasks and tasks. Synchronous code runs first, then all microtasks, then timers. The Promise constructor itself is synchronous, and code after await is a microtask.",
      draw: k => `
        ${k.code('c', -460, -315, ['log(1)', 'setTimeout(() => log(2), 0)', 'Promise.resolve().then(() => log(3))', 'log(4)'], 620, 27)}
        ${[['now', 'lblue'], ['urgent', 'lgreen'], ['later', 'lamber']].map(([s, c], i) => k.box('h' + i, -460 + i * 210, -60, 195, 150, k.in(-362 + i * 210, -15, s, 's32'), k.C[c])).join('')}
        ${k.t('v1', -405, 55, '1', 's48 m ns')}${k.t('v4', -320, 55, '4', 's48 m ns')}${k.t('v3', -152, 55, '3', 's48 m ns')}${k.t('v2', 58, 55, '2', 's48 m ns')}
        ${k.box('o', 190, -315, 270, 405, k.in(325, -265, 'output', 's32 cd'), k.C.card)}${['1', '4', '3', '2'].map((v, i) => k.t('o' + i, 325, -190 + i * 78, v, 's56 m ns cg')).join('')}
        ${k.t('t', 0, 165, 'new Promise(fn): fn runs now', 's32 m')}${k.t('t2', 0, 215, 'after await: urgent heap', 's32 m')}
        ${k.t('e', 0, 295, 'now, then urgent, then later', 's40 cg')}`,
      anim: a => { a.pop('c', 0.4); a.pop('h0 h1 h2', 1, 0.15); a.hl('c', 0, 2, 27); a.fin('v1', 2.3); a.hl('c', 1, 3, 27); a.fin('v2', 3.3); a.hl('c', 2, 4, 27); a.fin('v3', 4.3); a.hl('c', 3, 5, 27); a.fin('v4', 5.3); a.pop('o', 6); a.fin('o0', 6.4); a.fin('o1', 6.8); a.fin('o2', 7.4); a.fin('o3', 8); a.fin('t', 8.8); a.fin('t2', 9.4); a.fin('e', 10); }
    },
    {
      name: "Promises", h2: "A promise is a ticket",
      simple: "You order and get a ticket with a number. Later the ticket turns green (food is ready) or red (sold out). It changes only once, and never back.",
      tech: "A promise is **pending**, then **fulfilled** or **rejected**, once and for ever. `then` always returns a **new** promise, so you can build a chain. If you return a promise inside, the chain waits for it. An error jumps over all `then` to the next `catch`. `finally` runs in both cases. Two classic mistakes: **forgetting `return`** inside `then`, so the next step does not wait, and no `catch`, which gives an **unhandled rejection** (Node ends the process by default). A promise cannot be cancelled. For `fetch` use an **AbortController**.",
      say: "A promise settles once, as fulfilled or rejected. then returns a new promise, so returning inside then is what makes the chain wait. Errors skip to the next catch. To cancel a fetch I use AbortController.",
      draw: k => `
        ${k.box('p', -460, -250, 230, 100, k.in(-345, -188, 'pending', 's34'), k.C.lamber, 50)}${k.box('f', -80, -315, 260, 100, k.in(50, -253, 'fulfilled', 's34'), k.C.lgreen, 50)}${k.box('r', -80, -185, 260, 100, k.in(50, -123, 'rejected', 's34'), k.C.lterra, 50)}
        ${k.arrow('a0', -224, -215, -88, -258, k.C.green, 6)}${k.arrow('a1', -224, -185, -88, -142, k.C.terra, 6)}${k.t('o', 330, -190, 'only once', 's34 cd')}
        ${['then', 'then', 'then', 'catch', 'finally'].map((s, i) => k.box('c' + i, -460 + i * 188, -30, 168, 78, k.in(-376 + i * 188, 22, s, 's30 m'), [k.C.lblue, k.C.lblue, k.C.lblue, k.C.lterra, k.C.card][i], 12)).join('')}${k.no('x', -355, -30, 24)}${k.path('j', 'M-345,-40 C-250,-95 80,-95 185,-38', k.C.terra, 6)}
        ${k.t('jt', -80, 90, 'an error jumps to the next catch', 's30 ct')}
        ${k.code('q', -460, 120, ['getUser().then(u => { getOrders(u.id) })  // no return', 'getUser().then(u => getOrders(u.id))      // good'], 920, 24)}
        ${k.t('e', 0, 290, 'no return, no waiting', 's38 cg')}`,
      anim: a => { a.pop('p', 0.4); a.arr('a0', 1, 0.4); a.pop('f', 1.4); a.arr('a1', 2, 0.4); a.pop('r', 2.4); a.fin('o', 3); a.pop('c0 c1 c2 c3 c4', 3.8, 0.12); a.pop('x', 5); a.dim('c1 c2', 5.3, 0.35); a.draw('j', 5.4, 0.7); a.bump('c3', 6.1); a.fin('jt', 6.3); a.pop('q', 7.4); a.hl('q', 0, 7.9, 24); a.hl('q', 1, 8.8, 24); a.fin('e', 9.6); }
    },
    {
      name: "async, await", h2: "await: one after the other, or together",
      simple: "Three pots of water on three stoves: ten minutes for all. One stove, one pot after the other: thirty minutes. If the pots do not need each other, start all at once.",
      tech: "`async` makes a function return a promise. `await` pauses **this function**, not the thread. In a loop, `await` runs one by one. If the jobs are independent, start them first: `await Promise.all(ids.map(load))`. `all` fails as soon as **one** fails. `allSettled` waits for all and tells you each result. `race` gives the first that **settles**, useful for a timeout. `any` gives the first **success**. With `forEach`, `await` does not wait at all: use `for...of`. With 10,000 jobs, limit how many run at the same time.",
      say: "Independent requests go into Promise.all, so the time is the slowest one, not the sum. all fails fast, allSettled reports each result, race takes the first settled, any the first success.",
      draw: k => `
        ${k.t('h0', -455, -285, 'await in a loop', 's30 st')}${[0, 1, 2].map(i => k.box('s' + i, -455 + i * 300, -265, 290, 60, k.in(-310 + i * 300, -225, '1 s', 's28'), k.C.lterra, 8)).join('')}${k.t('t0', 430, -285, '3 s', 's34 ct')}
        ${k.t('h1', -455, -155, 'Promise.all', 's30 st m')}${[0, 1, 2].map(i => k.box('p' + i, -455, -135 + i * 58, 290, 50, k.in(-310, -101 + i * 58, '1 s', 's28'), k.C.lgreen, 8)).join('')}${k.t('t1', -110, -70, '1 s', 's44 cg')}
        ${k.code('c', 0, -150, ['const [u, o] =', '  await Promise.all(', '    [user(), orders()])'], 460, 28)}
        ${[['all', 'one fails: all fail'], ['allSettled', 'every result'], ['race', 'the first to finish'], ['any', 'the first success']].map(([n, d], i) => k.box('k' + i, -460 + i * 232, 75, 220, 115, k.in(-350 + i * 232, 125, n, 's32 m') + k.in(-350 + i * 232, 166, d, 's24 cd'), k.C.lblue)).join('')}
        ${k.t('e', 0, 270, 'forEach with await does not wait: use for...of', 's34 ct')}`,
      anim: a => { a.fin('h0', 0.4); a.pop('s0', 0.8); a.pop('s1', 1.8); a.pop('s2', 2.8); a.fin('t0', 3.4); a.fin('h1', 4.2); a.pop('p0 p1 p2', 4.5, 0.05); a.fin('t1', 5.3); a.pop('c', 6); a.pop('k0', 7); a.pop('k1', 7.4); a.pop('k2', 7.8); a.pop('k3', 8.2); a.fin('e', 9.3); }
    },
    {
      name: "Long tasks", h2: "Keep the page smooth",
      simple: "A film needs a new picture 60 times per second. If the waiter works 200 milliseconds on one table, twelve pictures are missing, and the film stops.",
      tech: "At 60 Hz there are about **16 ms** for each frame. A task longer than **50 ms** is a **long task**: clicks feel slow (**INP**). What to do: **split** the work and let the browser breathe (`await scheduler.yield()`, or `setTimeout` as a fallback). Move heavy work into a **Web Worker**: a real second thread, without access to the DOM, that talks by messages. For animations use `requestAnimationFrame`: it runs just before the paint. For work that can wait: `requestIdleCallback`. In Node: `worker_threads`, or a queue and another service.",
      say: "A frame has about 16 milliseconds, and tasks over 50 are long tasks. I split work and yield to the main thread, or move CPU-heavy work to a Web Worker, and animate with requestAnimationFrame.",
      draw: k => `
        ${k.t('h0', -455, -285, 'one long task', 's30 st')}${k.box('l', -455, -265, 760, 66, k.in(-75, -222, '200 ms', 's30'), k.C.lterra, 8)}${k.sym('c0', 'bell', -330, -170, 40, 44, '')}${k.t('ct', -285, -152, 'click: must wait', 's28 st ct')}
        ${k.t('h1', -455, -85, 'small pieces', 's30 st')}${[0, 1, 2, 3, 4, 5].map(i => k.box('p' + i, -455 + i * 128, -65, 100, 66, k.in(-405 + i * 128, -23, '33', 's28'), k.C.lgreen, 8)).join('')}${[0, 1, 2, 3, 4].map(i => k.box('g' + i, -353 + i * 128, -65, 22, 66, '', k.C.focus, 4)).join('')}${k.t('gt', 345, -20, 'a gap', 's28 ca')}
        ${[['yield', 'give the thread back'], ['Web Worker', 'a second thread'], ['rAF', 'just before the paint']].map(([n, d], i) => k.box('k' + i, -460 + i * 310, 55, 296, 120, k.in(-312 + i * 310, 106, n, 's34') + k.in(-312 + i * 310, 150, d, 's27 cd'), [k.C.lgreen, k.C.lpurple, k.C.lblue][i])).join('')}
        ${k.t('t', 0, 230, '16 ms per frame, 50 ms is already a long task', 's34')}${k.t('e', 0, 300, 'a worker cannot touch the DOM', 's34 ct')}`,
      anim: a => { a.fin('h0', 0.4); a.pop('l', 0.8); a.pop('c0', 1.8); a.fin('ct', 2); a.shake('c0', 2.3); a.fin('h1', 3.4); a.pop('p0 p1 p2 p3 p4 p5', 3.8, 0.25); a.fin('g0 g1 g2 g3 g4', 5.6); a.fin('gt', 5.9); a.pop('k0', 6.8); a.pop('k1', 7.4); a.pop('k2', 8); a.fin('t', 8.8); a.fin('e', 9.7); }
    }
  ],
  qa: [
    ["Which runs first: a promise callback or setTimeout 0?", "The promise callback. Microtasks run before the next task."],
    ["Is the function in new Promise(...) async?", "No. It runs at once. Only the then callbacks wait."],
    ["Three independent requests: how do you wait for them?", "await Promise.all, so the time is the slowest one, not the sum."],
    ["Promise.all or allSettled?", "all fails when one fails. allSettled waits and reports every result."],
    ["How do you keep the page smooth during heavy work?", "Split it and yield, or move it to a Web Worker."]
  ]
});
