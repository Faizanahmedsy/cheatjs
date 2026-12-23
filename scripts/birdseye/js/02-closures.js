BE.chapter({
  n: 2, title: "Scope, closures and this", lines: ["Scope, closures", "and this"],
  topics: [["scope chain", "closures", "the loop bug"], ["debounce, once", "this", "bind and arrows"]],
  example: "Running example: a counter for cups of tea",
  blurb: "The scope chain, closures as a backpack, the var loop bug, debounce and once, the four rules of this, and arrow functions.", lesson: "js-core",
  covers: "lexical scope, scope chain, closures, the var loop with setTimeout, debounce, throttle, once, memoize, private state, the four rules of this, call, apply and bind, arrow functions and lost this",
  intro: "Closures and this are the two topics that nearly every JavaScript interview touches. Both follow short rules. Learn the rules once, and you can solve any puzzle about them.",
  points: ["Where a function looks for a name", "What a function carries in its backpack", "Why the loop prints 3, 3, 3", "Write debounce in one minute", "Four rules that decide what this is"],
  scenes: [
    {
      name: "Scope chain", h2: "Where does it look for a name?",
      simple: "You need the salt. First you look on your table, then in the kitchen, then you ask the neighbour. You always go outwards, never into somebody else's room.",
      tech: "JavaScript has **lexical scope**: what counts is where the function is **written**, not where it is called. It looks in its own block, then in the block around it, up to the **module** or global scope. The first match wins, so an inner name can hide an outer one (**shadowing**). Outside code cannot look in. If nothing is found, reading gives a **ReferenceError**. Writing to an unknown name makes a global variable in old sloppy mode. **Strict mode**, which modules always use, turns that into an error.",
      say: "Scope is lexical: name lookup goes outward from where the function was written. Inner scopes can read outer variables, but not the other way round.",
      draw: k => `
        ${k.box('g', -460, -315, 580, 430, '', k.C.card)}${k.t('gt', -350, -272, 'module', 's28 cd ns')}${k.t('gv', -170, -230, 'const shop = "Billu"', 's30 m ns')}
        ${k.box('f', -430, -205, 520, 290, '', k.C.lamber)}${k.t('ft', -305, -165, 'function open()', 's28 cd ns')}${k.t('fv', -170, -122, 'const cups = 3', 's30 m ns')}
        ${k.box('i', -400, -95, 460, 150, '', k.C.lgreen)}${k.t('it', -275, -55, 'function serve()', 's28 cd ns')}${k.t('iv', -170, 0, 'log(shop, cups)', 's34 m ns')}
        ${k.path('p0', 'M70,-10 C130,-30 130,-110 100,-130', k.C.green, 6)}${k.path('p1', 'M100,-140 C170,-170 170,-230 130,-240', k.C.green, 6)}
        ${k.box('n0', 200, -260, 260, 110, k.in(330, -212, 'inside out', 's34') + k.in(330, -170, 'yes', 's32 cg'), k.C.lgreen)}${k.box('n1', 200, -125, 260, 110, k.in(330, -77, 'outside in', 's34') + k.in(330, -35, 'no', 's32 ct'), k.C.lterra)}
        ${k.t('t', 0, 185, 'what counts is where it is written, not where it is called', 's32')}${k.t('e', 0, 265, 'the first match wins', 's40 cg')}`,
      anim: a => { a.pop('g', 0.4); a.fin('gt gv', 0.7); a.pop('f', 1.4); a.fin('ft fv', 1.7); a.pop('i', 2.4); a.fin('it iv', 2.7); a.draw('p0', 4, 0.6); a.flash('f', 4.5, 'green', 1); a.draw('p1', 5.2, 0.6); a.flash('g', 5.7, 'green', 1); a.pop('n0', 6.4); a.pop('n1', 7.2); a.fin('t', 8); a.fin('e', 9); }
    },
    {
      name: "Closures", h2: "A closure is a backpack",
      simple: "A child leaves home with a backpack. The home may be closed, but whatever is in the backpack stays with the child, wherever it goes.",
      tech: "A **closure** is a function together with the variables of the place where it was **written**. `makeCounter()` has already returned, but `count` lives on, because the inner function still needs it. Each call of `makeCounter()` packs a **new** backpack, so two counters do not disturb each other. The backpack holds the **variable**, not a copy of its value at that time: a later change is visible. Uses: private data, handlers that remember something, `debounce`, React hooks. The price: what is in the backpack stays in memory.",
      say: "A closure is a function plus the lexical environment where it was created. It keeps the variables themselves alive, not a snapshot, so it can hold private state such as a counter.",
      draw: k => `
        ${k.code('c', -460, -315, ['function makeCounter() {', '  let count = 0', '  return () => ++count', '}', 'const tea = makeCounter()', 'const milk = makeCounter()'], 520, 28)}
        ${[['tea', 'lgreen'], ['milk', 'lamber']].map(([n, c], i) => k.box('f' + i, 110 + i * 180, -300, 165, 74, k.in(192 + i * 180, -253, n + '()', 's32 m'), k.C[c], 12) + k.box('b' + i, 125 + i * 180, -205, 135, 130, k.in(192 + i * 180, -170, 'count', 's26 cd'), k.C.focus, 26) + k.line('l' + i, 192 + i * 180, -226, 192 + i * 180, -205, k.C.ink, 6)).join('')}
        ${k.seq('v0', 192, -110, ['0', '1', '2', '3'], 's48 ns')}${k.seq('v1', 372, -110, ['0', '1'], 's48 ns')}
        ${k.t('o', 0, 70, 'tea() tea() tea() milk()', 's40 m')}${k.t('r', 0, 130, '1     2     3     1', 's40 m cg')}
        ${k.t('t', 0, 205, 'two calls, two backpacks', 's32 cd')}${k.t('e', 0, 280, 'makeCounter has ended, but count lives on', 's36 cg')}`,
      anim: a => { a.pop('c', 0.4); a.hl('c', 4, 1.4, 28); a.pop('f0', 1.7); a.draw('l0', 2, 0.2); a.pop('b0', 2.1); a.seq('v0', 0, 2.3); a.hl('c', 5, 3.2, 28); a.pop('f1', 3.5); a.draw('l1', 3.8, 0.2); a.pop('b1', 3.9); a.seq('v1', 0, 4.1); a.fin('o', 4.8); a.seq('v0', 1, 5.4); a.seq('v0', 2, 6); a.seq('v0', 3, 6.6); a.seq('v1', 1, 7.2); a.fin('r', 7.4); a.fin('t', 8.2); a.fin('e', 9); }
    },
    {
      name: "The loop bug", h2: "Why does it print 3, 3, 3?",
      simple: "Three friends write down \"look at the board later\". When they look, the board shows only the last number. If each one gets his own small paper, everybody sees his own number.",
      tech: "`for (var i = 0; i < 3; i++) setTimeout(() => log(i))` prints **3, 3, 3**. There is only **one** `i` for the whole function. The timers run after the loop, and then `i` is 3. With `let` each round gets its **own** `i`, so it prints **0, 1, 2**. Before ES6 people wrapped the body in a function that is called at once (**IIFE**) to make a new scope. The same idea explains **stale closures** in React: an old function still sees the values of its own render.",
      say: "With var all callbacks share one variable, which is 3 after the loop. let creates a new binding per iteration, so each callback closes over its own value.",
      draw: k => `
        ${[['var', 'lterra', '3, 3, 3', 'ct'], ['let', 'lgreen', '0, 1, 2', 'cg']].map(([n, c, r, cl], i) => { const x = -460 + i * 470; return k.box('b' + i, x, -315, 450, 400, '', k.C[c]) + k.t('t' + i, x + 225, -262, `for (${n} i = 0; i < 3; i++)`, 's26 m ns') + [0, 1, 2].map(j => k.box('f' + i + j, x + 35 + j * 130, -220, 118, 66, k.in(x + 94 + j * 130, -178, 'timer', 's28'), k.C.card, 10) + k.line('l' + i + j, x + 94 + j * 130, -152, i ? x + 94 + j * 130 : x + 225, -92, k.C.ink, 4)).join('') + (i ? [0, 1, 2].map(j => k.box('v' + i + j, x + 49 + j * 130, -92, 90, 84, k.in(x + 94 + j * 130, -36, j, 's44 m'), k.C.focus, 12)).join('') : k.box('v00', x + 160, -92, 130, 84, '', k.C.focus, 12) + k.seq('n', x + 225, -36, ['0', '1', '2', '3'], 's44 m ns')) + k.t('r' + i, x + 225, 55, r, 's44 m ns ' + cl); }).join('')}
        ${k.t('q', 0, 150, 'one i for all, or a new i in each round', 's32')}
        ${k.box('s', -460, 180, 920, 74, k.in(0, 230, 'React: a stale closure sees the state of an old render', 's30'), k.C.lblue, 12)}${k.t('e', 0, 310, 'let is the whole fix', 's36 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.fin('t0', 0.6); a.pop('f00 f01 f02', 1, 0.12); a.pop('v00', 1.5); a.draw('l00 l01 l02', 1.7, 0.3); a.seq('n', 0, 1.8); a.seq('n', 1, 2.3); a.seq('n', 2, 2.8); a.seq('n', 3, 3.3); a.fin('r0', 4); a.pop('b1', 5); a.fin('t1', 5.2); a.pop('f10 f11 f12', 5.5, 0.12); a.pop('v10 v11 v12', 6, 0.12); a.draw('l10 l11 l12', 6.4, 0.3); a.fin('r1', 7.1); a.fin('q', 7.9); a.pop('s', 8.7); a.fin('e', 9.6); }
    },
    {
      name: "Debounce", h2: "Debounce, throttle and once",
      simple: "Debounce: the lift waits until nobody has come in for three seconds, then the door closes. Throttle: the bus leaves every ten minutes, no matter how many people run.",
      tech: "All three are closures that keep a small secret. **Debounce** keeps a timer and starts it again at each call: the work is done only after a **pause**. Use it for a search box. **Throttle** remembers the last time: at most **one call per period**. Use it for scrolling and resizing. **Once** remembers if it already ran. **Memoize** keeps a map from arguments to results. Interviewers often ask you to **write debounce**. Do not forget to pass the **arguments** and `this` on, and to say that `clearTimeout` is the heart of it.",
      say: "Debounce waits for a pause, throttle limits the rate. Both use a closure to remember the timer or the last run. I would debounce a search input and throttle a scroll handler.",
      draw: k => `
        ${k.code('c', -460, -315, ['function debounce(fn, ms) {', '  let t', '  return (...args) => {', '    clearTimeout(t)', '    t = setTimeout(() => fn(...args), ms)', '  }', '}'], 675, 26)}
        ${k.box('s', 230, -315, 230, 130, k.in(345, -265, 'backpack', 's28 cd') + k.in(345, -215, 't', 's44 m'), k.C.focus, 26)}
        ${k.t('a', -455, 70, 'typing', 's28 st')}${Array.from({ length: 9 }, (_, i) => k.dot('k' + i, -290 + [0, 40, 80, 120, 160, 330, 370, 410, 450][i], 62, k.C.blue, 13)).join('')}
        ${k.t('b', -455, 135, 'debounce', 's28 st')}${[250, 540].map((x, i) => k.dot('d' + i, -290 + x, 127, k.C.green, 18)).join('')}
        ${k.t('t', -455, 200, 'throttle', 's28 st')}${[0, 120, 330, 450].map((x, i) => k.dot('h' + i, -290 + x, 192, k.C.amber, 18)).join('')}
        ${[62, 127, 192].map((y, i) => k.line('l' + i, -310, y + 22, 460, y + 22, k.C.depth, 3)).join('')}
        ${k.t('e', 0, 285, 'search box: debounce. scrolling: throttle', 's36 cg')}`,
      anim: a => { a.pop('c', 0.4); a.pop('s', 1.2); a.hl('c', 3, 2, 26); a.hl('c', 4, 3, 26); a.draw('l0 l1 l2', 4, 0.3); a.fin('a', 4); a.pop('k0 k1 k2 k3 k4', 4.4, 0.12); a.fin('b', 5.2); a.pop('d0', 5.8); a.pop('k5 k6 k7 k8', 6.4, 0.12); a.pop('d1', 7.4); a.fin('t', 8); a.pop('h0 h1 h2 h3', 8.2, 0.2); a.fin('e', 9.5); }
    },
    {
      name: "this", h2: "What is this? Look at the call",
      simple: "\"My house\" means a different house for each person who says it. `this` is the same: do not look at where the function is written, look at who calls it.",
      tech: "Four rules, the strongest first. **1. `new`**: `this` is the new object. **2. Explicit**: `call`, `apply`, `bind` set it. **3. Method**: `user.hello()` makes `this` the object before the **dot**. **4. Default**: a plain call `hello()` gives `undefined` in strict mode, and the global object in sloppy mode. The classic trap: `const f = user.hello; f()` has **no dot**, so `this` is lost. The same happens when you pass `user.hello` as a callback. **Arrow functions** have no own `this` at all. They take it from outside, like any other variable.",
      say: "For normal functions this depends on the call: new, then call/apply/bind, then the object before the dot, then undefined in strict mode. Arrow functions have no own this; they use the outer one.",
      draw: k => [['1', 'new User()', 'the new object', 'lgreen'], ['2', 'hello.call(asha)', 'asha', 'lblue'], ['3', 'user.hello()', 'user, before the dot', 'lamber'], ['4', 'hello()', 'undefined', 'lterra']].map(([n, q, r, c], i) => k.node('n' + i, -425, -270 + i * 92, n, 32, k.C.focus, 32) + k.box('q' + i, -375, -310 + i * 92, 400, 78, k.in(-175, -260 + i * 92, q, 's34 m'), k.C[c], 12) + k.arrow('a' + i, 33, -271 + i * 92, 92, -271 + i * 92) + k.t('r' + i, 285, -261 + i * 92, r, 's32')).join('') +
        k.code('c', -460, 80, ['const f = user.hello', 'f()    // no dot: this is lost'], 575, 27) + k.box('w', 130, 80, 330, 118, k.in(295, 128, 'arrow function', 's32') + k.in(295, 172, 'takes this from outside', 's26 cd'), k.C.lpurple) + k.t('e', 0, 280, 'do not ask where it is written, ask who calls it', 's36 cg'),
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('n' + i, 0.5 + i * 1.2); a.pop('q' + i, 0.7 + i * 1.2); a.arr('a' + i, 1.1 + i * 1.2, 0.2); a.fin('r' + i, 1.3 + i * 1.2); } a.pop('c', 5.8); a.hl('c', 1, 6.6, 27); a.pop('w', 7.6); a.fin('e', 9); }
    },
    {
      name: "bind and arrows", h2: "How to keep this",
      simple: "If you send a friend to the shop with \"buy my usual tea\", write your name on the paper. `bind` writes the name. An arrow function is a friend who lives in your house and knows it anyway.",
      tech: "`fn.call(obj, a, b)` runs at once. `fn.apply(obj, [a, b])` too, with an array. `fn.bind(obj)` gives back a **new function** with a fixed `this`. For callbacks: `button.onclick = () => this.save()`, or a class field with an arrow function. Do **not** use an arrow function as an object **method** that needs `this`, or with `new`: it cannot be a constructor and has no `arguments`. A typical task is \"write your own `bind`\": return a function that calls `fn.apply(obj, [...first, ...rest])`.",
      say: "call and apply invoke immediately, bind returns a new function with a fixed this. For callbacks I use arrow functions, but not for object methods that rely on this.",
      draw: k => `
        ${[['call', 'fn.call(o, 1, 2)', 'runs now'], ['apply', 'fn.apply(o, [1, 2])', 'runs now, array'], ['bind', 'fn.bind(o)', 'a new function']].map(([n, c, d], i) => k.box('b' + i, -460 + i * 310, -310, 296, 170, k.in(-312 + i * 310, -262, n, 's38 m') + k.in(-312 + i * 310, -212, c, i === 1 ? 's23 m' : 's26 m') + k.in(-312 + i * 310, -166, d, 's28 cd'), [k.C.lblue, k.C.lblue, k.C.lgreen][i])).join('')}
        ${k.code('c', -460, -110, ['Function.prototype.myBind = function (obj, ...first) {', '  const fn = this', '  return (...rest) => fn.apply(obj, [...first, ...rest])', '}'], 920, 25)}
        ${k.box('g', -460, 115, 450, 100, k.in(-235, 156, 'onclick = () => this.save()', 's26 m') + k.in(-235, 195, 'good', 's28 cg'), k.C.lgreen, 12)}${k.box('h', 10, 115, 450, 100, k.in(235, 156, 'user = { hi: () => this.name }', 's24 m') + k.in(235, 195, 'this is not user', 's28 ct'), k.C.lterra, 12)}
        ${k.ok('o', -460, 115, 26)}${k.no('x', 460, 115, 26)}
        ${k.t('e', 0, 290, 'bind returns, call and apply run', 's38 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('b1', 1.2); a.pop('b2', 2); a.pop('c', 3.4); a.hl('c', 1, 4.4, 25); a.hl('c', 2, 5.2, 25); a.pop('g', 6.6); a.pop('o', 7); a.pop('h', 7.6); a.pop('x', 8); a.fin('e', 9); }
    }
  ],
  qa: [
    ["What is a closure?", "A function together with the variables of the scope where it was written."],
    ["Why does a var loop with setTimeout print 3, 3, 3?", "All timers share one variable, and it is 3 when they run."],
    ["Debounce or throttle for a search box?", "Debounce: wait until the user stops typing."],
    ["What decides this in a normal function?", "How it is called: new, call or bind, the object before the dot, or nothing."],
    ["What does bind return?", "A new function with a fixed this. It does not run the function."]
  ]
});
