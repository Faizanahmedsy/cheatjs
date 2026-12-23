BE.chapter({
  n: 1, title: "How JavaScript runs", lines: ["How JavaScript", "runs"],
  topics: [["the engine", "call stack", "hoisting"], ["value or reference", "== or ===", "memory leaks"]],
  example: "Running example: a small script on Billu's website",
  blurb: "The engine, the call stack, hoisting and the dead zone, values and references, == against ===, and garbage collection.", lesson: "js-core",
  covers: "JavaScript engine, parsing, bytecode and JIT, execution context, call stack, stack overflow, hoisting, temporal dead zone, var, let and const, primitives and references, type coercion, truthy and falsy, garbage collection and memory leaks",
  intro: "You write a line, and something happens on the page. In between there is a machine with clear rules. When you know them, the famous trick questions stop being tricks.",
  points: ["What the engine does with your file", "Where the program remembers its place", "Why var is undefined and let is an error", "Why changing a copy changes the original", "Four leaks that eat the memory"],
  scenes: [
    {
      name: "The engine", h2: "From your text to fast machine code",
      simple: "A translator first reads aloud, sentence by sentence, so that the talk can start at once. Sentences that come back all day, he writes down as a perfect translation and reads it from the paper.",
      tech: "The **engine** (**V8** in Chrome and Node, **SpiderMonkey** in Firefox, **JavaScriptCore** in Safari) **parses** your text into a tree (**AST**), makes **bytecode** and runs it at once. It counts which functions are **hot**. A **JIT** compiler turns those into fast machine code, based on what it saw: \"a and b were always numbers\". If a string comes later, it goes back: **deoptimization**. So keep the **types and shapes** of objects the same. JavaScript has **one thread** for your code. `setTimeout` and `fetch` do not belong to the language, but to the browser or Node.",
      say: "The engine parses to an AST, runs bytecode, and JIT-compiles hot functions using observed types. If the types change it deoptimizes. The language is single-threaded; timers and fetch come from the host.",
      draw: k => `
        ${[['your text', 'lblue'], ['tree (AST)', 'lamber'], ['bytecode', 'lgreen']].map(([s, c], i) => k.box('b' + i, -460 + i * 250, -290, 210, 100, k.in(-355 + i * 250, -230, s, 's32'), k.C[c]) + (i ? k.arrow('a' + i, -244 + (i - 1) * 250, -240, -216 + (i - 1) * 250, -240) : '')).join('')}
        ${k.t('r', 365, -230, 'runs at once', 's32 cg')}
        ${k.box('h', 40, -110, 210, 100, k.in(145, -50, 'hot? 1,000x', 's30'), k.C.focus)}${k.arrow('d', 145, -184, 145, -118)}${k.box('m', -300, -110, 260, 100, k.in(-170, -66, 'JIT:', 's28 cd') + k.in(-170, -28, 'machine code', 's32'), k.C.lpurple)}${k.arrow('e1', 34, -60, -32, -60)}
        ${k.code('c', -460, 40, ['add(1, 2)', 'add(3, 4)', 'add("1", 2)   // a string: slow again'], 670, 28)}
        ${k.box('o', 230, 40, 230, 165, k.in(345, 85, 'from the browser', 's25 cd') + k.in(345, 128, 'setTimeout', 's28 m') + k.in(345, 172, 'fetch, DOM', 's28 m'), k.C.card)}
        ${k.t('e', 0, 285, 'the same types every time: fast code', 's38 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.arr('a1', 1, 0.2); a.pop('b1', 1.2); a.arr('a2', 1.8, 0.2); a.pop('b2', 2); a.fin('r', 2.6); a.arr('d', 3.4, 0.3); a.pop('h', 3.7); a.arr('e1', 4.4, 0.3); a.pop('m', 4.7); a.pop('c', 5.8); a.hl('c', 0, 6.2, 28); a.hl('c', 1, 6.7, 28); a.hl('c', 2, 7.2, 28); a.shake('m', 7.6); a.dim('m', 8); a.pop('o', 8.6); a.fin('e', 9.6); }
    },
    {
      name: "Call stack", h2: "The call stack: a pile of plates",
      simple: "You read a book, a word is unknown, you open the dictionary. There is another unknown word, you open a second one. When you finish, you go back one by one, exactly to the place where you stopped.",
      tech: "Each call makes an **execution context**: its variables, its `this` and a link to the outer scope. It is put on the **call stack**. The top one runs. `return` takes it off, and the one below continues. It is **LIFO**. If a function calls itself without an end, the pile gets too high: `RangeError: Maximum call stack size exceeded`. An error shows a **stack trace**: read it from the top, the first line of **your own** code is usually the place. While the stack is not empty, the page can do **nothing else**.",
      say: "Every call pushes an execution context on the call stack and return pops it. Endless recursion overflows the stack. While the stack is busy, the browser cannot handle clicks or paint.",
      draw: k => `
        ${k.code('c', -460, -310, ['function tea() { return boil() }', 'function boil() { return water() }', 'function water() { return "hot" }', 'tea()'], 580, 25)}
        ${k.line('l', 190, 130, 450, 130, k.C.ink, 7)}${k.line('w0', 190, 130, 190, -250, k.C.ink, 7)}${k.line('w1', 450, 130, 450, -250, k.C.ink, 7)}
        ${[['global', 'card'], ['tea()', 'lblue'], ['boil()', 'lamber'], ['water()', 'lgreen']].map(([s, c], i) => k.box('p' + i, 205, 48 - i * 86, 230, 74, k.in(320, 95 - i * 86, s, 's32 m'), k.C[c], 10)).join('')}
        ${k.box('t', -460, -80, 560, 180, k.in(-180, -30, 'one plate knows', 's30 cd') + k.in(-180, 20, 'its variables, its this', 's34') + k.in(-180, 68, 'and where to continue', 's34'), k.C.lpurple)}
        ${k.t('q', 0, 200, 'no end? RangeError: Maximum call stack size exceeded', 's28 m ct')}${k.t('e', 0, 280, 'last in, first out', 's40 cg')}`,
      anim: a => { a.pop('c', 0.4); a.draw('l w0 w1', 0.8, 0.4); a.pop('p0', 1.3); a.hl('c', 3, 1.8, 25); a.pop('p1', 2.2); a.hl('c', 0, 2.8, 25); a.pop('p2', 3.2); a.hl('c', 1, 3.8, 25); a.pop('p3', 4.2); a.hl('c', 2, 4.8, 25); a.out('p3', 5.6); a.out('p2', 6.2); a.out('p1', 6.8); a.pop('t', 7.4); a.fin('q', 8.6); a.fin('e', 9.4); }
    },
    {
      name: "Hoisting", h2: "Hoisting: the names are known early",
      simple: "Before the show starts, the names of all guests are on the list. The function comes with its full speech. `var` has only an empty chair. `let` has a chair with a rope: do not sit before he arrives.",
      tech: "Before a scope runs, the engine registers all declarations. A **function declaration** works from the first line. `var` exists as `undefined`. `let`, `const` and `class` exist too, but touching them before their line is a **ReferenceError**: the **temporal dead zone** (TDZ). `var` belongs to the **function**, `let` and `const` to the **block** `{ }`. `const` stops you from giving a new value to the **name**, but the object behind it can still change. In daily code: `const` first, `let` when needed, `var` never.",
      say: "Declarations are registered before execution. Function declarations are fully hoisted, var is undefined, and let and const are in the temporal dead zone until their line. var is function-scoped, let and const are block-scoped.",
      draw: k => `
        ${k.code('c', -460, -310, ['hello()          // works', 'console.log(a)   // undefined', 'console.log(b)   // ReferenceError', '', 'function hello() { }', 'var a = 1', 'let b = 2'], 560, 25)}
        ${[['hello', 'full function', 'lgreen'], ['a', 'undefined', 'lamber'], ['b', 'do not touch', 'lterra']].map(([n, v, c], i) => k.box('m' + i, 130, -310 + i * 112, 330, 96, k.in(195, -250 + i * 112, n, 's32 m') + k.in(355, -251 + i * 112, v, 's26'), k.C[c])).join('')}
        ${k.line('z', 120, -92, 470, -92, k.C.terra, 5, true)}
        ${[['var', 'the whole function'], ['let, const', 'only this { block }']].map(([n, d], i) => k.box('s' + i, -460 + i * 470, 65, 450, 100, k.in(-370 + i * 470, 126, n, 's28 m') + k.in(-160 + i * 470, 125, d, 's26 cd'), i ? k.C.lgreen : k.C.lterra)).join('')}
        ${k.t('q', 0, 225, 'const list = []; list.push(1) is allowed', 's32 m')}${k.t('e', 0, 295, 'const protects the name, not the content', 's36 cg')}`,
      anim: a => { a.pop('c', 0.4); a.hl('c', 4, 1.2, 25); a.pop('m0', 1.5); a.hl('c', 5, 2.2, 25); a.pop('m1', 2.5); a.hl('c', 6, 3.2, 25); a.pop('m2', 3.5); a.hl('c', 0, 4.4, 25); a.bump('m0', 4.6); a.hl('c', 1, 5.3, 25); a.bump('m1', 5.5); a.hl('c', 2, 6.2, 25); a.shake('m2', 6.4); a.pop('s0', 7.4); a.pop('s1', 8); a.fin('q', 9); a.fin('e', 9.8); }
    },
    {
      name: "Value or reference", h2: "A copy of the value, or of the address",
      simple: "You write a number on a second paper: two papers, two numbers. But if you write down the address of a house twice, there is still only one house. Paint it, and both papers lead to a painted house.",
      tech: "**Primitives** (string, number, boolean, null, undefined, bigint, symbol) are copied by **value** and cannot change. **Objects, arrays and functions** are held by **reference**: the variable has only the address. `const b = a` copies the address, so `b.city = ...` also changes `a`. `===` compares **addresses**: `{} === {}` is false. A function gets a copy of the address too: it can change your object, but not make your variable point to a new one. Therefore React compares references and wants a **new** object for each change.",
      say: "Primitives are copied by value, objects by reference. Two variables can point to one object, and triple equals on objects compares identity. That is why React state must be updated with new objects.",
      draw: k => `
        ${k.box('p', -460, -315, 440, 330, '', k.C.card)}${k.t('pt', -240, -270, 'number', 's32 ns')}${['a', 'b'].map((n, i) => k.box('v' + i, -430 + i * 210, -240, 180, 90, k.in(-385 + i * 210, -182, n, 's34 m cd'), i ? k.C.lamber : k.C.lblue, 12)).join('')}${k.t('a1', -300, -182, '5', 's44 m ns')}${k.seq('b1', -90, -182, ['5', '9'], 's44 m ns')}${k.t('pc', -240, -80, 'b = 9', 's34 m ct ns')}${k.t('pr', -240, -25, 'a is still 5', 's32 cg ns')}
        ${k.box('o', 20, -315, 440, 330, '', k.C.card)}${k.t('ot', 240, -270, 'object', 's32 ns')}${['a', 'b'].map((n, i) => k.box('w' + i, 45, -245 + i * 98, 90, 80, k.in(90, -193 + i * 98, n, 's34 m cd'), i ? k.C.lamber : k.C.lblue, 12)).join('')}${k.box('h', 230, -215, 210, 130, k.in(335, -170, 'one house', 's26 cd'), k.C.lgreen, 12)}${k.seq('hv', 335, -118, ['Surat', 'Pune'], 's36 ns')}${k.arrow('x0', 142, -205, 222, -178)}${k.arrow('x1', 142, -107, 222, -135)}${k.t('oc', 240, -16, 'b.city = "Pune"', 's30 m ct ns')}
        ${[['{} === {}', 'false'], ['a === b', 'true: same house']].map(([q, r], i) => k.box('e' + i, -460 + i * 480, 55, 440, 90, k.in(-350 + i * 480, 110, q, 's32 m') + k.in(-140 + i * 480, 110, r, 's28 cd'), k.C.lblue)).join('')}
        ${k.t('e', 0, 215, 'React looks at the address', 's34')}${k.t('e2', 0, 280, 'new content needs a new object: { ...a, city: "Pune" }', 's32 m cg')}`,
      anim: a => { a.pop('p', 0.4); a.fin('pt', 0.6); a.pop('v0 v1', 0.9, 0.1); a.fin('a1', 1.2); a.seq('b1', 0, 1.3); a.fin('pc', 2.2); a.seq('b1', 1, 2.6); a.fin('pr', 3.2); a.pop('o', 4.2); a.fin('ot', 4.4); a.pop('w0 w1', 4.6, 0.1); a.pop('h', 5); a.seq('hv', 0, 5.1); a.arr('x0 x1', 5.4, 0.3); a.fin('oc', 6.4); a.seq('hv', 1, 6.9); a.flash('h', 6.9, 'terra', 1); a.flash('w0', 7.1, 'terra', 1); a.pop('e0', 7.9); a.pop('e1', 8.4); a.fin('e', 9.2); a.fin('e2', 9.9); }
    },
    {
      name: "== or ===", h2: "== guesses, === does not",
      simple: "`===` is a strict guard: the name and the passport must match. `==` is too friendly: \"5\" on paper and the number 5? Close enough, come in.",
      tech: "`==` changes the types before it compares: **coercion**. `\"5\" == 5` is true, `null == undefined` is true, `[] == false` is true. `===` compares **type and value**. Use `===`, with one common exception: `x == null` is a short test for null **or** undefined. **Falsy** values: `false`, `0`, `-0`, `0n`, `\"\"`, `null`, `undefined`, `NaN`. Everything else is truthy, also `[]`, `{}` and `\"0\"`. `NaN` is not equal to itself: use `Number.isNaN`. `??` uses the fallback only for null and undefined, `||` for every falsy value, so `0 || 10` gives 10.",
      say: "Triple equals compares type and value, double equals coerces first. I use triple equals, except x == null for null or undefined. For defaults I prefer ?? over ||, because zero and empty strings are valid values.",
      draw: k => `
        ${[['"5" == 5', 1], ['null == undefined', 1], ['[] == false', 1], ['NaN === NaN', 0]].map(([q, r], i) => k.box('q' + i, -460, -310 + i * 86, 430, 70, k.in(-245, -264 + i * 86, q, 's32 m'), i === 3 ? k.C.lterra : k.C.lamber, 12) + k.t('r' + i, 25, -264 + i * 86, r ? 'true' : 'false', 's30 m ' + (r ? 'cg' : 'ct'))).join('')}
        ${k.box('f', 110, -310, 350, 328, k.in(285, -264, 'falsy: only these', 's30') + ['false  0  ""', 'null  undefined', 'NaN  0n  -0'].map((s, i) => k.in(285, -205 + i * 48, s, 's30 m')).join('') + k.in(285, -42, '[] and {} are truthy', 's28 ct'), k.C.lblue)}
        ${[['0 || 10', '10', 'lterra', 'zero is lost'], ['0 ?? 10', '0', 'lgreen', 'zero stays']].map(([q, r, c, d], i) => k.box('n' + i, -460 + i * 470, 60, 450, 130, k.in(-330 + i * 470, 115, q, 's36 m') + k.in(-120 + i * 470, 115, '= ' + r, 's36 m') + k.in(-235 + i * 470, 163, d, 's28 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 270, 'use === and ??, and most surprises are gone', 's36 cg')}`,
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('q' + i, 0.5 + i * 0.9); a.fin('r' + i, 0.9 + i * 0.9); } a.pop('f', 4.4); a.pop('n0', 6.2); a.shake('n0', 7); a.pop('n1', 7.6); a.fin('e', 9); }
    },
    {
      name: "Memory leaks", h2: "Garbage collection and leaks",
      simple: "A cleaner walks through the house and throws away everything that nobody holds on a string. If you forget to cut a string, the thing stays for ever, even if you never use it again.",
      tech: "The **garbage collector** starts at the **roots** (global object, call stack) and marks everything it can reach. The rest is removed: **mark and sweep**. Two objects that only point to each other are removed too. A **leak** is memory you do not need but can still **reach**. The usual four: an **event listener** or `setInterval` that is never removed, a growing **global** array or cache, a **closure** that holds a big object, and removed **DOM** nodes that a variable still holds. Find it with two **heap snapshots** in DevTools. A **WeakMap** does not hold its keys.",
      say: "The collector removes everything unreachable from the roots. Leaks are references I forgot: listeners, timers, growing caches, closures and detached DOM nodes. I compare heap snapshots to find them.",
      draw: k => `
        ${k.node('r', -380, -200, 'root', 50, k.C.focus, 30)}${[['a', -200, -280], ['b', -200, -130], ['c', -20, -280]].map(([n, x, y]) => k.node('n' + n, x, y, '', 34, k.C.lblue)).join('')}${k.line('l0', -334, -218, -232, -268, k.C.ink, 5)}${k.line('l1', -334, -182, -232, -145, k.C.ink, 5)}${k.line('l2', -166, -280, -54, -280, k.C.ink, 5)}
        ${k.node('nx', 130, -130, '', 34, k.C.card)}${k.node('ny', 270, -130, '', 34, k.C.card)}${k.line('l3', 164, -140, 236, -140, k.C.ink, 4)}${k.line('l4', 164, -120, 236, -120, k.C.ink, 4)}${k.t('gt', 200, -60, 'nobody holds them: gone', 's28 ct')}
        ${k.t('ok', -200, -60, 'reachable: stays', 's28 cg')}
        ${[['listener', 'not removed'], ['setInterval', 'never stopped'], ['global cache', 'only grows'], ['old DOM', 'still in a variable']].map(([n, d], i) => k.box('k' + i, -460 + i * 232, 10, 220, 115, k.in(-350 + i * 232, 60, n, 's30') + k.in(-350 + i * 232, 102, d, 's25 ct'), k.C.lterra)).join('')}
        ${k.code('c', -400, 155, ['useEffect(() => { const t = setInterval(tick, 1000)', '  return () => clearInterval(t) }, [])'], 800, 25)}
        ${k.t('e', 0, 310, 'whatever you start, also stop it', 's36 cg')}`,
      anim: a => { a.pop('r', 0.4); a.draw('l0 l1', 0.9, 0.3); a.pop('na nb', 1.1, 0.1); a.draw('l2', 1.5, 0.3); a.pop('nc', 1.7); a.pop('nx ny', 2.1, 0.1); a.draw('l3 l4', 2.4, 0.3); a.fill('na nb', 3.2, 'lgreen'); a.fill('nc', 3.6, 'lgreen'); a.fin('ok', 3.8); a.out('nx ny l3 l4', 4.8); a.fin('gt', 5); a.pop('k0', 6); a.pop('k1', 6.4); a.pop('k2', 6.8); a.pop('k3', 7.2); a.pop('c', 8.2); a.hl('c', 1, 8.8, 25); a.fin('e', 9.8); }
    }
  ],
  qa: [
    ["What is hoisting?", "Declarations are registered before the code runs. Functions work at once, var is undefined, let and const are in the dead zone."],
    ["What is the temporal dead zone?", "The time from the start of the block until the line of the let or const. Access gives a ReferenceError."],
    ["Why is {} === {} false?", "Two different objects have two different addresses."],
    ["|| or ?? for a default value?", "?? keeps 0 and empty strings. || replaces every falsy value."],
    ["Name three common memory leaks.", "Listeners that are not removed, timers that never stop, and caches that only grow."]
  ]
});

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

BE.chapter({
  n: 4, title: "Objects, copies and events", lines: ["Objects, copies", "and events"],
  topics: [["prototype chain", "class", "shallow, deep"], ["array methods", "event bubbling", "modules"]],
  example: "Running example: the menu of Billu's tea stall",
  blurb: "The prototype chain, what class really does, shallow and deep copies, array methods that change the original, event bubbling, and modules.", lesson: "js-core",
  covers: "prototype chain, __proto__ and prototype, class syntax, extends and super, shallow and deep copy, structuredClone, spread, JSON copy pitfalls, map, filter, reduce, mutating array methods, toSorted, event bubbling, capturing, delegation, CommonJS and ES modules, tree shaking",
  intro: "Where does an array get its map method from? Why did your copied object change the original? Why does one click start two handlers? This chapter answers the questions that sound easy and are not.",
  points: ["How an object finds a method it does not have", "What class is under the hood", "Three ways to copy, and what each one loses", "Which array methods change the original", "One handler for a thousand buttons"],
  scenes: [
    {
      name: "Prototype chain", h2: "Ask the parents: the prototype chain",
      simple: "A child is asked for a recipe. It does not know it, so it asks the mother. She asks the grandmother. If nobody knows, the answer is \"undefined\".",
      tech: "Every object has a hidden link to another object, its **prototype**. When you read `list.map` and `list` does not have it, the engine looks at `Array.prototype`, then `Object.prototype`, then `null`: the **prototype chain**. So a million arrays share **one** `map` function. **Writing** never goes up: `list.x = 1` puts it on the object itself. Words: `Object.getPrototypeOf(obj)` is the link of an object. `Dog.prototype` is the object that `new Dog()` will link to. Check your own property with `Object.hasOwn(obj, \"x\")`.",
      say: "Property reads walk up the prototype chain until they find the name or reach null. Writes go to the object itself. That is how all arrays share the methods on Array.prototype.",
      draw: k => `
        ${[['[3, 1, 2]', '0, 1, 2, length', 'lgreen'], ['Array.prototype', 'map, filter, push', 'lblue'], ['Object.prototype', 'toString, hasOwnProperty', 'lamber'], ['null', '', 'card']].map(([n, d, c], i) => k.box('b' + i, -460, -315 + i * 118, 480, i === 3 ? 70 : 90, k.in(-220, -276 + i * 118 + (i === 3 ? 6 : 0), n, 's32 m') + (d ? k.in(-220, -240 + i * 118, d, 's26 cd') : ''), k.C[c]) + (i ? k.arrow('a' + i, -220, -222 + (i - 1) * 118, -220, -200 + (i - 1) * 118, k.C.ink, 5) : '')).join('')}
        ${k.box('q', 90, -315, 370, 90, k.in(275, -260, 'list.map ?', 's38 m'), k.C.focus)}${k.no('x0', 60, -270, 24)}${k.ok('o1', 60, -152, 24)}
        ${k.t('t0', 275, -145, 'found here', 's30 cg')}
        ${k.box('w', 90, -90, 370, 200, k.in(275, -40, 'reading goes up', 's32') + k.in(275, 10, 'writing stays here', 's32') + k.in(275, 70, 'list.x = 1', 's32 m cg'), k.C.card)}
        ${k.t('t', 0, 200, 'a million arrays share one map function', 's34')}${k.t('e', 0, 280, 'nobody has it? undefined', 's38 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.arr('a1', 1, 0.2); a.pop('b1', 1.2); a.arr('a2', 1.8, 0.2); a.pop('b2', 2); a.arr('a3', 2.6, 0.2); a.pop('b3', 2.8); a.pop('q', 3.6); a.flash('b0', 4.2, 'terra', 1); a.pop('x0', 4.5); a.flash('b1', 5.2, 'green', 1); a.pop('o1', 5.5); a.fin('t0', 5.7); a.pop('w', 6.8); a.fin('t', 8); a.fin('e', 9); }
    },
    {
      name: "class", h2: "class is a nicer way to write it",
      simple: "A new nameplate on the same old door. `class` looks like Java, but behind it there are still objects that ask their parents.",
      tech: "`class Dog { bark() {} }` puts `bark` on `Dog.prototype`. All dogs share it. A **field** such as `name = \"\"` belongs to each object. `extends` links the prototypes, `super(...)` calls the parent constructor and must come **before** `this`. `#age` is really **private**. `static` belongs to the class itself. What `new` does: make an empty object, **link** its prototype, run the constructor with `this`, return the object. Different from Java: the class is built at **run time** and you can change a prototype later. But please do not.",
      say: "Classes are syntax over prototypes: methods live on the prototype and are shared, fields live on each instance. new creates an object, links the prototype, runs the constructor and returns it.",
      draw: k => `
        ${k.code('c', -460, -315, ['class Animal { eat() {} }', 'class Dog extends Animal {', '  name = "Tiger"', '  #age = 3', '  bark() {}', '}'], 500, 28)}
        ${k.box('d', 90, -315, 370, 110, k.in(275, -268, 'tiger', 's34') + k.in(275, -226, 'name, #age', 's28 m cd'), k.C.lgreen)}${k.box('p', 90, -170, 370, 110, k.in(275, -123, 'Dog.prototype', 's30 m') + k.in(275, -81, 'bark', 's28 m cd'), k.C.lblue)}${k.box('q', 90, -25, 370, 110, k.in(275, 22, 'Animal.prototype', 's30 m') + k.in(275, 64, 'eat', 's28 m cd'), k.C.lamber)}
        ${k.arrow('a0', 275, -200, 275, -177)}${k.arrow('a1', 275, -55, 275, -32)}
        ${k.t('n', -210, 45, 'new Dog()', 's36 m')}
        ${['empty object', 'link it', 'run it', 'return'].map((s, i) => k.box('s' + i, -460 + i * 232, 120, 220, 84, k.in(-350 + i * 232, 172, (i + 1) + '. ' + s, 's28'), k.C.focus, 42)).join('')}
        ${k.t('e', 0, 285, 'methods are shared, fields are not', 's38 cg')}`,
      anim: a => { a.pop('c', 0.4); a.hl('c', 2, 1.4, 28); a.pop('d', 1.7); a.hl('c', 4, 2.6, 28); a.arr('a0', 2.8, 0.2); a.pop('p', 2.9); a.hl('c', 0, 3.8, 28); a.arr('a1', 4, 0.2); a.pop('q', 4.1); a.fin('n', 5.2); a.pop('s0', 5.7); a.pop('s1', 6.4); a.pop('s2', 7.1); a.pop('s3', 7.8); a.fin('e', 9); }
    },
    {
      name: "Copies", h2: "Shallow copy, deep copy",
      simple: "You copy a page that says \"the plan is in drawer 5\". Now there are two pages, but still only one drawer. Somebody changes the plan, and both pages lead to the new one.",
      tech: "`{ ...menu }` and `Object.assign` are **shallow**: the top level is new, but objects inside are the **same**. `structuredClone(menu)` makes a **deep** copy and handles dates, maps and even circles, but not functions. The old `JSON.parse(JSON.stringify(x))` **loses** `undefined` and functions, and turns a `Date` into text. In React you rarely need a deep copy: copy only the **path** that changes: `{ ...s, tea: { ...s.tea, price: 12 } }`. The rest is shared, and React sees quickly what is different.",
      say: "Spread is a shallow copy, nested objects are still shared. For a deep copy I use structuredClone. In React I copy only the changed path, so unchanged parts keep their identity.",
      draw: k => `
        ${k.box('m', -460, -310, 200, 90, k.in(-360, -254, 'menu', 's34 m'), k.C.lblue)}${k.box('c', -460, -120, 200, 90, k.in(-360, -64, 'copy', 's34 m'), k.C.lamber)}
        ${k.box('t', -110, -230, 230, 130, k.in(5, -190, 'tea', 's28 cd'), k.C.lgreen)}${k.seq('tv', 5, -132, ['price 10', 'price 12'], 's32 m ns')}
        ${k.arrow('a0', -254, -262, -118, -195)}${k.arrow('a1', -254, -78, -118, -135)}${k.t('s', 5, -60, 'one tea for both', 's28 ct')}
        ${k.box('t2', 190, -120, 230, 130, k.in(305, -80, 'its own tea', 's26 cd') + k.in(305, -22, 'price 10', 's32 m'), k.C.lpurple)}${k.t('d', 305, -145, 'structuredClone', 's28 m cg')}
        ${[['{ ...menu }', 'only the top is new', 'lamber'], ['JSON copy', 'loses functions, dates', 'lterra'], ['structuredClone', 'everything is new', 'lgreen']].map(([n, x, c], i) => k.box('k' + i, -460 + i * 310, 50, 296, 110, k.in(-312 + i * 310, 98, n, i === 2 ? 's29 m' : 's32 m') + k.in(-312 + i * 310, 140, x, 's26 cd'), k.C[c])).join('')}
        ${k.t('r', 0, 225, '{ ...s, tea: { ...s.tea, price: 12 } }', 's36 m')}${k.t('e', 0, 295, 'copy the path that changes, share the rest', 's36 cg')}`,
      anim: a => { a.pop('m', 0.4); a.pop('t', 0.8); a.seq('tv', 0, 1); a.arr('a0', 1.2, 0.3); a.pop('c', 2); a.arr('a1', 2.4, 0.3); a.fin('s', 2.9); a.seq('tv', 1, 3.8); a.flash('t', 3.8, 'terra', 1); a.shake('m', 4.2); a.pop('t2', 5.2); a.fin('d', 5.4); a.pop('k0', 6.4); a.pop('k1', 6.9); a.pop('k2', 7.4); a.fin('r', 8.4); a.fin('e', 9.3); }
    },
    {
      name: "Array methods", h2: "Array methods: new list or the same one?",
      simple: "`map`: a new plate for each cake, with sugar on top. `filter`: only the good ones go to a new plate. `reduce`: all of them become one number. `sort`: he changes the order on **your** plate.",
      tech: "**New array**: `map`, `filter`, `slice`, `concat`, `flatMap`. **Changes the original**: `sort`, `reverse`, `splice`, `push`, `pop`, `shift`. Since ES2023 there are copies: `toSorted`, `toReversed`, `toSpliced`, `with`. `sort` without a function compares as **text**: `[10, 9, 1].sort()` gives `[1, 10, 9]`. So write `sort((a, b) => a - b)`. `find` returns the first match, `some` and `every` true or false. `reduce` can build anything, for example groups, but `Object.groupBy` is easier to read.",
      say: "map, filter and slice return a new array. sort, reverse and splice mutate, so in React I use toSorted or copy first. The default sort compares strings, so numbers need a comparator.",
      draw: k => `
        ${k.cells('a', [10, 9, 1], -440, -300, 80, { fs: 36, fill: k.C.lblue })}
        ${[['map(x => x * 2)', [20, 18, 2]], ['filter(x => x > 5)', [10, 9]], ['reduce((s, x) => s + x)', [20]]].map(([n, v], i) => k.t('n' + i, -190, -258 + i * 100, n, 's30 st m') + k.cells('r' + i, v, 230, -300 + i * 100, 74, { fs: 32, fill: k.C.lgreen })).join('')}
        ${k.box('b', -460, 10, 450, 130, k.in(-235, 60, '[10, 9, 1].sort()', 's34 m') + k.in(-235, 112, '1, 10, 9', 's36 m ct'), k.C.lterra)}${k.box('g', 10, 10, 450, 130, k.in(235, 60, 'toSorted((a, b) => a - b)', 's27 m') + k.in(235, 112, '1, 9, 10', 's36 m cg'), k.C.lgreen)}
        ${k.t('t', 0, 195, 'change the original: sort, reverse, splice, push', 's32 ct')}${k.t('e', 0, 275, 'without a function, sort compares words', 's36 cg')}`,
      anim: a => { a.pop('a_0 a_1 a_2', 0.4, 0.1); for (let i = 0; i < 3; i++) { a.fin('n' + i, 1.2 + i * 1.3); a.pop([['r0_0 r0_1 r0_2'], ['r1_0 r1_1'], ['r2_0']][i].join(' '), 1.6 + i * 1.3, 0.1); } a.pop('b', 5.4); a.shake('b', 6.2); a.pop('g', 6.8); a.fin('t', 8); a.fin('e', 9); }
    },
    {
      name: "Event bubbling", h2: "A click goes down and comes up again",
      simple: "You ring at flat 5. The bell is also heard on the floor, then in the whole house. One guard at the front door can listen for all 100 flats.",
      tech: "An event travels in three steps: **capturing** down from `window`, the **target**, and **bubbling** back up. Handlers normally run while it bubbles. **Event delegation** uses this: put **one** handler on the list and read `e.target.closest(\"li\")`. It also works for items that are added later. `stopPropagation()` stops the way, `preventDefault()` stops what the browser would do (follow the link, send the form). `target` is where it happened, `currentTarget` is where the handler sits. React uses delegation too: it listens at the root.",
      say: "Events capture down and bubble up. With delegation I attach one listener to the parent and check target.closest, so it also covers items added later. preventDefault is about the browser, stopPropagation about the path.",
      draw: k => `
        ${k.box('d', -460, -315, 420, 400, '', k.C.lblue)}${k.t('dt', -250, -272, 'div', 's32 m ns')}${k.box('u', -420, -245, 340, 300, '', k.C.lamber)}${k.t('ut', -250, -200, 'ul', 's32 m ns')}${[0, 1].map(i => k.box('l' + i, -380, -175 + i * 105, 260, 88, '', k.C.lgreen, 12) + k.t('lt' + i, -250, -120 + i * 105, 'li ' + (i + 1), 's30 m ns')).join('')}
        ${k.arrow('dn', 10, -290, 10, -60, k.C.ink, 7)}${k.t('t0', 35, -220, '1. down: capturing', 's30 st')}${k.node('c', 10, -20, '', 22, k.C.focus)}${k.t('t1', 45, -10, '2. target', 's30 st')}${k.arrow('up', 380, -60, 380, -290, k.C.green, 7)}${k.t('t2', 365, 0, '3. up: bubbling', 's30 cg')}
        ${k.code('q', -460, 115, ['ul.onclick = e => {', '  const li = e.target.closest("li")', '  if (li) open(li.dataset.id)', '}'], 565, 25)}
        ${k.box('p', 120, 115, 340, 80, k.in(290, 165, 'preventDefault', 's30 m'), k.C.card, 12)}${k.box('s', 120, 208, 340, 80, k.in(290, 258, 'stopPropagation', 's30 m'), k.C.card, 12)}
        `,
      anim: a => { a.pop('d', 0.4); a.fin('dt', 0.6); a.pop('u', 0.9); a.fin('ut', 1.1); a.pop('l0 l1', 1.4, 0.1); a.fin('lt0 lt1', 1.7); a.arr('dn', 2.6, 0.7); a.fin('t0', 2.7); a.flash('d', 2.7, 'blue', 1); a.flash('u', 3, 'blue', 1); a.pop('c', 3.4); a.fin('t1', 3.5); a.flash('l1', 3.4, 'terra', 1); a.arr('up', 4.4, 0.7); a.fin('t2', 4.6); a.flash('u', 4.6, 'green', 1); a.flash('d', 5, 'green', 1); a.pop('q', 6.2); a.hl('q', 1, 7, 25); a.pop('p', 8); a.pop('s', 8.6); }
    },
    {
      name: "Modules", h2: "Modules: each file has its own room",
      simple: "Before, all files lived in one big room, and names bumped into each other. Now every file has its own room, and you say clearly what goes out and what comes in.",
      tech: "**ES modules**: `import` and `export`. The connections are known **before** the code runs, so a bundler can remove what nobody uses (**tree shaking**). They load **asynchronously** in the browser, run only **once**, and always in strict mode. Imports are **live**: they show the current value. **CommonJS**: `require` and `module.exports`, the older way in Node. It runs line by line and can stand inside an `if`, so it is hard to shake. `import(\"./chart.js\")` loads a file only when you need it: **code splitting**. `defer` is automatic for `type=\"module\"`.",
      say: "ES modules are static, so bundlers can tree-shake them, and they are cached singletons with live bindings. CommonJS is dynamic and synchronous. For big parts I use dynamic import to split the code.",
      draw: k => `
        ${k.box('e', -460, -315, 450, 190, k.in(-235, -268, 'ES modules', 's36') + k.in(-235, -215, 'import { tea } from "./menu"', 's25 m') + k.in(-235, -160, 'known before it runs', 's28 cg'), k.C.lgreen)}${k.box('c', 10, -315, 450, 190, k.in(235, -268, 'CommonJS', 's36') + k.in(235, -215, 'const m = require("./menu")', 's25 m') + k.in(235, -160, 'known while it runs', 's28 ct'), k.C.lamber)}
        ${k.box('l', -460, -90, 340, 200, k.in(-290, -48, 'library', 's28 cd'), k.C.card)}${['tea', 'milk', 'cake', 'soup', 'rice', 'dal'].map((s, i) => k.box('p' + i, -442 + (i % 3) * 104, -28 + ((i / 3) | 0) * 64, 96, 54, k.in(-394 + (i % 3) * 104, 8 + ((i / 3) | 0) * 64, s, 's25'), k.C.lblue, 8)).join('')}
        ${k.arrow('a', -108, 10, -20, 10, k.C.ink, 7)}${k.t('at', -64, -15, 'shake', 's26 cd')}${k.box('b', -10, -60, 170, 140, k.in(75, -15, 'your bundle', 's25 cd') + k.in(75, 40, 'tea', 's36'), k.C.lgreen)}
        ${k.box('d', 190, -90, 270, 200, k.in(325, -40, 'import("./chart")', 's23 m') + k.in(325, 15, 'loads later,', 's28') + k.in(325, 55, 'when you click', 's28'), k.C.lpurple)}
        ${k.t('t', 0, 180, 'a module runs once, everybody gets the same one', 's34')}${k.t('e', 0, 265, 'static imports make small bundles', 's38 cg')}`,
      anim: a => { a.pop('e', 0.4); a.pop('c', 1.4); a.pop('l', 2.8); a.pop('p0 p1 p2 p3 p4 p5', 3.1, 0.08); a.arr('a', 4.2, 0.3); a.fin('at', 4.3); a.dim('p1 p2 p3 p4 p5', 4.7); a.pop('b', 5); a.pop('d', 6.4); a.fin('t', 7.8); a.fin('e', 9); }
    }
  ],
  qa: [
    ["Where does an array find its map method?", "On Array.prototype, through the prototype chain."],
    ["What is shallow about { ...obj }?", "Only the top level is new. Objects inside are still shared."],
    ["Which array methods change the original?", "sort, reverse, splice, push, pop, shift and unshift."],
    ["What is event delegation?", "One listener on the parent that checks e.target, thanks to bubbling."],
    ["Why can ES modules be tree-shaken?", "Imports and exports are static, so unused ones are known before the code runs."]
  ]
});

BE.chapter({
  n: 5, title: "TypeScript, the useful parts", lines: ["TypeScript, the", "useful parts"],
  topics: [["types vanish", "any, unknown, never", "narrowing"], ["generics", "utility types", "check real data"]],
  example: "Running example: the order form of Billu's shop",
  blurb: "Types disappear at run time, any against unknown, narrowing and tagged unions, generics, utility types, and checking real data.", lesson: "typescript",
  covers: "TypeScript compile time and run time, structural typing, type inference, any, unknown and never, union types, narrowing, type guards, discriminated unions, generics and constraints, keyof, Partial, Pick, Omit, Record, ReturnType, interface or type, strict mode, runtime validation with Zod",
  intro: "TypeScript is a proofreader. It reads your code before it runs and says \"this can be undefined\". Then it goes home. When the program runs, it is not there any more.",
  points: ["What is left of your types in the browser", "Why unknown is better than any", "How to make impossible states impossible", "Write one function for every type", "Five utility types that you will use every week"],
  scenes: [
    {
      name: "Types vanish", h2: "Types are gone when the code runs",
      simple: "A tailor marks the cloth with chalk: cut here, sew here. When the shirt is ready, the chalk is washed out. Nobody who wears it can see the marks.",
      tech: "The compiler checks your code and then **erases** all types. What runs is plain JavaScript, so you **cannot** write `if (x instanceof Order)` when `Order` is an interface. It also means: data from an API is **not** checked, even if you write `as Order`. TypeScript is **structural**: an object fits if it has the right **shape**, the name does not matter. Let it **infer**: `const price = 10` needs no `: number`. Write types where data comes in and goes out: function parameters, props, API answers. Always switch on `strict`.",
      say: "Types are erased at compile time, so they do not validate runtime data. TypeScript is structurally typed: compatibility depends on shape, not on the name. I rely on inference inside and annotate the boundaries.",
      draw: k => `
        ${k.code('a', -460, -315, ['interface Order {', '  id: number; tea: string', '}', 'function pay(o: Order): string {', '  return "paid " + o.id', '}'], 500, 24)}
        ${k.arrow('x', 50, -190, 108, -190, k.C.ink, 8)}${k.t('xt', 78, -215, 'tsc', 's26 m cd')}
        ${k.code('b', 120, -245, ['function pay(o) {', '  return "paid " + o.id', '}'], 340, 22)}
        ${k.box('s', -460, 10, 450, 130, k.in(-235, 60, 'the shape counts', 's34') + k.in(-235, 110, 'not the name', 's28 cd'), k.C.lgreen)}${k.box('i', 10, 10, 450, 130, k.in(235, 60, 'const price = 10', 's32 m') + k.in(235, 110, 'it knows: number', 's28 cd'), k.C.lblue)}
        ${k.box('w', -460, 165, 920, 74, k.in(0, 215, 'await res.json() as Order   // nobody checks this', 's30 m'), k.C.lterra, 12)}${k.no('n', 450, 165, 26)}
        ${k.t('e', 0, 305, 'a type is a promise, not a guard', 's38 ct')}`,
      anim: a => { a.pop('a', 0.4); a.arr('x', 1.6, 0.4); a.fin('xt', 1.7); a.pop('b', 2.2); a.hl('a', 0, 3, 24); a.hl('a', 1, 3.4, 24); a.pop('s', 4.6); a.pop('i', 5.6); a.pop('w', 7); a.pop('n', 7.6); a.fin('e', 8.8); }
    },
    {
      name: "any, unknown", h2: "any, unknown and never",
      simple: "`any`: the guard is asleep, everything passes. `unknown`: a closed box, you must look inside before you use it. `never`: a box that can never exist.",
      tech: "`any` switches the checker **off**, and it spreads: everything you make from it is `any` too. `unknown` accepts every value as well, but you cannot use it until you **check** it: `typeof x === \"string\"`. So use it for data from outside and in `catch (e)`. `never` is the type with **no** value: a function that always throws, or a case that cannot happen. It gives you a free test: in the `default` of a `switch` write `const x: never = shape`. If somebody adds a new shape, the compiler complains there.",
      say: "any disables checking, unknown forces me to narrow first, and never has no values. I use never in the default branch of a switch for exhaustiveness checking.",
      draw: k => `
        ${[['any', 'the guard sleeps', 'x.foo.bar()', 'compiles, then crashes', 'lterra', 'ct'], ['unknown', 'look inside first', 'x.foo', 'error: check it first', 'lgreen', 'cg'], ['never', 'cannot exist', 'default case', 'nothing is forgotten', 'lblue', 'cg']].map(([n, d, c, r, col, cl], i) => k.box('b' + i, -460 + i * 310, -315, 296, 250, k.in(-312 + i * 310, -262, n, 's40 m') + k.in(-312 + i * 310, -212, d, 's27 cd') + k.in(-312 + i * 310, -150, c, 's30 m') + k.in(-312 + i * 310, -98, r, 's26 ' + cl), k.C[col])).join('')}
        ${k.code('c', -460, -30, ['switch (shape.kind) {', '  case "circle": return area(shape)', '  case "square": return shape.size ** 2', '  default: { const x: never = shape }', '}'], 650, 26)}
        ${k.box('n', 210, 10, 250, 150, k.in(335, 60, 'add "triangle":', 's26') + k.in(335, 105, 'error right here', 's28 ct'), k.C.focus)}
        ${k.t('e', 0, 285, 'any hides the bug, unknown shows it to you', 's36 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.shake('b0', 1.6); a.pop('b1', 2.4); a.pop('b2', 4); a.pop('c', 5.4); a.hl('c', 3, 6.6, 26); a.pop('n', 7.4); a.fin('e', 8.8); }
    },
    {
      name: "Narrowing", h2: "Narrowing, and tagged unions",
      simple: "A parcel can be a book or a glass. You look at the label. After you have read \"glass\", you know how to carry it, and you do not need to ask again.",
      tech: "A **union** `string | number` can be one or the other. A check makes it smaller: `typeof`, `in`, `instanceof`, `=== null`, or your own **type guard** `function isUser(x): x is User`. The strongest tool is the **discriminated union**: every variant has a common field with a fixed text, such as `status`. Then you cannot read `data` while it is loading. Compare it with three booleans `isLoading`, `isError`, `data?`: they allow nonsense such as loading **and** error at the same time.",
      say: "I model state as a discriminated union with a literal status field, so TypeScript narrows each branch and impossible combinations cannot be expressed.",
      draw: k => `
        ${k.code('c', -460, -315, ['type State =', '  | { status: "loading" }', '  | { status: "error", message: string }', '  | { status: "done", data: Order[] }'], 650, 25)}
        ${[['loading', 'nothing more', 'lamber'], ['error', 'message', 'lterra'], ['done', 'data', 'lgreen']].map(([n, d, c], i) => k.box('s' + i, 210, -315 + i * 72, 250, 62, k.in(275, -274 + i * 72, n, 's28') + k.in(395, -274 + i * 72, d, i ? 's25 m' : 's20 cd'), k.C[c], 31)).join('')}
        ${k.code('d', -460, -70, ['if (s.status === "done") {', '  show(s.data)       // it is there', '}'], 760, 28)}${k.ok('o', 300, -70, 26)}
        ${k.box('b', -460, 125, 920, 90, k.in(-180, 181, 'isLoading, isError, data?', 's32 m') + k.in(260, 180, 'loading and error together?', 's28 ct'), k.C.lterra)}${k.no('x', 450, 125, 26)}
        ${k.t('e', 0, 290, 'make impossible states impossible', 's40 cg')}`,
      anim: a => { a.pop('c', 0.4); a.hl('c', 1, 1.4, 25); a.pop('s0', 1.6); a.hl('c', 2, 2.4, 25); a.pop('s1', 2.6); a.hl('c', 3, 3.4, 25); a.pop('s2', 3.6); a.pop('d', 4.8); a.hl('d', 1, 5.8, 28); a.bump('s2', 6); a.pop('o', 6.2); a.pop('b', 7.4); a.pop('x', 8); a.fin('e', 9); }
    },
    {
      name: "Generics", h2: "Generics: a box with a label",
      simple: "One kind of box for everything. You write \"shoes\" on the label when you use it, and from then on everybody knows that shoes come out of it.",
      tech: "`function first<T>(list: T[]): T | undefined` works for every type and **keeps** the type: give it `Order[]`, and you get an `Order`. With `any` this knowledge would be lost. Usually you do not write the type, it is **inferred**. A **constraint** limits it: `<T extends { id: string }>`. With `keyof`: `function get<T, K extends keyof T>(obj: T, key: K): T[K]`, so a wrong key is an error. You meet generics in `Promise<User>`, `Array<string>`, `useState<Order | null>(null)`. Do not use one if the letter appears only **once**.",
      say: "Generics are type parameters that keep the relation between input and output. I add constraints with extends, and keyof for type-safe property access. If a type parameter is used only once, it is not needed.",
      draw: k => `
        ${k.code('c', -460, -315, ['function first<T>(list: T[]): T | undefined {', '  return list[0]', '}'], 800, 28)}
        ${[['Order[]', 'Order', 'lgreen'], ['string[]', 'string', 'lblue'], ['User[]', 'User', 'lamber']].map(([a, b, c], i) => k.pill('i' + i, -340, -75 + i * 78, a, k.C[c], 32, true) + k.arrow('a' + i, -232, -75 + i * 78, -135, -75 + i * 78) + k.pill('o' + i, 235, -75 + i * 78, b, k.C[c], 32, true) + k.arrow('b' + i, 85, -75 + i * 78, 150, -75 + i * 78)).join('')}
        ${k.box('f', -125, -125, 200, 250, k.in(-25, -15, 'first', 's34 m') + k.in(-25, 40, '<T>', 's48 m ca'), k.C.focus)}
        ${k.code('g', -460, 148, ['get(order, "price")   // number', 'get(order, "prise")   // error: no such key'], 760, 28)}
        ${k.t('e', 0, 318, 'what goes in decides what comes out', 's36 cg')}`,
      anim: a => { a.pop('c', 0.4); a.pop('f', 1.6); for (let i = 0; i < 3; i++) { const t = 2.4 + i * 1.3; a.pop('i' + i, t); a.arr('a' + i, t + 0.3, 0.2); a.arr('b' + i, t + 0.6, 0.2); a.pop('o' + i, t + 0.8); } a.pop('g', 6.8); a.hl('g', 1, 7.8, 28); a.fin('e', 9); }
    },
    {
      name: "Utility types", h2: "Build new types from old ones",
      simple: "You have the plan of a house. For the garden shed you do not draw a new plan. You take the old one and cross out some rooms.",
      tech: "`Partial<T>`: everything optional, good for an update. `Pick<T, \"id\" | \"name\">` takes some fields, `Omit<T, \"password\">` drops some. `Record<string, number>` is a map from key to value. `Readonly<T>`, `Required<T>`, `NonNullable<T>`. `ReturnType<typeof fn>` and `Awaited<...>` read the type of a function. `typeof config` makes a type from a value, and `keyof` lists its keys. With `as const` the values stay exact texts. The rule: **one** source, everything else is derived. Behind them are **mapped** and **conditional** types.",
      say: "I derive types instead of repeating them: Partial for updates, Pick and Omit for views, Record for maps, ReturnType and keyof typeof to follow the code. Then one change updates everything.",
      draw: k => `
        ${k.box('u', -460, -260, 220, 320, k.in(-350, -210, 'User', 's36') + ['id', 'name', 'email', 'password'].map((f, i) => k.in(-350, -145 + i * 52, f, 's30 m')).join(''), k.C.focus)}
        ${[['Partial<User>', 'id?  name?  email?', 'lblue'], ['Pick<User, "id" | "name">', 'id  name', 'lgreen'], ['Omit<User, "password">', 'id  name  email', 'lgreen'], ['Record<string, User>', '"asha": User', 'lamber']].map(([n, d, c], i) => k.box('t' + i, -170, -315 + i * 104, 630, 88, k.in(20 + (i === 1 ? 25 : 0), -262 + i * 104, n, 's27 m') + k.in(345, -262 + i * 104, d, i ? 's24 cd m' : 's22 cd m'), k.C[c], 12) + k.arrow('a' + i, -234, -160 + i * 30, -178, -271 + i * 104, k.C.ink, 4)).join('')}
        ${k.t('k', 0, 170, 'type Size = keyof typeof SIZES', 's36 m')}
        ${k.t('e', 0, 255, 'one source, everything else is derived', 's38 cg')}`,
      anim: a => { a.pop('u', 0.4); for (let i = 0; i < 4; i++) { a.arr('a' + i, 1.4 + i * 1.3, 0.2); a.pop('t' + i, 1.6 + i * 1.3); } a.fin('k', 7); a.fin('e', 8.2); }
    },
    {
      name: "Real data", h2: "interface or type, and real data",
      simple: "A sign \"only guests with a ticket\" does not stop anybody. At the door you need a person who really looks at the ticket.",
      tech: "`interface` can be **extended** and merged, `type` can also be a **union**. For objects both are fine: choose one for the team. More important: data from an API, a form or `localStorage` must be checked at **run time**. **Zod** does both jobs: you write one **schema**, `schema.parse(data)` checks it, and `z.infer<typeof schema>` gives you the type. In `tsconfig` use `strict: true`, and also `noUncheckedIndexedAccess`, because `list[5]` can be `undefined`. Prefer `satisfies` over `as`: it checks and keeps the exact type. `as` only silences the compiler.",
      say: "For objects interface and type are nearly the same; unions need type. At the boundaries I validate with a schema such as Zod and infer the type from it, because as is a claim, not a check.",
      draw: k => `
        ${k.sym('s', 'server', -400, -210, 90, 126, 'API', 's28')}${k.arrow('a0', -345, -210, -262, -210)}${k.box('z', -250, -290, 250, 160, k.in(-125, -235, 'Zod', 's40') + k.in(-125, -180, 'schema.parse', 's28 m'), k.C.focus)}${k.arrow('a1', 8, -235, 92, -255, k.C.green, 6)}${k.arrow('a2', 8, -185, 92, -150, k.C.terra, 6)}
        ${k.box('o', 100, -315, 360, 90, k.in(280, -258, 'your app, safe type', 's32'), k.C.lgreen)}${k.box('n', 100, -190, 360, 90, k.in(280, -133, 'clear error, here', 's32'), k.C.lterra)}
        ${k.code('c', -460, -70, ['const Order = z.object({ id: z.number() })', 'type Order = z.infer<typeof Order>', 'const order = Order.parse(await res.json())'], 920, 28)}
        ${[['as Order', 'I claim it', 'lterra'], ['satisfies Order', 'please check it', 'lgreen'], ['strict: true', 'always', 'lblue']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 115, 296, 110, k.in(-312 + i * 310, 163, n, 's29 m') + k.in(-312 + i * 310, 205, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 300, 'check at the door, then trust inside', 's38 cg')}`,
      anim: a => { a.pop('s', 0.4); a.arr('a0', 1, 0.3); a.pop('z', 1.3); a.arr('a1', 2.1, 0.3); a.pop('o', 2.4); a.arr('a2', 3.1, 0.3); a.pop('n', 3.4); a.pop('c', 4.6); a.hl('c', 0, 5.2, 28); a.hl('c', 1, 5.9, 28); a.hl('c', 2, 6.6, 28); a.pop('k0', 7.6); a.pop('k1', 8.1); a.pop('k2', 8.6); a.fin('e', 9.6); }
    }
  ],
  qa: [
    ["Can you check an interface with instanceof?", "No. Types are erased, nothing of the interface exists at run time."],
    ["any or unknown?", "unknown. It accepts everything too, but forces you to check before use."],
    ["What is a discriminated union?", "Variants with one common literal field, for example status, so a check narrows the whole object."],
    ["When is a generic not needed?", "When the type parameter appears only once."],
    ["Does \"as Order\" check the data?", "No. It only tells the compiler to believe you. Use a schema at run time."]
  ]
});
