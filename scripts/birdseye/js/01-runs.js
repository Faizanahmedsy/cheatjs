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
