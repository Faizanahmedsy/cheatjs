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
