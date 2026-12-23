BE.chapter({
  n: 2, title: "Patterns for many services", lines: ["Patterns for", "many services"],
  topics: [["where to cut", "saga", "outbox"], ["event sourcing", "gateway, BFF", "moving slowly"]],
  example: "Running example: Billu's shop grows into orders, stock, payment and delivery",
  blurb: "Where to cut a system, the saga instead of one big transaction, the outbox, event sourcing and CQRS, gateways, and moving away from a monolith.", lesson: "module-6",
  covers: "microservices, bounded context, database per service, distributed monolith, two-phase commit, saga with choreography and orchestration, compensating transactions, transactional outbox, change data capture, event sourcing, CQRS, API gateway, backend for frontend, service mesh, bulkhead, strangler fig migration",
  intro: "Cutting a system into services is easy. The hard part comes after: one order now touches four databases, and any of them can say no. These patterns are the answers.",
  points: ["Cut along the business, not along the layers", "Undo a trip that is half booked", "Save and tell, without losing one of them", "Keep the story, not only the result", "How to leave the old system alive"],
  scenes: [
    {
      name: "Where to cut", h2: "Where to cut the system",
      simple: "A big family house becomes flats. Good: each flat has its own kitchen and door. Bad: one flat has all kitchens, another one all beds. Then everybody runs through the stairs all day.",
      tech: "Cut along **business abilities** (orders, stock, payment), not along technical layers. A **bounded context** is an area where one word has one meaning: \"product\" in the warehouse is a box, in the shop a page. Each service owns its **data**: nobody else reads its tables. The warning sign is the **distributed monolith**: every change needs three teams, everything must be deployed together, and one page needs ten calls in a row. For a small team one **modular monolith** is the better start. The real reasons to split are **teams** and different **scaling**, not fashion.",
      say: "I split by business capability with a database per service. If services must be deployed together or share tables, it is a distributed monolith. For small teams I start with a modular monolith.",
      draw: k => `
        ${[['orders', 'lblue'], ['stock', 'lgreen'], ['payment', 'lamber']].map(([n, c], i) => k.box('g' + i, -460 + i * 160, -310, 148, 250, k.in(-386 + i * 160, -262, n, 's29'), k.C[c]) + k.sym('d' + i, 'db', -386 + i * 160, -165, 70, 76, '') + k.ok('o' + i, -386 + i * 160, -90, 18)).join('')}${k.t('gt', -225, -20, 'by business: own door, own data', 's28 cg')}
        ${['all pages', 'all logic', 'all tables'].map((n, i) => k.box('b' + i, 50, -310 + i * 86, 410, 74, k.in(255, -262 + i * 86, n, 's30'), k.C.lterra, 12)).join('')}${k.t('bt', 255, -20, 'by layer: everybody waits', 's28 ct')}
        ${k.box('m', -460, 25, 920, 100, k.in(-240, 70, 'distributed monolith', 's34 ct') + k.in(-240, 108, 'the worst of both', 's26 cd') + k.in(230, 86, '3 teams, 1 release, 10 calls', 's30'), k.C.card)}
        ${k.box('s', -330, 155, 660, 80, k.in(0, 206, 'small team? one app with clean modules', 's34'), k.C.lgreen, 40)}
        ${k.t('e', 0, 300, 'split for teams and load, not for fashion', 's38 cg')}`,
      anim: a => { for (let i = 0; i < 3; i++) { a.pop('g' + i, 0.4 + i * 0.5); a.pop('d' + i, 0.7 + i * 0.5); a.pop('o' + i, 1 + i * 0.5); } a.fin('gt', 2.4); a.pop('b0 b1 b2', 3.6, 0.15); a.fin('bt', 4.6); a.pop('m', 6); a.pop('s', 7.6); a.fin('e', 9); }
    },
    {
      name: "Saga", h2: "Saga: undo what you have done",
      simple: "You book a flight, a hotel and a car. The car is not possible. You cannot turn back time, but you can cancel the hotel and cancel the flight, one after the other.",
      tech: "One database transaction cannot reach over four services. **Two-phase commit** (2PC) exists, but it locks everything and stops if the coordinator dies. A **saga** is a chain of **local** transactions. If a step fails, run **compensating** actions backwards: give the money back, release the stock. **Choreography**: services react to each other's events, simple with 2 or 3 steps, hard to follow with more. **Orchestration**: one coordinator (Temporal, Step Functions) knows the plan. Each step must be **idempotent**. Others can see the middle state, so show \"in progress\". Put steps that cannot be undone **last**.",
      say: "A saga replaces a distributed transaction with local transactions plus compensations. I use orchestration when there are more than a few steps, make each step idempotent and put irreversible steps last.",
      draw: k => `
        ${[['order', 'lblue'], ['stock', 'lgreen'], ['pay', 'lamber'], ['courier', 'lpurple']].map(([n, c], i) => k.box('s' + i, -460 + i * 240, -290, 200, 90, k.in(-360 + i * 240, -234, n, 's34'), k.C[c]) + (i ? k.arrow('a' + i, -254 + (i - 1) * 240, -245, -228 + (i - 1) * 240, -245, k.C.green, 6, 14) : '')).join('')}${[0, 1, 2].map(i => k.ok('o' + i, -360 + i * 240, -300, 22)).join('')}${k.no('x', 360, -300, 26)}
        ${['cancel', 'give back', 'refund'].map((n, i) => k.box('c' + i, -460 + i * 240, -140, 200, 80, k.in(-360 + i * 240, -90, n, 's30'), k.C.lterra) + k.arrow('b' + i, i === 2 ? 340 : -240 + (i + 1) * 240 - 20, i === 2 ? -192 : -100, i === 2 ? 230 : -254 + i * 240, i === 2 ? -120 : -100, k.C.terra, 6, 14)).join('')}
        ${[['events', 'they tell each other', 'good for 2 or 3 steps', 'lblue'], ['coordinator', 'one knows the plan', 'good for many steps', 'lgreen']].map(([n, d, t, c], i) => k.box('k' + i, -460 + i * 470, -15, 450, 135, k.in(-235 + i * 470, 32, n, 's36') + k.in(-235 + i * 470, 72, d, 's28') + k.in(-235 + i * 470, 106, t, 's25 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 180, '2PC locks everybody until the last one answers', 's32 ct')}${k.t('e', 0, 265, 'you cannot roll back, so do the opposite', 's38 cg')}`,
      anim: a => { a.pop('s0', 0.4); a.pop('o0', 0.8); a.arr('a1', 1, 0.2); a.pop('s1', 1.2); a.pop('o1', 1.6); a.arr('a2', 1.8, 0.2); a.pop('s2', 2); a.pop('o2', 2.4); a.arr('a3', 2.6, 0.2); a.pop('s3', 2.8); a.pop('x', 3.3); a.shake('s3', 3.5); a.arr('b2', 4.2, 0.3); a.pop('c2', 4.5); a.arr('b1', 5, 0.3); a.pop('c1', 5.3); a.arr('b0', 5.8, 0.3); a.pop('c0', 6.1); a.pop('k0', 7.2); a.pop('k1', 7.8); a.fin('t', 8.8); a.fin('e', 9.7); }
    },
    {
      name: "Outbox", h2: "Save and tell: the outbox",
      simple: "You write \"parcel sent\" in your book, and then you want to call the customer. In between the phone dies. So write a note \"must call\" on the same page. Somebody goes through the notes every minute.",
      tech: "The **dual write** problem: save to the database **and** send to Kafka. If the app dies in between, one of the two is missing, and no order of the steps is safe. **Transactional outbox**: write the order and a row in the table `outbox` in **one** transaction. A relay reads new rows and sends them, or **change data capture** (Debezium) reads the log of the database. It can send **twice**, so it is at-least-once, and the receiver keeps the ids it has seen (**inbox**). \"Exactly once\" over a network does not exist: it is at-least-once plus idempotency.",
      say: "I avoid dual writes with a transactional outbox: the event is stored in the same transaction and a relay or CDC publishes it. Delivery is at least once, so consumers deduplicate by event id.",
      draw: k => `
        ${k.box('a', -460, -290, 170, 100, k.in(-375, -230, 'app', 's36'), k.C.lblue)}${k.sym('d', 'db', -60, -315 + 70, 120, 130, '')}${k.sym('q', 'queue', 340, -240, 150, 80, 'Kafka', 's28')}
        ${k.arrow('w0', -282, -250, -130, -250, k.C.green, 6)}${k.path('w1', 'M-375,-184 C-375,-90 200,-90 320,-180', k.C.terra, 6)}${k.no('x', -20, -112, 28)}${k.t('xt', 110, -95, 'the app dies here', 's26 ct')}
        ${k.box('t', -460, -40, 520, 130, k.in(-200, 0, 'one transaction', 's28 cd') + k.box('t0', -440, 15, 235, 60, k.in(-322, 55, 'orders', 's30 m'), k.C.lgreen, 8) + k.box('t1', -190, 15, 235, 60, k.in(-72, 55, 'outbox', 's30 m'), k.C.focus, 8), k.C.card)}
        ${k.node('r', 175, 30, 'relay', 50, k.C.lpurple, 28)}${k.arrow('r0', 68, 35, 118, 32)}${k.arrow('r1', 215, -8, 320, -175, k.C.green, 6)}
        ${k.box('i', 260, 40, 200, 90, k.in(360, 80, 'seen id 81?', 's27') + k.in(360, 115, 'skip it', 's27 cg'), k.C.lamber)}
        ${k.t('s', 0, 170, 'it may arrive twice, never zero times', 's34')}${k.t('e', 0, 260, 'at least once + idempotent = as good as once', 's38 cg')}`,
      anim: a => { a.pop('a', 0.4); a.pop('d q', 0.7, 0.1); a.arr('w0', 1.4, 0.3); a.draw('w1', 2, 0.6); a.pop('x', 2.6); a.fin('xt', 2.7); a.dim('w1', 3.2, 0.25); a.pop('t', 4); a.pop('t0', 4.3); a.pop('t1', 4.5); a.arr('r0', 5.4, 0.2); a.pop('r', 5.6); a.arr('r1', 6.2, 0.4); a.pop('i', 7.2); a.fin('s', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "Event sourcing", h2: "Keep the story, not only the result",
      simple: "A bank does not only write \"you have 70\". It writes: plus 100, minus 50, plus 20. The 70 can be calculated again at any time, and everybody can see how it came.",
      tech: "**Event sourcing**: save every change as an event that is never edited. The current state is the **sum** of all events. You get a full history, you can rebuild any day, and find errors. **Snapshots** save the state every 100 events or so, so that reading stays quick. **CQRS** splits writing and reading: commands go to one model, and events build one or more **read models**, each made for one screen. The price: more parts, the read side is a little **behind**, old event formats must stay readable. Good for money, orders and audits. For a simple form page it is far too much.",
      say: "Event sourcing stores immutable events and derives state by replaying them, with snapshots for speed. CQRS builds separate read models from them. I use it where audit and history matter, not for plain CRUD.",
      draw: k => `
        ${[['+100', 'lgreen'], ['-50', 'lterra'], ['+20', 'lgreen']].map(([v, c], i) => k.box('v' + i, -460 + i * 165, -300, 150, 90, k.in(-385 + i * 165, -242, v, 's38 m'), k.C[c], 12) + (i ? k.line('l' + i, -308 + (i - 1) * 165, -255, -297 + (i - 1) * 165, -255, k.C.ink, 6) : '')).join('')}${k.t('n', -230, -165, 'never changed, only added', 's27 cd')}
        ${k.arrow('a', 40, -255, 120, -255, k.C.ink, 7)}${k.box('s', 130, -315, 330, 120, k.in(295, -270, 'state = the sum', 's28 cd') + k.in(295, -215, '70', 's48 m cg'), k.C.focus)}
        ${k.box('w', -460, -120, 260, 120, k.in(-330, -72, 'write', 's34') + k.in(-330, -30, 'checks the rules', 's26 cd'), k.C.lblue)}${k.box('e0', -130, -120, 260, 120, k.in(0, -72, 'events', 's34') + k.in(0, -30, 'the truth', 's26 cd'), k.C.focus)}${[['my orders', -120], ['best sellers', -52]].map(([n, y], i) => k.box('r' + i, 200, y, 260, 60, k.in(330, y + 40, n, 's28'), k.C.lgreen, 10) + k.arrow('q' + i, 138, -60, 192, y + 30, k.C.ink, 5)).join('')}${k.arrow('p', -194, -60, -138, -60)}
        ${k.t('c', 330, 45, 'one list for each screen', 's26 cd')}
        ${[['good for', 'money, orders', 'lgreen'], ['too much for', 'a simple form', 'lterra']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 470, 75, 450, 90, k.in(-360 + i * 470, 131, n, 's29') + k.in(-140 + i * 470, 131, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 220, 'the reading side is a moment behind', 's32 ct')}${k.t('e', 0, 295, 'the result can always be calculated again', 's38 cg')}`,
      anim: a => { a.pop('v0', 0.4); a.draw('l1', 0.9, 0.2); a.pop('v1', 1); a.draw('l2', 1.5, 0.2); a.pop('v2', 1.6); a.fin('n', 2.2); a.arr('a', 2.8, 0.3); a.pop('s', 3.1); a.pop('w', 4.4); a.arr('p', 4.9, 0.2); a.pop('e0', 5.1); a.arr('q0 q1', 5.7, 0.2); a.pop('r0', 5.9); a.pop('r1', 6.2); a.fin('c', 6.6); a.pop('k0', 7.4); a.pop('k1', 7.9); a.fin('t', 8.8); a.fin('e', 9.6); }
    },
    {
      name: "Gateway", h2: "Gateway, BFF and service mesh",
      simple: "A hotel has one reception. It checks who you are and sends you to the right floor. The business guest and the family get different maps of the same house.",
      tech: "**API gateway**: one door for all clients. It ends TLS, checks the token, limits the rate and routes. Do not put business rules there, or it becomes the new monolith. **BFF** (backend for frontend): a small backend for each kind of client. The phone gets one small answer instead of seven calls, the web page gets more. **Service mesh** (Istio, Linkerd): a small proxy next to each service, which does encryption between services (mTLS), retries and metrics, without code in the app. **Bulkhead**: separate pools, so one slow service cannot eat all threads.",
      say: "The gateway handles cross-cutting concerns at the edge, a BFF shapes responses per client, and a mesh handles service-to-service traffic. Bulkheads and timeouts keep one slow dependency from taking everything down.",
      draw: k => `
        ${k.sym('u0', 'phone', -410, -250, 56, 92, '')}${k.sym('u1', 'laptop', -410, -70, 110, 70, '')}
        ${k.box('g', -310, -310, 110, 330, '', k.C.focus)}${k.t('gt', -255, -150, 'gate', 's30 ns')}${k.t('gt2', -255, -112, 'way', 's30 ns')}
        ${k.box('b0', -140, -290, 210, 90, k.in(-35, -235, 'BFF phone', 's29'), k.C.lpurple)}${k.box('b1', -140, -110, 210, 90, k.in(-35, -55, 'BFF web', 's29'), k.C.lpurple)}
        ${['orders', 'stock', 'payment'].map((n, i) => k.box('s' + i, 190, -315 + i * 115, 190, 90, k.in(285, -260 + i * 115, n, 's30'), k.C.lgreen) + k.box('m' + i, 390, -315 + i * 115, 60, 90, k.in(420, -262 + i * 115, 'P', 's28 m'), k.C.lamber, 10)).join('')}
        ${k.arrow('a0', -378, -250, -318, -240)}${k.arrow('a1', -350, -75, -318, -90)}${k.arrow('c0', -192, -245, -148, -245)}${k.arrow('c1', -192, -65, -148, -65)}${[0, 1, 2].map(i => k.arrow('d' + i, 76, i < 2 ? -245 + i * 14 : -65, 182, -270 + i * 115, k.C.ink, 4)).join('')}
        ${k.t('mt', 320, 60, 'P: a small proxy (mesh)', 's26 cd')}
        ${[['gateway', 'login, limits, routes', 'focus'], ['BFF', 'one answer per screen', 'lpurple'], ['bulkhead', 'own pool for each', 'lblue']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 85, 296, 115, k.in(-312 + i * 310, 134, n, 's34') + k.in(-312 + i * 310, 178, d, 's26 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 280, 'no business rules in the gateway', 's38 ct')}`,
      anim: a => { a.pop('u0 u1', 0.4, 0.1); a.arr('a0 a1', 0.9, 0.2); a.pop('g', 1.2); a.fin('gt gt2', 1.4); a.arr('c0 c1', 2.2, 0.2); a.pop('b0 b1', 2.4, 0.15); a.arr('d0 d1 d2', 3.4, 0.2); a.pop('s0 s1 s2', 3.6, 0.15); a.pop('m0 m1 m2', 4.8, 0.15); a.fin('mt', 5.4); a.pop('k0', 6.4); a.pop('k1', 7); a.pop('k2', 7.6); a.fin('e', 9); }
    },
    {
      name: "Moving slowly", h2: "Leaving the old system alive",
      simple: "There is a fig tree that grows around an old tree. It gets stronger year after year. One day the old tree inside is gone, and nobody noticed the moment.",
      tech: "Never rewrite everything at once: for a year you deliver nothing, and the old system goes on changing. **Strangler fig**: put a **proxy** in front, move **one** part, for example search, send its traffic to the new service, and repeat. **Anti-corruption layer**: a translator, so that the strange old names do not come into the new code. For the data: write to **both**, compare, then switch the reading, then stop the old one (**expand and contract**). **Shadow traffic**: the new service gets a copy of real requests, and its answers are only compared. Always keep the way **back** open.",
      say: "I use the strangler fig pattern: route through a facade, move one capability at a time, run in shadow mode to compare, then shift traffic gradually with a quick rollback. No big-bang rewrite.",
      draw: k => `
        ${k.box('p', -460, -310, 150, 300, k.in(-385, -150, 'proxy', 's34'), k.C.focus)}
        ${k.box('o', -200, -310, 300, 300, k.in(-50, -270, 'old app', 's30 cd'), k.C.lterra)}${['search', 'orders', 'users'].map((n, i) => k.box('o' + i, -180, -245 + i * 76, 260, 64, k.in(-50, -203 + i * 76, n, 's28'), k.C.card, 8)).join('')}
        ${['search', 'orders', 'users'].map((n, i) => k.box('n' + i, 200, -245 + i * 76, 260, 64, k.in(330, -203 + i * 76, n, 's28'), k.C.lgreen, 8)).join('')}${k.t('nt', 330, -275, 'new services', 's28 cg')}
        ${[0, 1, 2].map(i => k.arrow('a' + i, -304, -213 + i * 76, -188, -213 + i * 76, k.C.ink, 5) + k.path('b' + i, `M-304,${-222 + i * 76} C-220,${-262 + i * 76} 120,${-262 + i * 76} 192,${-222 + i * 76}`, k.C.green, 5)).join('')}
        ${[['write to both', 'lblue'], ['compare', 'lamber'], ['read the new one', 'lgreen'], ['switch it off', 'lpurple']].map(([s, c], i) => k.box('s' + i, -460 + i * 232, 30, 220, 80, k.in(-350 + i * 232, 79, s, 's26'), k.C[c], 40) + (i ? k.arrow('sa' + i, -238 + (i - 1) * 232, 70, -232 + (i - 1) * 232, 70, k.C.ink, 3, 9) : '')).join('')}
        ${k.box('r', -330, 140, 660, 80, k.in(0, 191, 'big rewrite: one year, and nothing delivered', 's31 ct'), k.C.card, 14)}
        ${k.t('e', 0, 290, 'one part, then the next, always with a way back', 's36 cg')}`,
      anim: a => { a.pop('p', 0.4); a.pop('o', 0.8); a.pop('o0 o1 o2', 1, 0.1); a.arr('a0 a1 a2', 1.6, 0.3); for (let i = 0; i < 3; i++) { const t = 2.8 + i * 1.3; if (!i) a.fin('nt', t); a.pop('n' + i, t); a.out('a' + i, t + 0.4); a.draw('b' + i, t + 0.4, 0.4); a.dim('o' + i, t + 0.6, 0.15); } a.dim('o', 6.6, 0.3); a.pop('s0', 7); a.pop('s1', 7.4); a.pop('s2', 7.8); a.pop('s3', 8.2); a.pop('r', 9); a.fin('e', 9.9); }
    }
  ],
  qa: [
    ["What is a distributed monolith?", "Services that must be changed and deployed together, or that share tables."],
    ["How does a saga undo a failed step?", "With compensating actions for the steps before, in reverse order."],
    ["Which problem does the outbox solve?", "Saving to the database and sending an event, without losing one of them."],
    ["What is the state in event sourcing?", "The sum of all events. It can always be built again."],
    ["How do you replace an old system?", "Piece by piece behind a proxy: the strangler fig pattern."]
  ]
});
