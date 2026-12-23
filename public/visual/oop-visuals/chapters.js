BE.chapter({
  n: 1, title: "OOP and good design", lines: ["OOP and", "good design"],
  topics: [["four ideas", "overload, override", "interface"], ["composition", "SOLID", "patterns"]],
  example: "Running example: a payment system for Billu's shop",
  blurb: "The four ideas, overriding, interfaces, composition, SOLID and common patterns.", lesson: "oop-basics",
  covers: "class and object, four pillars, overloading and overriding, interface and abstract class, composition, SOLID, design patterns",
  intro: "Object-oriented questions are asked in almost every first round. Later, in the low-level design round, you use the same ideas to design a parking lot or a payment system.",
  points: ["Class and object", "The four ideas with one example", "Overloading and overriding", "Why composition is often better", "SOLID and common patterns"],
  scenes: [
    {
      name: "Class and object", h2: "A class is a plan, an object is the thing",
      simple: "A house plan is only paper. From one plan you can build ten houses. Each has its own colour and its own people inside.",
      tech: "A **class** describes **fields** (state) and **methods** (behaviour). An **object** is an instance, with its own values, usually on the **heap**. A **constructor** sets the first valid state. `static` members belong to the class, not to an object. In Java, `==` on objects compares **references** and `equals` compares **content** if the class defines it. If you override `equals`, override `hashCode` too, or the object gets lost in a HashMap.",
      say: "A class is a blueprint with state and behaviour. An object is an instance with its own state. Static members are shared by all.",
      draw: k => `
        ${k.box('c', -430, -290, 360, 300, k.in(-250, -240, 'class Payment', 's34') + `<line x1="-425" y1="-215" x2="-75" y2="-215" stroke="${k.C.ink}" stroke-width="4"/>` + k.in(-250, -170, 'amount', 's30 m') + k.in(-250, -125, 'status', 's30 m') + `<line x1="-425" y1="-100" x2="-75" y2="-100" stroke="${k.C.ink}" stroke-width="4"/>` + k.in(-250, -55, 'pay( )', 's30 m') + k.in(-250, -10, 'refund( )', 's30 m'), k.C.lblue)}
        ${[['₹50', 'paid'], ['₹200', 'waiting'], ['₹10', 'refunded']].map(([m, s], i) => k.box('o' + i, 130, -290 + i * 105, 300, 90, k.in(205, -233 + i * 105, m, 's34') + k.in(335, -234 + i * 105, s, 's28 cd'), [k.C.lgreen, k.C.lamber, k.C.lterra][i]) + k.arrow('a' + i, -65, -140, 120, -245 + i * 105)).join('')}
        ${k.t('l', -250, 60, 'the plan', 's32 ca')}${k.t('r', 280, 60, 'the objects', 's32 ca')}
        ${k.box('n', -430, 100, 860, 90, k.in(0, 157, 'fields = what it knows · methods = what it does', 's32'), k.C.card)}
        ${k.t('e', 0, 270, 'one class, many objects', 's38 cg')}`,
      anim: a => { a.pop('c', 0.4); a.fin('l', 1); for (let i = 0; i < 3; i++) { a.arr('a' + i, 2 + i * 0.9, 0.4); a.pop('o' + i, 2.3 + i * 0.9); } a.fin('r', 4.8); a.pop('n', 6); a.fin('e', 7.4); }
    },
    {
      name: "Four ideas", h2: "The four ideas of OOP",
      simple: "A car. You use the pedal and do not see the engine. You do not touch the fuel pipes. An electric car is still a car. And \"go\" works in every car, each in its own way.",
      tech: "**Encapsulation**: keep data private and change it only through methods, so the object is always valid. **Abstraction**: show **what** it does and hide **how**. **Inheritance**: a class gets the fields and methods of another (**is-a**). **Polymorphism**: the same call does different things for different objects. People mix up the first two: abstraction is about a simple **view**, encapsulation is about **protecting** the inside.",
      say: "Encapsulation protects state, abstraction hides complexity, inheritance reuses through is-a, and polymorphism lets one interface have many behaviours.",
      draw: k => [['encapsulation', 'balance is private', 'protect the inside', k.C.lblue], ['abstraction', 'just call pay( )', 'hide how it works', k.C.lamber], ['inheritance', 'CardPayment is a Payment', 'take from the parent', k.C.lgreen], ['polymorphism', 'one pay( ), many ways', 'same call, own action', k.C.lpurple]].map(([n, x, d, c], i) => k.box('b' + i, i % 2 ? 15 : -435, -310 + (i >> 1) * 235, 420, 215, k.in(i % 2 ? 225 : -225, -250 + (i >> 1) * 235, n, 's40') + k.in(i % 2 ? 225 : -225, -190 + (i >> 1) * 235, x, 's28 cd') + k.in(i % 2 ? 225 : -225, -135 + (i >> 1) * 235, d, 's30 cg'), c)).join('') + k.t('e', 0, 235, 'protect · hide · reuse · vary', 's40'),
      anim: a => { for (let i = 0; i < 4; i++) a.pop('b' + i, 0.5 + i * 1.6); a.fin('e', 7.6); }
    },
    {
      name: "Polymorphism", h2: "Overloading and overriding",
      simple: "\"Open\" works for a door, a tin and an app: you choose by what you hold. That is overloading. A child who cooks grandma's dish in a new way is overriding.",
      tech: "**Overloading**: same name, **different parameters**, in one class. The **compiler** chooses: **static binding**. A different return type alone is not enough. **Overriding**: a child class writes its own version with the **same signature**. The choice is made at **run time** by the real object: **dynamic binding**, often with a **vtable**. In Java, static, private and final methods cannot be overridden. In C++ you need `virtual`, and a base class used through pointers needs a **virtual destructor**.",
      say: "Overloading is resolved at compile time by parameters. Overriding is resolved at run time by the actual object type, usually through a vtable.",
      draw: k => `
        ${k.box('l', -430, -310, 410, 270, k.in(-225, -262, 'overloading', 's36') + ['add(int, int)', 'add(int, int, int)', 'add(text, text)'].map((s, i) => k.in(-225, -200 + i * 45, s, 's28 m')).join('') + k.in(-225, -60, 'chosen when compiled', 's26 cd'), k.C.lblue)}
        ${k.box('r', 20, -310, 410, 270, k.in(225, -262, 'overriding', 's36') + k.in(225, -200, 'Payment.pay( )', 's28 m') + k.in(225, -155, 'Card.pay( )', 's28 m') + k.in(225, -110, 'Upi.pay( )', 's28 m') + k.in(225, -60, 'chosen when it runs', 's26 cd'), k.C.lgreen)}
        ${k.code('c', -330, -5, ['Payment p = new Upi();', 'p.pay();   // runs Upi.pay'], 660, 32)}
        ${k.t('t', 0, 195, 'the real object decides, not the variable type', 's34')}
        ${k.t('e', 0, 275, 'new payment type? the old code does not change', 's34 cg')}`,
      anim: a => { a.pop('l', 0.4); a.pop('r', 2.2); a.pop('c', 4.2); a.hl('c', 0, 4.9, 32); a.hl('c', 1, 6, 32); a.fin('t', 6.6); a.fin('e', 8); }
    },
    {
      name: "Interfaces", h2: "Interface or abstract class?",
      simple: "A wall socket is an interface: any device with the right plug works. An abstract class is a half-built house: the base is ready, and you finish the rest.",
      tech: "An **interface** is a **contract**: which methods must exist. A class can implement **many**. An **abstract class** can also have **fields, constructors and finished methods**, but a class can extend only **one** in Java. Use an interface for a **can-do** ability shared by different things, and an abstract class for close relatives with common code. Since Java 8 interfaces can have `default` methods. Multiple class inheritance brings the **diamond problem**: two parents have the same method, so which one runs?",
      say: "An interface is a contract that many unrelated classes can implement. An abstract class shares state and code between closely related classes.",
      draw: k => `
        ${k.box('i', -430, -310, 410, 210, k.in(-225, -260, 'interface', 's38') + k.in(-225, -210, 'only the promise', 's28 cd') + k.in(-225, -165, 'pay( )', 's32 m') + k.in(-225, -120, 'a class can have many', 's26 cg'), k.C.lblue)}
        ${k.box('a', 20, -310, 410, 210, k.in(225, -260, 'abstract class', 's38') + k.in(225, -210, 'promise + ready code', 's28 cd') + k.in(225, -165, 'amount, log( )', 's32 m') + k.in(225, -120, 'only one parent', 's26 ct'), k.C.lamber)}
        ${k.t('d', -300, -40, 'the diamond problem', 's28 cd')}
        ${k.pill('d0', 60, -40, 'A', k.C.card, 32)}${k.pill('d1', -60, 50, 'B', k.C.card, 32)}${k.pill('d2', 180, 50, 'C', k.C.card, 32)}${k.pill('d3', 60, 140, 'D: which one?', k.C.lterra, 30)}
        ${k.line('l1', 40, -12, -40, 24, k.C.ink, 5)}${k.line('l2', 80, -12, 160, 24, k.C.ink, 5)}${k.line('l3', -40, 78, 30, 112, k.C.ink, 5)}${k.line('l4', 160, 78, 90, 112, k.C.ink, 5)}
        ${k.t('e', 0, 250, 'ability → interface · family → abstract class', 's34 cg')}`,
      anim: a => { a.pop('i', 0.4); a.pop('a', 2); a.fin('d', 4); a.pop('d0', 4.3); a.draw('l1 l2', 4.6, 0.3); a.pop('d1 d2', 4.9, 0.05); a.draw('l3 l4', 5.5, 0.3); a.pop('d3', 5.9); a.shake('d3', 6.4); a.fin('e', 7.8); }
    },
    {
      name: "Composition", h2: "Has-a is often better than is-a",
      simple: "A robot with changeable arms is better than a new robot for every job. To add a new skill, change the arm, not the whole robot.",
      tech: "**Inheritance** is a tight link: a change in the parent can break every child, and a mix of features makes too many classes (EmailUrgentLoggedNotifier). **Composition** puts small objects inside: `Order` **has a** `Payment`. You can change the part at run time and test it alone. Words used in interviews: **association** (they know each other), **aggregation** (a team has players, and players live on without it), **composition** (a house has rooms, and rooms die with it).",
      say: "I prefer composition over inheritance: it is looser, testable, and parts can change at run time. I use inheritance only for a true is-a relationship.",
      draw: k => `
        ${k.t('h1', -225, -300, 'inheritance', 's34 ct')}${k.t('h2', 225, -300, 'composition', 's34 cg')}
        ${k.pill('p', -225, -245, 'Order', k.C.lterra, 32)}${['CardOrder', 'UpiOrder', 'CardGift', 'UpiGift'].map((s, i) => k.pill('c' + i, -325 + (i % 2) * 205, -155 + (i >> 1) * 70, s, k.C.lterra, 26)).join('')}
        ${k.t('m', -225, -5, 'a new class for each mix', 's28 ct')}
        ${k.box('o', 60, -270, 330, 220, k.in(225, -225, 'Order', 's36'), k.C.lgreen)}${k.box('s', 95, -195, 260, 60, '', k.C.card, 30)}${k.box('g', 95, -122, 260, 60, k.in(225, -83, 'gift wrap', 's28'), k.C.card, 30)}
        ${k.seq('v', 225, -156, ['card', 'UPI', 'cash'], 's30')}
        ${k.t('n', 225, -5, 'change one part', 's28 cg')}
        ${[['association', 'know each other'], ['aggregation', 'team and players'], ['composition', 'house and rooms']].map(([n, d], i) => k.box('w' + i, -430 + i * 293, 45, 274, 115, k.in(-293 + i * 293, 92, n, 's32') + k.in(-293 + i * 293, 134, d, 's26 cd'), k.C.lamber)).join('')}
        ${k.t('e', 0, 240, 'prefer "has a" to "is a"', 's40 cg')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('p', 0.7); a.pop('c0 c1 c2 c3', 1.2, 0.15); a.fin('m', 2.8); a.fin('h2', 3.6); a.pop('o', 3.9); a.pop('s g', 4.3, 0.1); a.seq('v', 0, 4.8); a.seq('v', 1, 5.8); a.seq('v', 2, 6.8); a.fin('n', 7); a.pop('w0 w1 w2', 7.8, 0.12); a.fin('e', 9.6); }
    },
    {
      name: "SOLID", h2: "SOLID and patterns you will be asked",
      simple: "Five rules for code that is easy to change. And patterns are recipes: famous answers to problems that come back again and again.",
      tech: "**S**ingle responsibility: one reason to change. **O**pen/closed: add new code, do not edit old code. **L**iskov: a child must work wherever the parent works (a Square is a bad child of Rectangle). **I**nterface segregation: small interfaces. **D**ependency inversion: depend on interfaces, not on concrete classes. Patterns: **Singleton** (one object), **Factory** (creates objects), **Strategy** (change the algorithm), **Observer** (tell listeners), **Decorator** (add a feature by wrapping), **Adapter** (make two shapes fit).",
      say: "I name the principle and show it: a PaymentStrategy interface gives open/closed and dependency inversion, so a new payment type is a new class, not another if.",
      draw: k => `
        ${[['S', 'one job'], ['O', 'add, do not edit'], ['L', 'child fits as parent'], ['I', 'small interfaces'], ['D', 'depend on a promise']].map(([l, d], i) => k.box('s' + i, -430, -315 + i * 78, 400, 68, k.in(-390, -269 + i * 78, l, 's40 ct') + k.in(-205, -271 + i * 78, d, 's28'), k.C.lblue, 12)).join('')}
        ${[['Factory', 'makes it'], ['Strategy', 'swaps the way'], ['Observer', 'tells everyone'], ['Decorator', 'wraps and adds'], ['Singleton', 'only one']].map(([l, d], i) => k.box('p' + i, 30, -315 + i * 78, 400, 68, k.in(130, -271 + i * 78, l, 's30') + k.in(325, -272 + i * 78, d, 's26 cd'), k.C.lamber, 12)).join('')}
        ${k.code('c', -430, 95, ['if (type == "card") ... else if (type == "upi") ...', 'payment.pay(amount);  // new type = new class'], 860, 25)}
        ${k.no('x', 395, 128, 20)}${k.ok('o', 395, 170, 20)}
        ${k.t('e', 0, 275, 'a long if-else on type? use Strategy', 's36 cg')}`,
      anim: a => { for (let i = 0; i < 5; i++) a.pop('s' + i, 0.5 + i * 0.7); for (let i = 0; i < 5; i++) a.pop('p' + i, 4.4 + i * 0.6); a.pop('c', 7.8); a.hl('c', 0, 8.4, 25); a.pop('x', 8.8); a.hl('c', 1, 9.6, 25); a.pop('o', 10); a.fin('e', 10.8); }
    }
  ],
  qa: [
    ["Abstraction or encapsulation: which one protects data?", "Encapsulation. Abstraction hides how something works."],
    ["Who chooses the method in overriding?", "The real object, at run time."],
    ["When do you use an interface and not an abstract class?", "When unrelated classes share an ability, or a class needs more than one."],
    ["Why prefer composition?", "Looser link, parts can change at run time, and no explosion of classes."],
    ["Which pattern replaces a long if-else on type?", "Strategy, often together with a Factory."]
  ]
});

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

BE.chapter({
  n: 3, title: "Design a parking lot", lines: ["Design a", "parking lot"],
  topics: [["questions first", "classes", "find a spot"], ["ticket and price", "two cars, one spot", "say it in 40 min"]],
  example: "Running example: a parking lot with three floors",
  blurb: "The most asked low level design question, from the first questions to classes, a price rule, and two cars that want the same spot.", lesson: "low-level-design",
  covers: "low level design interview, requirements, classes and enums, class diagram, spot allocation with a strategy, tickets and pricing, thread safety with compare and set or a row lock, how to plan 45 minutes and typical follow-up questions",
  intro: "Low level design rounds do not test if you know parking lots. They test if you ask questions, find the right classes, and keep the code easy to change.",
  points: ["Five questions before the first class", "Nouns become classes, verbs become methods", "How to find a free spot quickly", "Where the price rule belongs", "Two cars, one spot, one second"],
  scenes: [
    {
      name: "Questions first", h2: "Ask first, then draw",
      simple: "A carpenter does not start to saw when you say \"I need a table\". He asks: how big, for how many people, inside or outside? Then the table fits.",
      tech: "Spend about **5 minutes** on questions and write the answers down. How many **floors** and entries? Which **vehicles**: bike, car, truck? Can a bike take a car spot? How is the **price** calculated: per hour, per type? How do people pay? Do we show free spots on a **screen**? Is it **one** parking lot or many? Then say clearly what you leave out: \"no reservations, no monthly pass for now\". This shows that you can cut a problem to the right size.",
      say: "Before the design I clarify floors, vehicle types, pricing and scale, and I say what is out of scope. Then I confirm the main flows: park, pay and leave.",
      draw: k => `
        ${[['how many floors?', '3'], ['which vehicles?', 'bike, car, truck'], ['price?', 'per hour, by type'], ['pay how?', 'card or UPI'], ['two entries?', 'yes, at once']].map(([q, v], i) => k.box('q' + i, -460, -315 + i * 88, 400, 72, k.in(-260, -270 + i * 88, q, 's32'), k.C.lamber, 12) + k.arrow('a' + i, -52, -279 + i * 88, 2, -279 + i * 88) + k.box('v' + i, 12, -315 + i * 88, 448, 72, k.in(236, -270 + i * 88, v, 's32'), k.C.lgreen, 12)).join('')}
        ${k.pill('n0', -260, 175, 'not now: reservation', k.C.lterra, 30)}${k.pill('n1', 220, 175, 'not now: monthly pass', k.C.lterra, 30)}
        ${k.t('e', 0, 280, '5 minutes of questions save 20 minutes of rewriting', 's34 cg')}`,
      anim: a => { for (let i = 0; i < 5; i++) { a.pop('q' + i, 0.5 + i * 1.3); a.arr('a' + i, 0.9 + i * 1.3, 0.2); a.pop('v' + i, 1.1 + i * 1.3); } a.pop('n0', 7.4); a.pop('n1', 7.9); a.fin('e', 9); }
    },
    {
      name: "Classes", h2: "Nouns become classes",
      simple: "Read the story aloud: a car comes to a gate, gets a ticket, and stands on a spot on a floor. The nouns are your classes. The verbs are what they can do.",
      tech: "`ParkingLot` has many `Floor`, and a floor has many `Spot` (**composition**). `Vehicle` with a `VehicleType` enum, `Spot` with a `SpotType`. `Ticket` connects a vehicle, a spot and the entry time. `EntryGate` and `ExitGate` use a `SpotFinder` and a `PriceRule`. Do not make a class `Bike`, `Car`, `Truck` if they only differ in size: an **enum** is enough. A subclass is right only when the **behaviour** is different. Keep each class small, with one job.",
      say: "I start from the nouns: lot, floor, spot, vehicle, ticket, gate. I use enums for types that only differ in data, and interfaces for things that may change, such as pricing and spot search.",
      draw: k => `
        ${k.box('l', -130, -320, 260, 74, k.in(0, -272, 'ParkingLot', 's34'), k.C.focus, 10)}
        ${k.box('f', -130, -195, 260, 74, k.in(0, -147, 'Floor', 's34'), k.C.lblue, 10)}${k.box('s', -130, -70, 260, 100, k.in(0, -28, 'Spot', 's34') + k.in(0, 10, 'type, free', 's26 cd'), k.C.lblue, 10)}
        ${k.box('t', -460, -70, 240, 100, k.in(-340, -28, 'Ticket', 's34') + k.in(-340, 10, 'time, spot', 's26 cd'), k.C.lgreen, 10)}${k.box('v', -460, 85, 240, 100, k.in(-340, 127, 'Vehicle', 's34') + k.in(-340, 165, 'plate, type', 's26 cd'), k.C.lgreen, 10)}
        ${k.box('g', 220, -320, 240, 100, k.in(340, -278, 'EntryGate', 's34') + k.in(340, -240, 'park(vehicle)', 's25 m'), k.C.lamber, 10)}${k.box('x', 220, -195, 240, 100, k.in(340, -153, 'ExitGate', 's34') + k.in(340, -115, 'pay(ticket)', 's25 m'), k.C.lamber, 10)}
        ${k.box('i0', 220, -70, 240, 100, k.in(340, -28, 'SpotFinder', 's32') + k.in(340, 10, 'interface', 's26 cd'), k.C.lpurple, 10)}${k.box('i1', 220, 85, 240, 100, k.in(340, 127, 'PriceRule', 's32') + k.in(340, 165, 'interface', 's26 cd'), k.C.lpurple, 10)}
        ${k.arrow('a0', 0, -242, 0, -202)}${k.arrow('a1', 0, -117, 0, -77)}${k.arrow('a2', -214, -20, -137, -20)}${k.arrow('a3', -340, 34, -340, 78)}${k.t('n0', 40, -212, 'many', 's25 cd')}${k.t('n1', 40, -87, 'many', 's25 cd')}
        ${k.box('en', -130, 85, 260, 100, k.in(0, 127, 'enum Type', 's30 m') + k.in(0, 165, 'BIKE, CAR, TRUCK', 's24 m'), k.C.card, 10)}
        ${k.t('e', 0, 270, 'only the size is different? an enum, not three classes', 's34 cg')}`,
      anim: a => { a.pop('l', 0.4); a.arr('a0', 1, 0.2); a.pop('f', 1.2); a.fin('n0', 1.4); a.arr('a1', 1.9, 0.2); a.pop('s', 2.1); a.fin('n1', 2.3); a.pop('t', 3.2); a.arr('a2', 3.5, 0.2); a.arr('a3', 3.8, 0.2); a.pop('v', 4); a.pop('g', 5); a.pop('x', 5.5); a.pop('i0', 6.3); a.pop('i1', 6.8); a.pop('en', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Find a spot", h2: "Which spot does the car get?",
      simple: "The guard at the gate does not walk through all floors. He has a small box with the numbers of the free spots, sorted: the nearest one is on top.",
      tech: "Checking all spots is O(n) for each car. Keep a **min heap of free spots per type**, sorted by the distance to the gate: take in O(log n), give back in O(log n). Put the choice behind an interface `SpotFinder` (**Strategy**): nearest first, fill one floor first, or spots with a charger. Define the rule for a full type: may a bike use a car spot? Then the finder asks the next bigger type. For the **screen** keep a counter per type and update it when a spot changes (**Observer**), and do not count again each time.",
      say: "I keep a heap of free spots per type, so taking and releasing is O(log n). The policy sits behind a SpotFinder interface, so nearest first can be replaced without changing the gate.",
      draw: k => {
        const free = [2, 5, 7, 9];
        return k.t('h0', -250, -290, 'floor 1', 's30 cd') + Array.from({ length: 12 }, (_, i) => k.box('p' + i, -455 + (i % 6) * 70, -265 + ((i / 6) | 0) * 100, 62, 84, k.in(-424 + (i % 6) * 70, -212 + ((i / 6) | 0) * 100, i + 1, 's28 m'), free.includes(i + 1) ? k.C.lgreen : k.C.lterra, 8)).join('') +
          k.t('h1', 240, -290, 'free car spots, nearest on top', 's28 cd') + k.node('n0', 240, -225, 2, 40, k.C.focus, 34) + k.node('n1', 150, -110, 5, 36, k.C.card, 32) + k.node('n2', 330, -110, 7, 36, k.C.card, 32) + k.node('n3', 90, 0, 9, 36, k.C.card, 32) + k.line('l0', 212, -196, 170, -142, k.C.ink, 5) + k.line('l1', 268, -196, 310, -142, k.C.ink, 5) + k.line('l2', 134, -78, 108, -32, k.C.ink, 5) +
          k.pill('c', -250, 0, 'car comes: spot 2', k.C.lamber, 32) + k.pill('o', 330, 0, 'O(log n)', k.C.lgreen, 34, true) +
          ['nearest first', 'fill one floor', 'with charger'].map((s, i) => k.box('s' + i, -460 + i * 310, 95, 296, 80, k.in(-312 + i * 310, 146, s, 's30'), k.C.lpurple, 12)).join('') + k.t('t', 0, 225, 'three rules behind one interface: SpotFinder', 's30 cd') + k.t('e', 0, 300, 'the gate never looks through all spots', 's36 cg');
      },
      anim: a => { a.fin('h0', 0.4); a.pop('p0 p1 p2 p3 p4 p5 p6 p7 p8 p9 p10 p11', 0.6, 0.05); a.fin('h1', 2); a.draw('l0 l1 l2', 2.6, 0.3); a.pop('n0 n1 n2 n3', 2.2, 0.1); a.pop('c', 4); a.bump('n0', 4.6, 1.2); a.fill('p1', 5, 'lterra'); a.out('n0 l2', 5.3); a.mv('n1', 5.7, 90, -115, 0.5); a.mv('n3', 5.9, 60, -110, 0.5); a.pop('o', 6.4); a.pop('s0', 6.8); a.pop('s1', 7.2); a.pop('s2', 7.6); a.fin('t', 8.1); a.fin('e', 9); }
    },
    {
      name: "Ticket and price", h2: "The price rule lives alone",
      simple: "The price changes every year, and at Diwali there is a special price. If the rule is written on every gate, you run around and change it. Write it on one board.",
      tech: "At the entry the `Ticket` stores the time and the spot. At the exit: `price = rule.priceFor(ticket, now)`. `PriceRule` is an interface with `HourlyRule`, `FlatRule`, `FestivalRule`, so a new price is a new class. Rules to say aloud: a started hour counts as full (**round up**), the first 10 minutes are free. Store money as an **integer in paise**, never as a float, because `0.1 + 0.2` is not `0.3`. The ticket is a **state machine**: active, paid, closed. The barrier opens only when it is paid.",
      say: "Pricing is a strategy, so new rules are new classes. I round up started hours, keep money in integer paise, and let the ticket move from active to paid to closed.",
      draw: k => `
        ${k.sym('t', 'doc', -400, -220, 90, 108, 'in 10:00', 's28')}${k.sym('t2', 'doc', -400, -30, 90, 108, 'out 12:20', 's28')}
        ${k.arrow('a', -335, -130, -265, -130)}${k.box('r', -255, -200, 240, 140, k.in(-135, -145, 'PriceRule', 's36') + k.in(-135, -98, 'priceFor(...)', 's28 m'), k.C.lpurple)}
        ${['HourlyRule', 'FlatRule', 'FestivalRule'].map((s, i) => k.box('h' + i, 110, -310 + i * 90, 350, 74, k.in(285, -262 + i * 90, s, 's32'), i ? k.C.card : k.C.lgreen, 12) + k.arrow('b' + i, -8, -130 + (i - 1) * 20, 102, -273 + i * 90)).join('')}
        ${k.t('c', 40, 20, '2 h 20 min: 3 started hours x 40', 's30')}${k.pill('p', 390, 10, '120', k.C.focus, 40, true)}
        ${['active', 'paid', 'closed'].map((s, i) => k.box('s' + i, -300 + i * 230, 95, 170, 76, k.in(-215 + i * 230, 143, s, 's32'), [k.C.lamber, k.C.lgreen, k.C.lblue][i], 38) + (i ? k.arrow('g' + i, -124 + (i - 1) * 230, 133, -78 + (i - 1) * 230, 133) : '')).join('')}
        ${k.t('e', 0, 245, 'money: 12000 paise, never 120.0 as a float', 's34 ct m')}`,
      anim: a => { a.pop('t', 0.4); a.pop('t2', 1); a.arr('a', 1.6, 0.3); a.pop('r', 1.9); a.arr('b0 b1 b2', 2.6, 0.2); a.pop('h0 h1 h2', 2.8, 0.15); a.flash('h0', 4, 'green', 3); a.fin('c', 4.8); a.pop('p', 5.6); a.pop('s0', 6.6); a.arr('g1', 7, 0.2); a.pop('s1', 7.2); a.arr('g2', 7.6, 0.2); a.pop('s2', 7.8); a.fin('e', 9); }
    },
    {
      name: "Two cars", h2: "Two cars, one spot, the same second",
      simple: "Two guards at two gates look at the same board. Both read \"spot 7 is free\", both send a car there. The board must change in one single move: look and take together.",
      tech: "\"Check if free\" and \"take it\" are two steps: a **race condition**. In one process: a **lock**, or an atomic step such as `compareAndSet(FREE, TAKEN)`: only one thread wins, the other one looks for the next spot. A lock per **spot** or type is better than one for the whole lot. With a **database**: `UPDATE spot SET status = 'TAKEN' WHERE id = 7 AND status = 'FREE'` and look at the number of changed rows. If it is 0, somebody was faster. For a paid reservation add a time limit, so that a spot comes back if nobody pays.",
      say: "Check and take must be atomic. In memory I use compare and set or a fine-grained lock, in a database a conditional UPDATE, and I check the affected row count.",
      draw: k => `
        ${k.sym('g0', 'gate', -390, -220, 90, 90, 'gate A', 's28')}${k.sym('g1', 'gate', 390, -220, 90, 90, 'gate B', 's28')}${k.box('s', -110, -285, 220, 130, k.in(0, -235, 'spot 7', 's34'), k.C.lgreen)}${k.seq('st', 0, -185, ['FREE', 'TAKEN'], 's32 m ns')}
        ${k.arrow('a0', -335, -220, -118, -220, k.C.green, 6)}${k.arrow('a1', 335, -220, 118, -220, k.C.terra, 6)}${k.t('r0', -225, -245, 'free?', 's28')}${k.t('r1', 225, -245, 'free?', 's28')}
        ${k.ok('o', -390, -290, 28)}${k.no('x', 390, -290, 28)}
        ${k.box('b', -460, -80, 450, 110, k.in(-235, -35, 'check, then take', 's34') + k.in(-235, 8, 'two steps: both win', 's28 ct'), k.C.lterra)}${k.box('c', 10, -80, 450, 110, k.in(235, -35, 'check and take', 's34') + k.in(235, 8, 'one step: one wins', 's28 cg'), k.C.lgreen)}
        ${k.code('q', -460, 60, ["UPDATE spot SET status = 'TAKEN'", "WHERE id = 7 AND status = 'FREE'", '-- changed rows: 1 = yours, 0 = try the next one'], 920, 30)}
        ${k.t('e', 0, 300, 'this is the follow-up question in almost every round', 's32 ca')}`,
      anim: a => { a.pop('s', 0.4); a.seq('st', 0, 0.6); a.pop('g0 g1', 1, 0.1); a.fin('r0 r1', 1.8); a.pop('b', 2.6); a.pop('c', 4); a.arr('a0', 5, 0.4); a.seq('st', 1, 5.5); a.fill('s', 5.5, 'lterra'); a.pop('o', 5.7); a.arr('a1', 6.2, 0.4); a.pop('x', 6.8); a.pop('q', 7.6); a.hl('q', 1, 8.4, 30); a.fin('e', 9.4); }
    },
    {
      name: "45 minutes", h2: "How to use the 45 minutes",
      simple: "Do not cook one dish perfectly while the guests get nothing else. First put something of everything on the table, then make the best dish better.",
      tech: "**0 to 5**: questions and scope. **5 to 15**: classes, enums and interfaces, drawn as boxes. **15 to 35**: write the main flow in code: `park()` and `leave()`, with real method bodies. **35 to 45**: threads, errors, tests and changes. Typical **follow-ups**: electric cars with chargers, a monthly pass, many parking lots in one city, a display on each floor. If your interfaces are right, you answer: \"a new class that implements `PriceRule`\", and nothing else changes. Talk while you write.",
      say: "I plan five minutes for questions, ten for classes, twenty for the core code and ten for concurrency and extensions. I explain each trade-off while I write.",
      draw: k => `
        ${[['questions', 5, 'lamber'], ['classes', 10, 'lblue'], ['code: park, leave', 20, 'lgreen'], ['threads, changes', 10, 'lpurple']].reduce((r, [s, m, c], i) => { const w = m * 20.2; r.h += k.box('b' + i, r.x, -290, w - 8, 110, k.in(r.x + w / 2 - 4, -240, m + ' min', 's30') + (m > 5 ? k.in(r.x + w / 2 - 4, -200, s, m > 10 ? 's28' : 's22') : ''), k.C[c], 12); r.x += w; return r; }, { x: -455, h: '' }).h}
        ${k.t('q', -455, -145, 'questions', 's26 st cd')}
        ${k.code('c', -455, -110, ['Ticket park(Vehicle v) {', '  Spot s = finder.take(v.type);', '  if (s == null) throw new Full();', '  return new Ticket(v, s, now());', '}'], 515, 24)}
        ${[['charger', 'new SpotType'], ['monthly pass', 'new PriceRule'], ['many lots', 'a list of lots']].map(([a, b], i) => k.box('f' + i, 75, -110 + i * 82, 385, 68, k.in(170, -67 + i * 82, a, 's25') + k.in(350, -67 + i * 82, b, 's25 cg'), k.C.card, 12)).join('')}
        ${k.t('t', 0, 205, 'a change request should add a class, not break five', 's34 cg')}${k.t('e', 0, 280, 'talk while you write: silence gives no points', 's34')}`,
      anim: a => { a.pop('b0', 0.4); a.fin('q', 0.6); a.pop('b1', 1.3); a.pop('b2', 2.2); a.pop('b3', 3.1); a.pop('c', 4.2); a.hl('c', 1, 5, 24); a.hl('c', 2, 5.6, 24); a.hl('c', 3, 6.2, 24); a.pop('f0', 7); a.pop('f1', 7.5); a.pop('f2', 8); a.fin('t', 8.8); a.fin('e', 9.7); }
    }
  ],
  qa: [
    ["What do you do first in an LLD round?", "Ask questions and fix the scope: vehicle types, floors, price, payment."],
    ["Subclass or enum for bike, car and truck?", "An enum, if they only differ in data. A subclass only if they behave differently."],
    ["How do you find a free spot quickly?", "A min heap of free spots per type: O(log n)."],
    ["Where does the price rule live?", "Behind an interface (Strategy), so a new rule is a new class."],
    ["How do you stop two cars from taking one spot?", "Check and take in one atomic step, for example a conditional UPDATE."]
  ]
});

BE.chapter({
  n: 4, title: "Four more designs", lines: ["Four more", "designs"],
  topics: [["elevator", "expense splitter", "vending machine"], ["board game", "logger", "which pattern?"]],
  example: "Running example: one office building with an elevator, a snack machine and friends who share a bill",
  blurb: "An elevator, a bill splitter, a vending machine, a board game and a logger, each with the one idea that the interviewer waits for.", lesson: "low-level-design",
  covers: "low level design of an elevator with SCAN, an expense splitter with simplified debts, a vending machine as a state machine, tic-tac-toe and chess with a constant time win check, a logger with levels, sinks and a queue, and how to choose a design pattern",
  intro: "After the parking lot, these come most often. Each one has a key idea. If you name that idea in the first ten minutes, the rest of the round is easy.",
  points: ["Why an elevator does not serve the first caller first", "Three friends, six debts, two payments", "What a machine may do in each state", "Checking the winner without looking at the whole board", "A small list: what you hear, which pattern"],
  scenes: [
    {
      name: "Elevator", h2: "Elevator: go up first, then down",
      simple: "If the elevator goes to the first caller, then to the second, it drives up and down all day. Better: it goes up, takes everyone on the way, and only then turns around.",
      tech: "Classes: `Elevator` (floor, direction, state), `Request`, `Controller`, `Button`. The key idea is the order: keep the stops above in an ascending **sorted set** and those below in a descending one. Serve all in the current **direction**, then turn: the **SCAN** idea from disk scheduling. `first come, first served` would waste most of the trips. With several elevators a **Dispatcher** (**Strategy**) picks the best: an elevator that already moves towards the caller, or a free one that is near. States: idle, moving up, moving down, door open, out of service.",
      say: "I keep two sorted sets of stops and serve everything in the current direction before turning, like SCAN. For several cars a dispatcher strategy picks the one with the lowest cost.",
      draw: k => `
        ${Array.from({ length: 7 }, (_, i) => k.line('f' + i, -440, 100 - i * 65, -180, 100 - i * 65, k.C.depth, 4) + k.t('n' + i, -465, 90 - i * 65, i, 's26 cd m')).join('')}
        ${k.box('e', -345, 40, 70, 60, '', k.C.focus, 6)}
        ${[2, 4, 6, 1].map((f, i) => k.dot('r' + i, -215, 70 - f * 65, k.C.terra, 13)).join('')}
        ${k.box('u', -90, -300, 260, 130, k.in(40, -250, 'stops above', 's32') + k.in(40, -200, '4, 6', 's38 m'), k.C.lgreen)}${k.box('d', -90, -150, 260, 130, k.in(40, -100, 'stops below', 's32') + k.in(40, -50, '2, 1', 's38 m'), k.C.lamber)}
        ${k.box('s', 200, -300, 260, 280, k.in(330, -250, 'state', 's34') + ['idle', 'up', 'down', 'door open'].map((x, i) => k.in(330, -195 + i * 48, x, 's30')).join(''), k.C.lblue)}
        ${k.box('x', -90, 10, 550, 90, k.in(185, 66, 'Dispatcher: which elevator?', 's34'), k.C.lpurple)}
        ${k.t('t', 0, 190, 'first come, first served: up, down, up, down', 's32 ct')}${k.t('e2', 0, 265, 'take everybody on the way, then turn', 's38 cg')}`,
      anim: a => { a.draw('f0 f1 f2 f3 f4 f5 f6', 0.4, 0.4); a.fin('n0 n1 n2 n3 n4 n5 n6', 0.6); a.pop('e', 1); a.mv('e', 1.2, 0, -195, 0.05); a.pop('r0 r1 r2 r3', 1.6, 0.1); a.pop('u', 2.6); a.pop('d', 3.1); a.mv('e', 3.9, 0, -260, 0.5); a.out('r1', 4.4); a.mv('e', 4.7, 0, -390, 0.6); a.out('r2', 5.3); a.mv('e', 5.8, 0, -130, 0.9); a.out('r0', 6.7); a.mv('e', 7, 0, -65, 0.4); a.out('r3', 7.4); a.pop('s', 7.8); a.pop('x', 8.4); a.fin('t', 9); a.fin('e2', 9.8); }
    },
    {
      name: "Bill splitter", h2: "Who pays whom?",
      simple: "Asha paid the taxi, Ravi the food, Sana the tickets. Do not send money in circles. Write only one number for each person: plus or minus. Then the ones with minus pay the ones with plus.",
      tech: "`Expense` has a payer, an amount and `Split` parts. The way to divide is a **Strategy**: equal, exact amounts or percent. Check that the parts add up to the total, and give the last paisa to one person. Keep a **net balance** per user: `paid - share`. To **simplify debts**: take the biggest debtor and the biggest creditor, settle the smaller amount, repeat. With `n` people that is at most **n - 1** payments. Finding the true minimum is **NP-hard**, so this greedy way is what people use. All in one transaction, and money as integers.",
      say: "I keep one net balance per user and settle greedily between the largest debtor and creditor, which needs at most n minus one payments. The split type is a strategy, amounts are integer paise.",
      draw: k => {
        const P = [['Asha', -330, -200], ['Ravi', -130, -200], ['Sana', -230, -40]], B = [['Asha', '+300', 'lgreen'], ['Ravi', '-100', 'lterra'], ['Sana', '-200', 'lterra']];
        return P.map(([n, x, y], i) => k.node('p' + i, x, y, n, 52, k.C.lblue, 28)).join('') + k.arrow('a0', -276, -218, -186, -218, k.C.terra, 5) + k.arrow('a1', -186, -182, -276, -182, k.C.terra, 5) + k.arrow('a2', -300, -152, -262, -88, k.C.terra, 5) + k.arrow('a3', -244, -94, -282, -158, k.C.terra, 5) + k.arrow('a4', -160, -152, -198, -88, k.C.terra, 5) + k.arrow('a5', -216, -94, -178, -158, k.C.terra, 5) + k.t('t0', -230, 60, 'six debts', 's34 ct') +
          k.arrow('m', -40, -130, 40, -130, k.C.ink, 7) + B.map(([n, v, c], i) => k.box('b' + i, 70, -290 + i * 90, 390, 74, k.in(170, -243 + i * 90, n, 's34') + k.in(350, -243 + i * 90, v, 's36 m'), k.C[c], 12)).join('') + k.t('t1', 265, 10, 'one number per person', 's30 cd') +
          k.box('r0', -460, 105, 450, 80, k.in(-235, 157, 'Sana pays Asha 200', 's32'), k.C.lgreen, 12) + k.box('r1', 10, 105, 450, 80, k.in(235, 157, 'Ravi pays Asha 100', 's32'), k.C.lgreen, 12) + k.t('e', 0, 255, 'two payments instead of six', 's40 cg');
      },
      anim: a => { a.pop('p0 p1 p2', 0.4, 0.12); a.arr('a0 a1 a2 a3 a4 a5', 1.2, 0.3); a.fin('t0', 2.6); a.arr('m', 3.4, 0.3); a.pop('b0', 3.8); a.pop('b1', 4.3); a.pop('b2', 4.8); a.fin('t1', 5.4); a.flash('b0 b2', 6.2, 'green', 1); a.pop('r0', 6.6); a.flash('b0 b1', 7.4, 'green', 1); a.pop('r1', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Vending machine", h2: "Vending machine: it depends on the state",
      simple: "Press the button without money: nothing. Press it after paying: a drink comes. The same button, but the machine is in a different mood.",
      tech: "States: `Idle`, `HasMoney`, `Dispensing`, `OutOfStock`. Each state is a class with the same methods: `insert()`, `select()`, `refund()`. The machine just calls `state.select(item)`, and the state decides and sets the next one. No long `if` with five booleans. Details that give points: **change** (a greedy choice works for normal coins, but not for every coin system), what happens if the item is **stuck** after payment, and a lock, so that two buttons at once do not give two drinks.",
      say: "This is the State pattern: every state implements the same interface and decides what an action does and which state comes next. The machine only delegates.",
      draw: k => `
        ${[['Idle', -310, -230, 'lblue'], ['HasMoney', 80, -230, 'lgreen'], ['Dispensing', 80, -20, 'focus'], ['OutOfStock', -310, -20, 'lterra']].map(([s, x, y, c], i) => k.box('s' + i, x - 115, y - 45, 230, 90, k.in(x, y + 12, s, 's34'), k.C[c], 45)).join('')}
        ${k.arrow('a0', -190, -245, -42, -245, k.C.green, 6)}${k.t('t0', -116, -262, 'insert', 's28')}${k.arrow('a1', -42, -212, -190, -212, k.C.terra, 5)}${k.t('t1', -116, -172, 'refund', 's28 ct')}${k.arrow('a2', 80, -178, 80, -72, k.C.green, 6)}${k.t('t2', 145, -115, 'select', 's28')}${k.arrow('a3', -30, -62, -215, -185, k.C.green, 6)}${k.t('t3', -90, -85, 'done', 's28')}${k.arrow('a4', -42, -5, -188, -5, k.C.terra, 5)}${k.t('t4', -116, 30, 'empty', 's28 ct')}
        ${k.t('q0', 350, -245, 'select', 's30 m')}${k.t('q1', 350, -205, 'in Idle: nothing', 's28 ct')}${k.t('q2', 350, -145, 'in HasMoney:', 's28')}${k.t('q3', 350, -105, 'a drink', 's28 cg')}
        ${k.code('c', -460, 85, ['select(item) { this.state.select(this, item) }', '// the machine asks its state, no if-else'], 920, 30)}
        ${k.t('e', 0, 285, 'change for 6 with coins 4, 3, 1: greedy gives 3 coins, best is 2', 's32 ca')}`,
      anim: a => { a.pop('s0', 0.4); a.arr('a0', 1, 0.4); a.fin('t0', 1.1); a.pop('s1', 1.5); a.arr('a1', 2.2, 0.3); a.fin('t1', 2.3); a.arr('a2', 2.9, 0.3); a.fin('t2', 3); a.pop('s2', 3.3); a.arr('a3', 4, 0.4); a.fin('t3', 4.1); a.arr('a4', 4.7, 0.3); a.fin('t4', 4.8); a.pop('s3', 5.1); a.fin('q0', 5.9); a.fin('q1', 6.3); a.fin('q2', 6.9); a.fin('q3', 7.2); a.pop('c', 7.9); a.fin('e', 9.2); }
    },
    {
      name: "Board game", h2: "Tic-tac-toe: who has won?",
      simple: "After each move you could look at the whole board. Or you keep a small tally at the end of each row: X is plus one, O is minus one. If one tally shows 3, somebody has won.",
      tech: "Classes: `Game`, `Board`, `Player`, `Move`. The simple check after a move costs O(n) or O(n²). The clever one: keep a **counter** for each row, each column and both diagonals. X adds 1, O subtracts 1. If a counter reaches `n` or `-n`, this player wins: **O(1)** per move, on a board of any size. For **chess** the key idea is another one: each `Piece` knows its own `possibleMoves(board)` (**polymorphism**), and the game checks if the own king is safe afterwards. **Undo** is a stack of moves (**Command**).",
      say: "I keep one counter per row, column and diagonal, plus one for X and minus one for O, so the win check is O(1). In chess each piece knows its own moves, and undo is a stack of commands.",
      draw: k => {
        const M = [['X', 0, 0], ['O', 1, 0], ['X', 1, 1], ['O', 0, 2], ['X', 2, 2]], X = -330, Y = -290, S = 100;
        return Array.from({ length: 9 }, (_, i) => k.box('c' + i, X + (i % 3) * S, Y + ((i / 3) | 0) * S, S - 8, S - 8, '', k.C.card, 8)).join('') + M.map(([p, r, c], i) => k.t('m' + i, X + c * S + 46, Y + r * S + 66, p, p === 'X' ? 's64 ct ns' : 's64 cg ns')).join('') +
          [0, 1, 2].map(r => k.pill('r' + r, X + 345, Y + 46 + r * S, ['0', '0', '+1'][r], k.C.lamber, 28)).join('') + [0, 1, 2].map(c => k.pill('k' + c, X + c * S + 46, Y + 335, ['0', '+1', '0'][c], k.C.lamber, 28)).join('') + k.pill('d', X + 375, Y + 345, '+3', k.C.focus, 40) + k.line('w', X + 20, Y + 20, X + 272, Y + 272, k.C.green, 10) +
          k.box('p', 160, -290, 300, 190, k.in(310, -240, 'X: +1, O: -1', 's32') + k.in(310, -185, 'reaches 3 or -3?', 's30') + k.in(310, -135, 'won', 's38 cg'), k.C.lgreen) + k.pill('o', 310, -40, 'O(1) per move', k.C.lgreen, 32) +
          [['chess', 'each piece knows its moves'], ['undo', 'a stack of moves']].map(([x, y], i) => k.box('q' + i, -460 + i * 470, 115, 450, 90, k.in(-400 + i * 470, 171, x, 's30') + k.in(-182 + i * 470, 170, y, 's25 cd'), k.C.lblue, 14)).join('') + k.t('e', 0, 280, 'count while you play, do not search after it', 's36 cg');
      },
      anim: a => { a.pop('c0 c1 c2 c3 c4 c5 c6 c7 c8', 0.4, 0.05); a.pop('p', 1.2); [0, 1, 2, 3, 4].forEach(i => a.fin('m' + i, 2.2 + i * 0.7)); a.pop('r0 r1 r2', 5.8, 0.1); a.pop('k0 k1 k2', 6.2, 0.1); a.pop('d', 6.8); a.draw('w', 7.2, 0.5); a.pop('o', 7.8); a.pop('q0', 8.5); a.pop('q1', 9); a.fin('e', 9.9); }
    },
    {
      name: "Logger", h2: "A logger, and a notification service",
      simple: "A letter office: each letter gets a stamp (note, warning, alarm). Small notes go into the drawer. Alarms also ring the phone. And the writer does not wait until the letter has arrived.",
      tech: "`Logger.log(level, message)`. **Levels** are ordered: debug, info, warn, error. Everything below the limit is dropped. **Sinks** are an interface: console, file, network (**Strategy**), and one message can go to several (**Observer**). Do not write in the thread of the user: put it into a bounded **queue**, and one worker writes in **batches**. Decide what happens when it is full: drop debug, never drop errors. A **notification** service is the same shape: channels (email, SMS, push), templates, user preferences, retries, and an id, so that nothing is sent twice.",
      say: "Levels filter, sinks are pluggable, and a bounded queue with a batching worker keeps the caller fast. A notification service has the same shape, plus user preferences, retries and deduplication.",
      draw: k => `
        ${['debug', 'info', 'warn', 'error'].map((s, i) => k.pill('l' + i, -390, -280 + i * 72, s, [k.C.card, k.C.lblue, k.C.lamber, k.C.lterra][i], 30)).join('')}${k.box('f', -290, -315, 90, 290, k.in(-245, -180, 'limit', 's26') + k.in(-245, -145, 'info', 's28 m'), k.C.focus, 12)}${k.no('x', -290, -280, 24)}
        ${k.t('qt', -45, -240, 'queue', 's28 cd')}${k.cells('q', ['', '', '', ''], -145, -215, 50, {})}${k.arrow('a0', -195, -190, -152, -190)}${k.arrow('a1', 62, -190, 105, -190)}${k.node('w', 155, -190, 'worker', 48, k.C.lpurple, 24)}
        ${['console', 'file', 'network'].map((s, i) => k.box('s' + i, 270, -310 + i * 90, 190, 72, k.in(365, -264 + i * 90, s, 's30'), k.C.lgreen, 12) + k.arrow('b' + i, 205, -200 + i * 10, 262, -274 + i * 90, k.C.ink, 4)).join('')}
        ${k.t('t', 0, -80, 'the caller does not wait', 's30 cg')}
        ${k.t('h', 0, 35, 'a notification service has the same shape', 's34')}
        ${[['what', 'template'], ['who', 'preferences'], ['how', 'email, SMS, push'], ['once', 'id, retries']].map(([p, q], i) => k.box('n' + i, -460 + i * 232, 70, 220, 120, k.in(-350 + i * 232, 118, p, 's34') + k.in(-350 + i * 232, 162, q, 's25 cd'), k.C.lblue)).join('')}
        ${k.t('e', 0, 270, 'queue full? drop debug, never drop an error', 's34 ct')}`,
      anim: a => { a.pop('l0 l1 l2 l3', 0.4, 0.12); a.pop('f', 1.4); a.pop('x', 1.9); a.dim('l0', 2); a.fin('qt', 2.5); a.arr('a0', 2.6, 0.2); a.pop('q_0 q_1 q_2 q_3', 2.8, 0.1); a.fill('q_1 q_2 q_3', 3.6, 'lamber'); a.fin('t', 3.8); a.arr('a1', 4.4, 0.2); a.pop('w', 4.6); a.arr('b0 b1 b2', 5.1, 0.2); a.pop('s0 s1 s2', 5.3, 0.12); a.fin('h', 6.8); a.pop('n0 n1 n2 n3', 7.2, 0.2); a.fin('e', 9); }
    },
    {
      name: "Which pattern", h2: "What you hear, which pattern",
      simple: "Doctors listen to words: \"it hurts when I climb stairs\". You can do the same: some sentences in a question point to one pattern.",
      tech: "\"Different ways to calculate\": **Strategy**. \"Tell others when it changes\": **Observer**. \"It behaves differently depending on its status\": **State**. \"Create one of several types\": **Factory**. \"Many optional settings\": **Builder**. \"Add extras, in any mix\": **Decorator**. \"Undo\" or \"do it later\": **Command**. \"Pass it on until somebody can handle it\": **Chain of responsibility**, such as approvals or middleware. \"The library has a different interface\": **Adapter**. First describe the **problem**, then the name. A pattern without a problem only makes the code longer.",
      say: "I describe the problem first and then name the pattern, for example undo means Command and changing algorithms means Strategy. I avoid patterns when a simple function is enough.",
      draw: k => [['many ways to calculate', 'Strategy'], ['tell the others', 'Observer'], ['depends on its status', 'State'], ['make one of many types', 'Factory'], ['extras in any mix', 'Decorator'], ['undo, do it later', 'Command'], ['pass it on until one can', 'Chain']].map(([q, p], i) => k.box('q' + i, -460, -325 + i * 78, 520, 64, k.in(-200, -282 + i * 78, q, 's30'), k.C.lamber, 12) + k.arrow('a' + i, 68, -293 + i * 78, 132, -293 + i * 78) + k.box('p' + i, 142, -325 + i * 78, 318, 64, k.in(301, -281 + i * 78, p, 's32'), k.C.lgreen, 12)).join('') + k.t('e', 0, 285, 'no problem? then no pattern', 's38 ct'),
      anim: a => { for (let i = 0; i < 7; i++) { a.pop('q' + i, 0.4 + i * 1.15); a.arr('a' + i, 0.8 + i * 1.15, 0.2); a.pop('p' + i, 1 + i * 1.15); } a.fin('e', 9); }
    }
  ],
  qa: [
    ["Which algorithm idea fits an elevator?", "SCAN: serve all stops in the current direction, then turn."],
    ["How many payments are needed at most for n friends?", "n minus 1, with one net balance per person and a greedy match."],
    ["Which pattern fits a vending machine?", "State: each state decides what insert, select and refund do."],
    ["How do you check a win in O(1)?", "Counters for each row, column and diagonal: X adds 1, O subtracts 1."],
    ["Which pattern gives undo?", "Command: keep a stack of actions that can be reversed."]
  ]
});
