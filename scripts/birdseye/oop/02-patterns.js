BE.chapter({
  n: 2, title: "Design patterns that are asked", lines: ["Design", "patterns"],
  topics: [["factory, builder", "singleton", "strategy"], ["observer", "decorator, adapter", "state"]],
  example: "Running example: the ordering app of Billu's tea stall",
  blurb: "Factory and builder, singleton, strategy, observer, decorator, adapter and facade, and state machines, each with the problem it solves.", lesson: "solid-and-patterns",
  covers: "design patterns, factory method, abstract factory, builder, singleton with double-checked locking, strategy, observer and publish-subscribe, decorator, adapter, facade, proxy, state pattern, creational, structural and behavioural patterns",
  intro: "A pattern is a famous answer to a problem that comes back again and again. Do not learn 23 names. Learn six problems, and the names come by themselves.",
  points: ["Who creates the objects?", "One object for the whole app", "How to delete a long if-else", "Tell many people about one change", "Add a feature without touching the class"],
  scenes: [
    {
      name: "Factory and builder", h2: "Factory and builder: who makes the object?",
      simple: "You say \"one masala tea\". You do not know which pot is used. That is a factory. For a sandwich you say step by step: this bread, no onions, extra cheese, done. That is a builder.",
      tech: "**Factory**: one place decides which class to create: `PaymentFactory.create(\"upi\")` returns a `Payment`. The rest of the code knows only the **interface**. A new type means a change in one place. **Abstract factory** makes whole families that fit together, for example dark buttons with dark menus. **Builder**: for objects with many optional parts. Instead of a constructor with nine arguments you write `new Order.Builder().item(..).sugar(0).build()`. `build()` can check the rules, and the finished object can be **immutable**.",
      say: "A factory hides which concrete class is created, so callers depend on the interface. A builder helps with many optional parameters and can return an immutable, validated object.",
      draw: k => `
        ${k.pill('q', -350, -200, '"upi"', k.C.lamber, 34, true)}${k.arrow('a', -270, -200, -190, -200)}${k.box('f', -180, -270, 240, 140, k.in(-60, -215, 'Payment', 's34') + k.in(-60, -170, 'Factory', 's34'), k.C.focus)}
        ${['Upi', 'Card', 'Cash'].map((s, i) => k.box('c' + i, 220, -315 + i * 88, 230, 72, k.in(335, -268 + i * 88, s + 'Payment', 's30'), k.C.lgreen, 12) + k.arrow('b' + i, 66, -200 + (i - 1) * 24, 212, -279 + i * 88)).join('')}
        ${k.t('h', 0, 10, 'builder: step by step, then build()', 's32 cd')}
        ${['item("tea")', 'size("big")', 'sugar(0)'].map((s, i) => k.box('s' + i, -460 + i * 220, 45, 205, 80, k.in(-357 + i * 220, 95, s, 's26 m'), k.C.lblue, 12)).join('')}${k.arrow('d', 192, 85, 240, 85)}${k.box('r', 250, 35, 205, 100, k.in(352, 97, 'Order', 's36'), k.C.lgreen)}
        ${k.t('x', 0, 200, 'new Order("tea", "big", 0, null, null, true, false)', 's28 m ct')}${k.line('xl', -385, 192, 385, 192, k.C.terra, 5)}
        ${k.t('e', 0, 285, 'a new payment type changes one place', 's36 cg')}`,
      anim: a => { a.pop('q', 0.4); a.arr('a', 0.9, 0.3); a.pop('f', 1.2); a.pop('c0 c1 c2', 1.9, 0.15); a.arr('b0', 3, 0.4); a.flash('c0', 3.5, 'green', 3); a.fin('h', 4.6); a.pop('s0', 5); a.pop('s1', 5.5); a.pop('s2', 6); a.arr('d', 6.6, 0.2); a.pop('r', 6.9); a.fin('x', 7.8); a.draw('xl', 8.3, 0.5); a.fin('e', 9.2); }
    },
    {
      name: "Singleton", h2: "Singleton: only one in the whole app",
      simple: "A country has one president. Whoever asks, gets the same person. That is useful for a settings object. But if everybody can change him from everywhere, there is chaos.",
      tech: "The constructor is **private**, and `getInstance()` always returns the same object. With threads, two calls at the same moment can create **two** objects. In Java the clean ways are an **enum** or a static holder class. **Double-checked locking** needs `volatile`. In JavaScript a **module** is already a singleton, because it runs only once. The critique: it is a hidden global. Tests influence each other and the dependency is not visible. Better: create one object at the start and **pass it in** (**dependency injection**).",
      say: "A singleton guarantees one instance, but it is hidden global state and hard to test. I prefer to create one instance at startup and inject it. In Java the safest singleton is an enum.",
      draw: k => `
        ${k.node('s', 0, -190, 'Config', 84, k.C.focus, 34)}${[[-370, -280], [-370, -190], [-370, -100], [370, -280], [370, -190], [370, -100]].map(([x, y], i) => k.box('u' + i, x - 85, y - 34, 170, 68, k.in(x, y + 10, ['login', 'cart', 'pay', 'mail', 'search', 'admin'][i], 's28'), k.C.lblue, 12) + k.arrow('a' + i, x < 0 ? x + 92 : x - 92, y, x < 0 ? -92 : 92, -190 + (y + 190) * 0.35)).join('')}
        ${k.box('t', -460, 10, 450, 170, k.in(-235, 55, 'two threads at once', 's32') + k.in(-235, 105, 'if (x == null) x = new ...', 's27 m') + k.in(-235, 152, 'can make two objects', 's28 ct'), k.C.lterra)}
        ${k.box('d', 10, 10, 450, 170, k.in(235, 55, 'better: pass it in', 's32') + k.in(235, 105, 'new Cart(config)', 's30 m') + k.in(235, 152, 'easy to test', 's28 cg'), k.C.lgreen)}
        ${k.t('e', 0, 250, 'one object is fine. hidden and global is the problem', 's34')}${k.t('e2', 0, 305, 'in JavaScript a module already runs only once', 's30 cd')}`,
      anim: a => { a.pop('s', 0.4); a.pop('u0 u1 u2 u3 u4 u5', 1, 0.1); a.arr('a0 a1 a2 a3 a4 a5', 2, 0.3); a.bump('s', 3.5); a.pop('t', 4.6); a.pop('d', 6.4); a.fin('e', 8); a.fin('e2', 9); }
    },
    {
      name: "Strategy", h2: "Strategy: change the method, not the class",
      simple: "The map app has buttons: car, bus, walk. The app stays the same, only the way to calculate changes. You can add \"bicycle\" without opening the old code.",
      tech: "When you see a long `if (type === ...) else if ...` with a calculation in each branch, think of **Strategy**. Put each way into its own class (or function) with the **same interface**, and give the object the one it should use. New rule: add a class, change nothing old: **open/closed**. Examples: price rules, sorting (`arr.sort(compare)` is a strategy), shipping cost, login methods. Do not use it for two small cases that never change. An `if` is fine there.",
      say: "Strategy replaces a growing conditional with interchangeable classes behind one interface. New behaviour means a new class, so it follows open/closed. A comparator in sort is an everyday example.",
      draw: k => `
        ${k.code('c', -460, -310, ['if (day === "sunday")', '  price = price * 0.9', 'else if (user.isStudent)', '  price = price - 5', 'else if (festival)', '  ...'], 420, 26)}${k.no('x', -50, -300, 30)}
        ${k.arrow('a', -20, -190, 60, -190, k.C.ink, 7)}
        ${k.box('b', 80, -305, 380, 100, k.in(270, -262, 'Bill', 's36') + k.in(270, -222, 'discount.apply(price)', 's27 m'), k.C.focus)}
        ${['Sunday', 'Student', 'Festival'].map((s, i) => k.box('s' + i, 80 + i * 130, -110, 120, 84, k.in(140 + i * 130, -58, s, 's27'), k.C.lgreen, 12) + k.arrow('d' + i, 190 + i * 80, -200, 140 + i * 130, -116)).join('')}
        ${k.box('n', 210, 15, 120, 84, k.in(270, 67, 'New', 's28'), k.C.lpurple, 12)}${k.t('n1', 270, 135, 'no old code touched', 's28 cg')}
        ${k.code('j', -460, 60, ['prices.sort((a, b) => a - b)', 'prices.sort((a, b) => b - a)'], 560, 28)}${k.t('j1', -180, 216, 'the compare function is a strategy', 's28 cd')}
        ${k.t('e', 0, 285, 'a long if-else about "which way"? think of Strategy', 's34 cg')}`,
      anim: a => { a.pop('c', 0.4); a.pop('x', 1.8); a.arr('a', 2.4, 0.3); a.pop('b', 2.7); a.pop('s0 s1 s2', 3.4, 0.15); a.arr('d0 d1 d2', 4.2, 0.3); a.pop('n', 5.6); a.fin('n1', 6); a.pop('j', 7); a.fin('j1', 7.6); a.fin('e', 8.8); }
    },
    {
      name: "Observer", h2: "Observer: tell me when it changes",
      simple: "You do not call the shop every hour: \"is it there?\" You leave your number, and the shop calls everybody on the list when the phone arrives.",
      tech: "The **subject** keeps a list of **observers** and calls each one when something happens. It knows only their interface, not who they are: **loose coupling**. Browser events (`addEventListener`), React state stores and RxJS work like this. The common bug: forgetting to **unsubscribe**, so old objects stay in memory: a **leak**. **Publish-subscribe** goes one step further: a **broker** (Kafka, SNS) stands in the middle, and both sides do not know each other at all, also over the network.",
      say: "In Observer the subject calls its registered listeners directly. In pub/sub a broker sits between them, so they do not know each other. I always make sure listeners are removed, to avoid leaks.",
      draw: k => `
        ${k.box('s', -110, -300, 220, 100, k.in(0, -238, 'order paid', 's34'), k.C.focus)}
        ${[['email', 'doc'], ['kitchen', 'bell'], ['points', 'user'], ['stock', 'db']].map(([n, ic], i) => k.sym('o' + i, ic, -345 + i * 230, -50, 70, 70, n, 's28') + k.arrow('a' + i, -60 + i * 40, -192, -345 + i * 230, -96)).join('')}
        ${[0, 1, 2, 3].map(i => k.dot('d' + i, 0, -200, k.C.green, 14)).join('')}
        ${k.t('t', 0, 65, 'the order does not know who listens', 's32')}
        ${k.box('p', -460, 100, 250, 90, k.in(-335, 155, 'publisher', 's32'), k.C.lblue)}${k.box('b', -125, 100, 250, 90, k.in(0, 155, 'broker', 's32'), k.C.lpurple)}${k.box('c', 210, 100, 250, 90, k.in(335, 155, 'subscriber', 's32'), k.C.lblue)}${k.arrow('x0', -204, 145, -132, 145)}${k.arrow('x1', 131, 145, 203, 145)}
        ${k.t('t2', 0, 240, 'publish-subscribe: a broker in the middle', 's30 cd')}
        ${k.t('e', 0, 310, 'forget to unsubscribe: a memory leak', 's34 ct')}`,
      anim: a => { a.pop('s', 0.4); a.pop('o0 o1 o2 o3', 1, 0.15); a.arr('a0 a1 a2 a3', 2, 0.3); a.bump('s', 3); [0, 1, 2, 3].forEach(i => a.fly('d' + i, [[0, -200], [-345 + i * 230, -60]], 3.4, 0.7)); a.flash('s', 3.4, 'green', 1); a.fin('t', 4.6); a.pop('p', 5.6); a.arr('x0', 6, 0.2); a.pop('b', 6.2); a.arr('x1', 6.6, 0.2); a.pop('c', 6.8); a.fin('t2', 7.4); a.fin('e', 8.8); }
    },
    {
      name: "Wrappers", h2: "Decorator, adapter, facade, proxy",
      simple: "Decorator: a jacket over your shirt, you are still you, but warmer. Adapter: a travel plug. Facade: one button \"movie night\" for light, sound and TV. Proxy: a secretary who decides who may talk to the boss.",
      tech: "All four put an object around another one, for different reasons. **Decorator**: same interface, **more behaviour**, and you can put several over each other: `new Milk(new Tea())`, or middleware in Express. **Adapter**: **another interface**, so that a foreign library fits. **Facade**: a **simple** door to many complicated classes. **Proxy**: same interface, **controls access**: caching, lazy loading, permission checks. In an interview, name the reason. It is the only real difference.",
      say: "Decorator adds behaviour with the same interface, Adapter converts an interface, Facade simplifies a subsystem, and Proxy controls access. The structure is similar, the intent is different.",
      draw: k => `
        ${k.box('d2', -460, -310, 440, 200, k.in(-240, -272, 'Sugar +5', 's26'), k.C.lpurple)}${k.box('d1', -420, -258, 360, 135, k.in(-240, -222, 'Milk +10', 's26'), k.C.lblue)}${k.box('d0', -370, -208, 260, 72, k.in(-240, -160, 'Tea 20', 's32'), k.C.lgreen, 12)}${k.t('dt', -240, -70, 'decorator: price 35', 's30 cg')}
        ${k.box('a0', 30, -260, 130, 90, k.in(95, -205, 'app', 's32'), k.C.lblue)}${k.box('a1', 185, -245, 110, 60, k.in(240, -206, 'plug', 's28'), k.C.focus, 10)}${k.box('a2', 320, -260, 140, 90, k.in(390, -205, 'old API', 's30'), k.C.lamber)}${k.t('at', 245, -70, 'adapter: another shape', 's30 cg')}
        ${k.box('f', -460, 0, 130, 130, k.in(-395, 58, 'movie', 's28') + k.in(-395, 94, 'night', 's28'), k.C.focus)}${['light', 'sound', 'TV'].map((s, i) => k.box('f' + i, -190, -15 + i * 56, 160, 48, k.in(-110, 18 + i * 56, s, 's26'), k.C.card, 8) + k.arrow('g' + i, -324, 50 + i * 15, -196, 9 + i * 56, k.C.ink, 4)).join('')}${k.t('ft', -240, 200, 'facade: one simple door', 's30 cg')}
        ${k.sym('p0', 'user', 80, 60, 56, 68, '')}${k.sym('p1', 'lock', 240, 60, 60, 72, '')}${k.sym('p2', 'server', 400, 60, 74, 104, '')}${k.arrow('h0', 118, 60, 200, 60)}${k.arrow('h1', 280, 60, 355, 60)}${k.t('pt', 245, 200, 'proxy: may you go in?', 's30 cg')}
        ${k.t('e', 0, 290, 'they look the same. say why you use it', 's36')}`,
      anim: a => { a.pop('d0', 0.4); a.pop('d1', 1); a.pop('d2', 1.6); a.fin('dt', 2.2); a.pop('a0', 3); a.pop('a2', 3.3); a.pop('a1', 3.9); a.fin('at', 4.4); a.pop('f', 5.2); a.arr('g0 g1 g2', 5.6, 0.2); a.pop('f0 f1 f2', 5.8, 0.1); a.fin('ft', 6.4); a.pop('p0', 7.2); a.arr('h0', 7.5, 0.2); a.pop('p1', 7.7); a.arr('h1', 8.2, 0.2); a.pop('p2', 8.4); a.fin('pt', 8.8); a.fin('e', 9.8); }
    },
    {
      name: "State", h2: "State: what is allowed right now?",
      simple: "A traffic light knows only a few colours and a fixed order. Red never goes directly to yellow-off. An order is the same: you cannot send what was not paid.",
      tech: "Many bugs come from booleans: `isPaid`, `isShipped`, `isCancelled` allow impossible mixes. A **state machine** has one `status` and a list of **allowed steps**: created, paid, shipped, delivered. Everything else is refused. In the **State pattern** each state is a class that knows what `pay()` or `cancel()` means now. A small **table** of allowed steps is often enough. Interviewers like it for vending machines, elevators, orders and lifts. **Strategy** is chosen from outside, **State** changes by itself while the object lives.",
      say: "I model the lifecycle as a state machine with allowed transitions instead of several booleans, so impossible states cannot happen. Strategy is chosen by the caller, State changes by itself.",
      draw: k => {
        const S = [['created', -380], ['paid', -130], ['shipped', 125], ['delivered', 380]];
        return S.map(([s, x], i) => k.box('s' + i, x - 85, -270, 170, 84, k.in(x, -218, s, 's32'), k.C.lblue, 40) + (i ? k.arrow('a' + i, S[i - 1][1] + 92, -228, x - 92, -228, k.C.green, 6) : '')).join('') +
          k.box('c', -215, -70, 200, 78, k.in(-115, -21, 'cancelled', 's30'), k.C.lterra, 40) + k.arrow('c0', -360, -180, -205, -78, k.C.terra, 5) + k.arrow('c1', -130, -180, -117, -78, k.C.terra, 5) + k.path('b', 'M-360,-278 Q-120,-370 125,-278', k.C.terra, 5) + k.no('x', -118, -323, 26) + k.t('bt', 260, -320, 'send without paying?', 's28 ct') +
          k.code('t', -460, 40, ['const next = {', '  created: ["paid", "cancelled"],', '  paid: ["shipped", "cancelled"],', '  shipped: ["delivered"]', '}'], 560, 25) + k.t('r', 295, 100, 'isPaid, isShipped,', 's28 m') + k.t('r2', 295, 140, 'isCancelled: 8 mixes,', 's28 m') + k.t('r3', 295, 180, 'most are nonsense', 's28 ct') + k.t('e', 0, 312, 'one status, and a list of allowed steps', 's34 cg');
      },
      anim: a => { a.pop('s0', 0.4); a.arr('a1', 0.9, 0.3); a.pop('s1', 1.2); a.arr('a2', 1.7, 0.3); a.pop('s2', 2); a.arr('a3', 2.5, 0.3); a.pop('s3', 2.8); a.arr('c0 c1', 3.4, 0.3); a.pop('c', 3.8); a.draw('b', 4.6, 0.6); a.pop('x', 5.2); a.fin('bt', 5.3); a.pop('t', 6.4); a.fin('r r2', 7.4); a.fin('r3', 8.2); a.fin('e', 9.2); }
    }
  ],
  qa: [
    ["Factory or builder?", "A factory decides which class to create. A builder creates one complex object step by step."],
    ["What is the problem with a singleton?", "It is hidden global state, so tests influence each other and dependencies are not visible."],
    ["When do you think of Strategy?", "When a long if-else chooses between different ways to do the same job."],
    ["Decorator or proxy?", "A decorator adds behaviour. A proxy controls access. Both keep the same interface."],
    ["Strategy or State?", "Strategy is chosen from outside. State changes by itself during the life of the object."]
  ]
});
