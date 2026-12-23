BE.chapter({
  n: 4, title: "Design a ticket shop", lines: ["Design a", "ticket shop"],
  topics: [["two kinds of load", "hold a seat", "the waiting room"], ["the seat map", "from hold to ticket", "bots and fairness"]],
  example: "Running example: a concert with 40,000 seats, and a million people at 10:00",
  blurb: "Browsing against buying, holding a seat for ten minutes, a waiting room for the rush, a live seat map, and tickets that are never sold twice.", lesson: "module-13b",
  covers: "ticket booking system design, movie and concert tickets, read heavy and write contention, seat hold with an expiry time, Redis lock and database constraint, virtual waiting room, seat map with WebSocket or polling, payment timeout, overselling, bots, fairness, isolation and row locks",
  intro: "Most days nothing happens. Then, at ten o'clock, a million people want 40,000 seats in the same minute. The question is not how to be quick. It is how to be fair and exact in that minute.",
  points: ["Why browsing and buying need two designs", "Hold a seat without blocking it for ever", "A queue in front of the shop", "A map that shows red and green in time", "The one row that must never be sold twice"],
  scenes: [
    {
      name: "Two loads", h2: "Browsing is easy, buying is hard",
      simple: "Looking through the shop window costs nothing, a thousand people can do it at once. But only one of them can take the last dress from the rail.",
      tech: "Requirements: find events, see free seats, hold, pay, get a ticket. Out of scope: resale. Numbers: 1 million users in the first minute is about **17,000 requests per second**, but only 40,000 seats, so at most some hundred **purchases** per second. **Browsing**: read heavy, nearly static. CDN and cache, a search engine for text and city, a little old is fine. **Buying**: write **contention** on a few rows. Here the database must be exact. So split them: an outage in the search must not stop a payment. Tables: `event`, `seat` (event, number, status, held_until, order_id), `order`.",
      say: "Reads are huge but cacheable, writes are few but contended. I serve browsing from CDN and cache with eventual consistency, and seat allocation from a strongly consistent database.",
      draw: k => `
        ${k.box('l', -460, -310, 450, 250, k.in(-235, -262, 'browse', 's40') + k.in(-235, -212, '17,000 per second', 's32 m'), k.C.lblue)}${['CDN', 'cache', 'search'].map((s, i) => k.box('l' + i, -440 + i * 138, -170, 128, 80, k.in(-376 + i * 138, -119, s, 's28'), k.C.card, 10)).join('')}
        ${k.box('r', 10, -310, 450, 250, k.in(235, -262, 'buy', 's40') + k.in(235, -212, 'a few hundred per second', 's30 m'), k.C.lterra)}${k.sym('db', 'db', 130, -125, 90, 96, '')}${k.t('dt', 300, -115, 'one exact place', 's28 ns')}
        ${k.t('lt', -235, -20, 'a little old is fine', 's30 cg')}${k.t('rt', 235, -20, 'must be exact', 's30 ct')}
        ${k.code('c', -460, 15, ['seat: event_id, number, status, held_until, order_id', 'UNIQUE (event_id, number)'], 920, 27)}
        ${k.t('t', 0, 190, '1,000,000 people, 40,000 seats: 96 of 100 go home without', 's31')}${k.t('e', 0, 275, 'one page is a shop window, the other is the last dress', 's35 cg')}`,
      anim: a => { a.pop('l', 0.4); a.pop('l0 l1 l2', 1, 0.15); a.fin('lt', 1.8); a.pop('r', 3); a.pop('db', 3.6); a.fin('dt', 3.8); a.fin('rt', 4.4); a.pop('c', 5.6); a.hl('c', 1, 6.4, 27); a.fin('t', 7.4); a.fin('e', 8.6); }
    },
    {
      name: "Hold a seat", h2: "Hold a seat for ten minutes",
      simple: "You put your jacket on a chair in the cinema. For ten minutes it is yours. If you do not come back with popcorn, somebody else may sit there.",
      tech: "If the seat is only taken **after** the payment, two people pay for one seat. If you keep a database lock during the payment, it blocks for minutes. So: a **hold with an end time**. One atomic statement: `UPDATE seat SET status='HELD', held_until=now()+10min, user=... WHERE id=7 AND (status='FREE' OR (status='HELD' AND held_until < now()))`. Changed rows = 1: yours. 0: gone. An old hold ends by itself, because the **condition** looks at the time. No cleaning job is needed for correctness. **Redis** `SET seat:7 user NX EX 600` is quicker for the rush, but the database constraint stays the **last** word.",
      say: "I hold the seat with a conditional update that also accepts expired holds, so no long transaction and no cleanup job is needed for correctness. Redis can absorb the rush, but the database has the final say.",
      draw: k => `
        ${[[-370, -260], [-250, -260], [-130, -260], [-370, -150], [-250, -150], [-130, -150]].map(([x, y], i) => k.box('s' + i, x - 50, y - 42, 100, 84, k.in(x, y + 12, i + 4, 's32 m'), k.C.lgreen, 14)).join('')}
        ${k.sym('a', 'user', 90, -265, 56, 68, 'Asha', 's26')}${k.sym('b', 'user', 90, -140, 56, 68, 'Ravi', 's26')}${k.arrow('x0', 50, -250, -70, -262, k.C.green, 6)}${k.arrow('x1', 50, -145, -75, -232, k.C.terra, 6)}${k.ok('y', 150, -285, 24)}${k.no('n', 150, -160, 24)}
        ${k.box('t', 220, -310, 240, 130, k.in(340, -262, 'held until', 's28 cd') + k.in(340, -210, '10:12', 's46 m'), k.C.focus)}${k.t('t2', 340, -140, '10:12 is over?', 's27')}${k.t('t3', 340, -102, 'free by itself', 's27 cg')}
        ${k.code('c', -460, -45, ["UPDATE seat SET status = 'HELD', held_until = now() + '10 min'", "WHERE id = 6 AND (status = 'FREE'", "   OR (status = 'HELD' AND held_until < now()))"], 920, 23)}
        ${[['take it after paying', 'two people pay', 'lterra'], ['lock while paying', 'blocks for minutes', 'lterra'], ['hold with an end', 'right', 'lgreen']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 120, 296, 105, k.in(-312 + i * 310, 165, n, 's28') + k.in(-312 + i * 310, 206, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 300, 'changed rows: 1 is yours, 0 is gone', 's38 cg')}`,
      anim: a => { a.pop('s0 s1 s2 s3 s4 s5', 0.4, 0.06); a.pop('a b', 1, 0.1); a.arr('x0', 1.8, 0.4); a.fill('s2', 2.2, 'focus'); a.pop('y', 2.3); a.pop('t', 2.6); a.arr('x1', 3.4, 0.4); a.shake('s2', 3.8); a.pop('n', 4); a.fin('t2', 4.8); a.fin('t3', 5.3); a.pop('c', 6.2); a.hl('c', 2, 7, 23); a.pop('k0', 7.8); a.pop('k1', 8.2); a.pop('k2', 8.6); a.fin('e', 9.7); }
    },
    {
      name: "Waiting room", h2: "A waiting room in front of the shop",
      simple: "The shop has place for 500 guests. If a million push at the door, the door breaks and nobody buys anything. So people get a number outside, and 500 at a time come in.",
      tech: "No system should take the full hit. A **virtual waiting room** sits at the edge (CDN): a static page, very cheap. Each visitor gets a **token** with a place in the queue. A counter lets in only as many as the shop can serve, for example 50 per second. The token is **signed**, so nobody can write a better number. The page asks every few seconds: \"your place: 12,400, about 4 minutes\". Everybody who came **before** 10:00 gets a **random** place, otherwise the fastest script wins. The backend now sees a flat line instead of a cliff. When the seats are gone, tell the people at once.",
      say: "I put a virtual waiting room at the edge with signed queue tokens and admit users at the rate the backend can handle. People who arrive early get a random position, which is fairer and removes the bot advantage.",
      draw: k => `
        ${Array.from({ length: 24 }, (_, i) => k.dot('u' + i, -440 + (i % 6) * 38, -290 + ((i / 6) | 0) * 46, k.C.blue, 14)).join('')}${k.t('ut', -345, -85, '1,000,000', 's30 m cd')}
        ${k.box('w', -180, -315, 240, 220, k.in(-60, -268, 'waiting room', 's30') + k.in(-60, -224, 'at the edge, cheap', 's23 cd') + k.in(-60, -165, 'no. 12,400', 's30 m') + k.in(-60, -122, '4 minutes', 's26 cd'), k.C.lamber)}
        ${k.box('g', 90, -315, 34, 220, '', k.C.focus, 8)}${k.t('gt', 107, -65, '50 per s', 's25 cd')}
        ${k.box('s', 200, -315, 260, 220, k.in(330, -268, 'shop', 's36') + k.in(330, -120, 'quiet and quick', 's27 cg'), k.C.lgreen)}${[0, 1, 2].map(i => k.dot('v' + i, 107, -200, k.C.blue, 14)).join('')}
        ${k.path('p0', 'M-440,60 L-330,60 L-325,-25 L-300,-25 L-290,40 L-250,60 L-60,60', k.C.terra, 7)}${k.t('p0t', -250, 100, 'without: a cliff', 's28 ct')}${k.path('p1', 'M60,60 L120,15 L420,15 L450,60', k.C.green, 7)}${k.t('p1t', 255, 100, 'with: a flat line', 's28 cg')}
        ${[['signed token', 'nobody writes his own number', 'lblue'], ['before 10:00', 'a random place, not the first click', 'lpurple']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 470, 130, 450, 90, k.in(-235 + i * 470, 170, n, 's31') + k.in(-235 + i * 470, 206, d, 's24 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 295, 'protect the shop, and be honest with the people', 's36 cg')}`,
      anim: a => { a.pop(Array.from({ length: 24 }, (_, i) => 'u' + i).join(' '), 0.4, 0.03); a.fin('ut', 1.4); a.pop('w', 2); a.pop('g', 2.8); a.fin('gt', 3); a.pop('s', 3.4); [0, 1, 2].forEach(i => a.fly('v' + i, [[107, -200], [250 + i * 75, -190]], 4 + i * 0.5, 0.6, true)); a.draw('p0', 5.8, 0.7); a.fin('p0t', 6.3); a.draw('p1', 6.9, 0.7); a.fin('p1t', 7.4); a.pop('k0', 8.2); a.pop('k1', 8.7); a.fin('e', 9.8); }
    },
    {
      name: "Seat map", h2: "The seat map: red and green in time",
      simple: "On the wall hangs a plan with little lamps. If a lamp is a second late, it does not matter much. When you press on it, the seller still looks into his real book.",
      tech: "40,000 seats as JSON for each visitor and each second is far too much. Send the **shape** of the hall once, from the CDN. Send only the **status**: one or two **bits** per seat, that is about 10 kB. Then only **changes**: \"seat 812 held\". Over **SSE** or WebSocket, or simple polling every 2 seconds with a shared cache. One **bitmap** per section in Redis is quick. The map is a **hint**: it may be a second old. The truth is the conditional update when you click. If it fails, say it kindly and offer the seats beside it. In a big rush do not let people choose: \"best free seats, 2 pieces\" has much less conflict.",
      say: "The static layout comes from the CDN, seat status as a compact bitmap plus deltas over SSE. The map may be slightly stale because the hold is the real check. Under heavy load I assign the best available seats.",
      draw: k => `
        ${Array.from({ length: 60 }, (_, i) => k.box('s' + i, -450 + (i % 12) * 44, -300 + ((i / 12) | 0) * 46, 36, 36, '', k.C.lgreen, 8)).join('')}
        ${k.box('st', -300, -65, 230, 40, k.in(-185, -37, 'stage', 's25'), k.C.focus, 10)}
        ${[['the hall', 'once, from the CDN', 'lblue'], ['status', '2 bits per seat: 10 kB', 'lgreen'], ['changes', '"812 held"', 'lamber']].map(([n, d, c], i) => k.box('k' + i, 110, -315 + i * 98, 350, 84, k.in(285, -279 + i * 98, n, 's31') + k.in(285, -245 + i * 98, d, 's25 cd'), k.C[c])).join('')}
        ${k.box('h', -460, 10, 450, 110, k.in(-235, 57, 'the map', 's34') + k.in(-235, 100, 'a hint, one second old', 's27 cd'), k.C.lblue)}${k.box('t', 10, 10, 450, 110, k.in(235, 57, 'the click', 's34') + k.in(235, 100, 'the real check', 's27 cg'), k.C.lgreen)}
        ${k.box('r', -460, 145, 920, 80, k.in(0, 196, 'in the rush: "best free seats, 2 pieces" instead of choosing', 's31'), k.C.lpurple, 14)}
        ${k.t('e', 0, 300, 'the picture may be late, the sale may not', 's38 cg')}`,
      anim: a => { a.pop(Array.from({ length: 60 }, (_, i) => 's' + i).join(' '), 0.3, 0.012); a.pop('st', 1.2); a.pop('k0', 1.8); a.pop('k1', 2.6); a.pop('k2', 3.4); [17, 18, 30, 31, 5, 42, 43, 44, 28].forEach((n, i) => a.fill('s' + n, 3.8 + i * 0.25, i % 3 ? 'focus' : 'terra')); a.pop('h', 6.6); a.pop('t', 7.2); a.pop('r', 8.2); a.fin('e', 9.4); }
    },
    {
      name: "To the ticket", h2: "From the hold to the ticket",
      simple: "The jacket is on the chair, you go to pay. The cashier takes ten seconds too long, and the time is over. Did you get the seat? The answer must be clear in every case.",
      tech: "The order is a **state machine**: `HELD`, `PAYING`, `PAID`, `TICKET`, or `EXPIRED`. When the payment starts, **extend** the hold by some minutes, so that it does not end in the middle. The webhook says paid: in **one** transaction check that the hold is still yours, set `SOLD`, write the ticket. If the hold is gone and the seat belongs to somebody else: **refund automatically**, or offer another seat. The ticket gets a **signed** QR code, so the entry can check it **offline**. E-mail and PDF go through a queue. All steps are idempotent, because webhooks come twice.",
      say: "I extend the hold when payment starts, and on the payment webhook I confirm in one transaction only if the hold is still valid, otherwise I refund. Tickets carry a signed QR code for offline checks.",
      draw: k => `
        ${[['HELD', 'lamber'], ['PAYING', 'lblue'], ['PAID', 'lgreen'], ['TICKET', 'lgreen']].map(([n, c], i) => k.box('z' + i, -460 + i * 240, -300, 200, 84, k.in(-360 + i * 240, -248, n, 's32 m'), k.C[c], 42) + (i ? k.arrow('y' + i, -254 + (i - 1) * 240, -258, -228 + (i - 1) * 240, -258, k.C.green, 6, 13) : '')).join('')}
        ${k.box('ex', -340, -160, 200, 76, k.in(-240, -112, 'EXPIRED', 's30 m'), k.C.lterra, 38)}${k.arrow('ye', -350, -210, -300, -166, k.C.terra, 5, 14)}${k.t('p', -120, -190, '+5 min', 's28 cg')}
        ${k.box('w', 40, -165, 420, 120, k.in(250, -118, 'paid, but the seat is gone?', 's30') + k.in(250, -70, 'refund at once', 's32 ct'), k.C.lterra)}
        ${k.code('c', -460, -25, ["UPDATE seat SET status = 'SOLD', order_id = 81", "WHERE id = 6 AND user_id = 42 AND status = 'HELD'"], 920, 28)}
        ${[['one transaction', 'seat + ticket', 'lgreen'], ['signed QR', 'works offline', 'lblue'], ['mail, PDF', 'through a queue', 'lamber']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 115, 296, 105, k.in(-312 + i * 310, 161, n, 's32') + k.in(-312 + i * 310, 201, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 295, 'for every way it can end, say what happens', 's36 cg')}`,
      anim: a => { a.pop('z0', 0.4); a.arr('y1', 1, 0.2); a.pop('z1', 1.2); a.fin('p', 1.6); a.arr('y2', 2.4, 0.2); a.pop('z2', 2.6); a.arr('y3', 3.2, 0.2); a.pop('z3', 3.4); a.arr('ye', 4.2, 0.3); a.pop('ex', 4.5); a.pop('w', 5.3); a.pop('c', 6.4); a.hl('c', 1, 7.2, 28); a.pop('k0', 8); a.pop('k1', 8.4); a.pop('k2', 8.8); a.fin('e', 9.8); }
    },
    {
      name: "Fair and full", h2: "Bots, fairness, and follow-ups",
      simple: "One man comes with 200 jackets and puts them on 200 chairs. So: at most four chairs for each person, show your card, and the man with the 200 jackets waits outside.",
      tech: "**Bots**: a limit per account, card and phone number, a check for humans in the waiting room, rate limits, and look for accounts created yesterday. Typical **follow-ups**. \"What if Redis dies?\" The holds are in the database too, Redis is only the quick front. \"More than one region?\" An event **lives in one region**: all writes for it go there. \"Sharding?\" By `event_id`, and a very big event gets a machine of its own. \"Seats next to each other?\" Look for a gap in the row and hold all in **one** transaction, in a fixed order, so there is no **deadlock**. \"No seat numbers?\" A counter: `UPDATE ... SET left = left - 2 WHERE left >= 2`, split into sub-counters if it gets too hot.",
      say: "I shard by event and keep each event's writes in one region. Several seats are locked in a fixed order in one transaction. Per-user limits and the waiting room handle bots, and general admission is a guarded counter.",
      draw: k => [['Redis dies?', 'the database still knows', 'lblue'], ['many regions?', 'one event, one home', 'lgreen'], ['too big?', 'split by event', 'lgreen'], ['four side by side?', 'one transaction, fixed order', 'lamber'], ['no seat numbers?', 'left = left - 2, if left >= 2', 'lpurple'], ['a bot with 200?', '4 per person, card, phone', 'lterra']].map(([q, n, c], i) => k.box('q' + i, -460, -320 + i * 90, 360, 76, k.in(-280, -271 + i * 90, q, 's32'), k.C.card, 12) + k.arrow('a' + i, -92, -282 + i * 90, -38, -282 + i * 90, k.C.ink, 4, 14) + k.box('n' + i, -28, -320 + i * 90, 488, 76, k.in(216, -271 + i * 90, n, i === 4 ? 's27 m' : 's30'), k.C[c], 12)).join('') + k.t('e', 0, 285, 'no seat twice, no person twice', 's42 cg'),
      anim: a => { for (let i = 0; i < 6; i++) { a.pop('q' + i, 0.4 + i * 1.3); a.arr('a' + i, 0.8 + i * 1.3, 0.2); a.pop('n' + i, 1 + i * 1.3); } a.fin('e', 9); }
    }
  ],
  qa: [
    ["Which part of a ticket shop is the hard one?", "Buying: many people want to write the same few rows."],
    ["Why a hold with an end time and not a database lock?", "A lock would block for minutes while the user pays."],
    ["What does the waiting room protect?", "The backend: it lets in only as many people as the shop can serve."],
    ["May the seat map be a second old?", "Yes. The conditional update at the click is the real check."],
    ["How do you shard?", "By event, so all writes of one event are in one place."]
  ]
});
