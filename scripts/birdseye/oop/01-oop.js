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
