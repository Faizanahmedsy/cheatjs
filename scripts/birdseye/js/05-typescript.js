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
