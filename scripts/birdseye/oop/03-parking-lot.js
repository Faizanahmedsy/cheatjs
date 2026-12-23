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
