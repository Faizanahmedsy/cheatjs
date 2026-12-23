BE.chapter({
  n: 5, title: "Design a ride app", lines: ["Design a", "ride app"],
  topics: [["a flood of positions", "who is near?", "matching"], ["how long?", "states of a trip", "surge, regions"]],
  example: "Running example: Meena calls a rickshaw in Ahmedabad",
  blurb: "A flood of positions, finding drivers with cells on the map, matching without giving one driver twice, arrival times, the states of a trip, and surge prices.", lesson: "module-13c",
  covers: "ride hailing system design, location updates per second, in-memory geo index, geohash, quadtree, H3 hexagons, nearest neighbour search, driver matching with locks and offer timeouts, estimated time of arrival, road graph and traffic, trip state machine, surge pricing, sharding by region, WebSocket",
  intro: "A map with moving cars looks like magic. Inside it is one very simple question, asked a hundred thousand times per second: who is near this point right now?",
  points: ["Why the database never sees most positions", "Cut the world into hexagons", "One driver, two customers", "Why the shortest way is not the answer", "What happens when a phone goes dark"],
  scenes: [
    {
      name: "Positions", h2: "A flood of positions",
      simple: "Every rickshaw calls every four seconds: \"I am here now\". Nobody needs to write all calls into a book for ever. You only need the last one from each.",
      tech: "Numbers: 1 million drivers online, one position every **4 seconds**, makes **250,000 writes per second**. A normal database is the wrong place for that. Keep the **last** position in **memory** (Redis or an own service), with an end time: no message for 30 seconds means offline. Losing one is not bad, the next one comes at once. For the history (route, distance, disputes) send them in **batches** through Kafka into cheap storage. The phone helps too: it sends less often when the car stands still. The connection is a **WebSocket** or a light protocol, because the server also wants to talk: \"a new customer\".",
      say: "One million drivers every four seconds is 250,000 writes per second, so current positions live in memory with a TTL, and the history goes through Kafka in batches. The connection is a WebSocket for both directions.",
      draw: k => `
        ${[0, 1, 2, 3].map(i => k.sym('p' + i, 'phone', -420, -285 + i * 82, 40, 66, '') + k.arrow('a' + i, -390, -285 + i * 82, -270, -230 + i * 40, k.C.ink, 4)).join('')}
        ${k.box('n', -260, -300, 260, 230, k.in(-130, -250, '1,000,000', 's38 m') + k.in(-130, -205, 'every 4 s', 's30 cd') + k.in(-130, -140, '250,000 / s', 's38 m ct'), k.C.lterra)}
        ${k.sym('m', 'cache', 250, -240, 110, 96, '')}${k.t('mt', 250, -160, 'memory: only the last one', 's27 cg')}${k.arrow('m0', 8, -240, 185, -240, k.C.green, 7)}
        ${k.sym('k', 'queue', 170, -95, 120, 66, '')}${k.sym('s', 'bucket', 380, -95, 70, 74, '')}${k.arrow('k0', 8, -110, 102, -100, k.C.amber, 5)}${k.arrow('k1', 235, -95, 338, -95, k.C.amber, 5)}${k.t('kt', 280, -30, 'history: in batches', 's27 ca')}
        ${[['no news for 30 s', 'offline', 'lamber'], ['one lost', 'the next one comes', 'lgreen'], ['car stands still', 'send less often', 'lblue']].map(([n, d, c], i) => k.box('b' + i, -460 + i * 310, 40, 296, 110, k.in(-312 + i * 310, 88, n, 's30') + k.in(-312 + i * 310, 130, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 205, 'a database row per position? never', 's32 ct')}${k.t('e', 0, 285, 'keep now in memory, send the past away', 's38 cg')}`,
      anim: a => { a.pop('p0 p1 p2 p3', 0.4, 0.1); a.arr('a0 a1 a2 a3', 1, 0.3); a.pop('n', 1.8); a.arr('m0', 3.2, 0.4); a.pop('m', 3.6); a.fin('mt', 4); a.arr('k0', 5, 0.3); a.pop('k', 5.3); a.arr('k1', 5.8, 0.3); a.pop('s', 6.1); a.fin('kt', 6.4); a.pop('b0', 7.2); a.pop('b1', 7.7); a.pop('b2', 8.2); a.fin('q', 9); a.fin('e', 9.8); }
    },
    {
      name: "Who is near", h2: "Cut the world into cells",
      simple: "You do not measure the distance to every rickshaw in India. You look at your own square on the map, and at the squares around it. All others are too far anyway.",
      tech: "Comparing with 1 million positions is far too slow. A **geo index** gives each place a **cell**. **Geohash**: a text like `ts5e58`, and places with the same beginning are near. Careful at the borders: two houses side by side can have different cells, so always read the **8 neighbours** as well. **Quadtree**: cells that divide when they are full, good for city and country together. **H3** (from Uber) uses **hexagons**: all six neighbours are equally far. In Redis: `GEOADD` and `GEOSEARCH`. In memory: a map from cell to a set of drivers. Moving car: out of the old set, into the new one.",
      say: "I index drivers by map cell, such as H3 hexagons or geohash, and search the rider's cell plus its neighbours, widening the ring until there are enough drivers. The border problem is why neighbours are always included.",
      draw: k => {
        const hex = (cx, cy, r) => 'M' + [0, 1, 2, 3, 4, 5].map(i => (cx + r * Math.cos(Math.PI / 3 * i + Math.PI / 6)).toFixed(1) + ',' + (cy + r * Math.sin(Math.PI / 3 * i + Math.PI / 6)).toFixed(1)).join(' L') + ' Z', R = 74, W = Math.sqrt(3) * R, C = [[-240, -150]]; for (let i = 0; i < 6; i++) C.push([-240 + W * Math.cos(Math.PI / 3 * i), -150 + W * Math.sin(Math.PI / 3 * i)]);
        return C.map(([x, y], i) => k.path('h' + i, hex(x, y, R - 4), i ? k.C.amber : k.C.green, i ? 5 : 9)).join('') + k.sym('u', 'user', -240, -150, 46, 56, '') + [[1, 20, 10], [2, -25, 20], [4, 10, -20], [6, 18, -10]].map(([c, dx, dy], i) => k.dot('d' + i, C[c][0] + dx, C[c][1] + dy, k.C.terra, 14)).join('') + k.t('dt', -240, 95, 'your cell and the six around it', 's28 cg') +
          [['geohash', 'ts5e58: same start, near', 'lblue'], ['quadtree', 'full? divide it', 'lamber'], ['H3', 'hexagons, all equally far', 'lgreen']].map(([n, d, c], i) => k.box('k' + i, 60, -315 + i * 112, 400, 98, k.in(260, -274 + i * 112, n, 's34') + k.in(260, -234 + i * 112, d, 's27 cd'), k.C[c])).join('') +
          k.box('b', 60, 25, 400, 90, k.in(260, 62, 'at the border?', 's28') + k.in(260, 98, 'always read the neighbours', 's27 ct'), k.C.lterra) + k.t('t', 0, 185, 'nobody there? take one ring more', 's32') + k.t('e', 0, 270, 'do not measure all, look into the right cell', 's36 cg');
      },
      anim: a => { a.draw('h0', 0.4, 0.5); a.pop('u', 0.9); a.pop('d0 d1 d2 d3', 1.6, 0.1); a.draw('h1 h2 h3 h4 h5 h6', 2.6, 0.7); a.fin('dt', 3.5); a.bump('d0 d1 d2 d3', 3.8, 1.5); a.pop('k0', 4.6); a.pop('k1', 5.4); a.pop('k2', 6.2); a.pop('b', 7.2); a.fin('t', 8.2); a.fin('e', 9.1); }
    },
    {
      name: "Matching", h2: "Two customers, one driver",
      simple: "Two people wave at the same rickshaw. The driver can take only one. The dispatcher crosses him out of the list first, and only then asks him.",
      tech: "Take the best candidates, not simply the nearest: time to arrive, direction of the car, rating, how long he has waited. Then **reserve** the driver: an atomic `SET driver:42 trip81 NX EX 15`. Only one request wins. Send the offer over his WebSocket. He has **15 seconds**. No, or no answer: the reservation ends, take the next one. Accepted: the state in the database changes with a condition, `WHERE driver_id IS NULL`. Better than \"first come, first served\" is **batching**: collect the requests of 2 seconds in one area, and solve them together (a bipartite matching), so that the **sum** of all waiting times gets smaller.",
      say: "I rank candidates by ETA, reserve a driver atomically with a short TTL, send the offer, and fall through on timeout. Batching requests for a couple of seconds gives a better global match than greedy.",
      draw: k => `
        ${k.sym('a', 'user', -400, -240, 60, 72, 'Meena', 's27')}${k.sym('b', 'user', -400, -60, 60, 72, 'Ravi', 's27')}${k.node('d', 0, -150, 'driver', 62, k.C.focus, 30)}${k.arrow('x0', -355, -235, -72, -172, k.C.green, 6)}${k.arrow('x1', -355, -65, -72, -128, k.C.terra, 6)}${k.ok('y', -210, -240, 24)}${k.no('n', -210, -62, 24)}
        ${k.code('c', 100, -300, ['SET driver:42', '  trip81 NX EX 15'], 360, 29)}${k.t('ct', 280, -145, 'only the first one wins', 's27 cg')}${k.pill('t', 280, -80, '15 seconds', k.C.lamber, 32)}
        ${k.box('g', -460, 25, 450, 150, k.in(-235, 70, 'one after the other', 's30') + k.in(-235, 112, '2 min + 9 min', 's34 m') + k.in(-235, 155, '= 11', 's34 m ct'), k.C.lterra)}${k.box('h', 10, 25, 450, 150, k.in(235, 70, 'collect 2 s, then together', 's30') + k.in(235, 112, '3 min + 4 min', 's34 m') + k.in(235, 155, '= 7', 's34 m cg'), k.C.lgreen)}
        ${k.t('q', 0, 225, 'no answer? he is free again by himself', 's31')}${k.t('e', 0, 300, 'cross him out first, then ask him', 's38 cg')}`,
      anim: a => { a.pop('a b', 0.4, 0.1); a.pop('d', 0.8); a.arr('x0', 1.5, 0.4); a.pop('y', 2); a.pop('c', 2.4); a.arr('x1', 3.4, 0.4); a.shake('d', 3.8); a.pop('n', 4); a.fin('ct', 4.3); a.pop('t', 5); a.fin('q', 5.8); a.pop('g', 6.8); a.pop('h', 7.8); a.fin('e', 9.2); }
    },
    {
      name: "How long", h2: "How long until he is here?",
      simple: "Two rickshaws are both one kilometre away. But between you and the first one is a river, and the bridge is far. The line on the map does not know that. The road does.",
      tech: "The straight line is only good for the first choice. The **ETA** needs the **road graph**: crossings are nodes, roads are edges, and the weight is the **time** with the traffic of now. Plain **Dijkstra** over a country is too slow. So prepare shortcuts before (**contraction hierarchies**) or cut the map into regions, and one answer takes some **milliseconds**. The traffic comes from your own cars: their positions, matched to the road (**map matching**). A small **ML model** corrects the result: rain, evening, time to find the entrance. Cache ETAs between cells for a minute. A small lie in the ETA costs more trust than two honest minutes more.",
      say: "I pre-filter by straight-line distance, then compute ETAs on the road graph with live traffic weights and precomputed shortcuts, and let a model correct the residual error.",
      draw: k => `
        ${k.path('rv', 'M-120,-330 C-80,-240 -170,-160 -100,-60 C-70,-10 -110,20 -90,40', k.C.blue, 26)}${k.sym('u', 'user', -330, -170, 56, 68, 'you', 's27')}${k.node('d0', 60, -170, '1', 36, k.C.focus, 32)}${k.node('d1', -330, -300, '2', 36, k.C.focus, 32)}
        ${k.line('s', -290, -170, 18, -170, k.C.terra, 5, true)}${k.t('st', -30, -190, '1 km', 's25 ct')}${k.path('w', 'M60,-128 L60,10 L-250,10 L-300,-90', k.C.terra, 7)}${k.t('wt', 150, 0, '14 min', 's30 ct')}${k.path('w1', 'M-366,-300 L-430,-300 L-430,-170 L-370,-170', k.C.green, 7)}${k.t('w1t', -235, -290, '4 min', 's30 cg')}
        ${k.box('g', 190, -315, 270, 130, k.in(325, -268, 'roads = a graph', 's29') + k.in(325, -222, 'weight = time now', 's25 cd'), k.C.lblue)}${k.box('h', 190, -170, 270, 130, k.in(325, -123, 'shortcuts', 's31') + k.in(325, -77, 'prepared before', 's25 cd'), k.C.lgreen)}
        ${[['straight line', 'only the first choice', 'lamber'], ['your own cars', 'tell you the traffic', 'lblue'], ['a small model', 'rain, evening, entrance', 'lpurple']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 65, 296, 110, k.in(-312 + i * 310, 113, n, 's31') + k.in(-312 + i * 310, 155, d, 's25 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 260, 'count minutes on the road, not metres on the map', 's36 cg')}`,
      anim: a => { a.draw('rv', 0.4, 0.8); a.pop('u', 1); a.pop('d0 d1', 1.4, 0.15); a.show('s', 2.2); a.fin('st', 2.4); a.draw('w', 3.4, 0.8); a.fin('wt', 4.1); a.draw('w1', 4.8, 0.6); a.fin('w1t', 5.3); a.pop('g', 6.2); a.pop('h', 6.8); a.pop('k0', 7.6); a.pop('k1', 8.1); a.pop('k2', 8.6); a.fin('e', 9.6); }
    },
    {
      name: "A trip", h2: "The states of a trip",
      simple: "Called, found, on the way, inside, arrived, paid. A trip can only go forward. And if the phone of the driver has no battery, the trip is still there on the server.",
      tech: "The trip is a **state machine** in a normal database: `REQUESTED`, `MATCHED`, `ARRIVING`, `ON_TRIP`, `DONE`, `PAID`, with `CANCELLED` allowed only before the start. Every change is an **event** (Kafka): the price, the messages, fraud checks and the statistics listen to it. The **server** owns the truth, both phones only show it. If the connection breaks, the phone asks for the state after reconnecting. The meter uses the **positions in the history**, not the phone's own sum. **Payment** comes after the trip and must not block it. Share-your-trip and an emergency button are good **follow-ups** to name.",
      say: "The trip is a server-side state machine in a relational database and each transition publishes an event for pricing, notifications and analytics. Clients resync their state after a disconnect.",
      draw: k => `
        ${['REQUESTED', 'MATCHED', 'ARRIVING', 'ON_TRIP', 'DONE', 'PAID'].map((n, i) => { const r = (i / 3) | 0, x = -460 + (r ? 2 - (i % 3) : i % 3) * 310, y = -305 + r * 130; return k.box('z' + i, x, y, 280, 80, k.in(x + 140, y + 51, n, 's31 m'), k.C[['lamber', 'lblue', 'lblue', 'lgreen', 'lgreen', 'lpurple'][i]], 40); }).join('')}
        ${k.arrow('y1', -174, -265, -156, -265, k.C.ink, 5, 12)}${k.arrow('y2', 136, -265, 154, -265, k.C.ink, 5, 12)}${k.arrow('y3', 300, -220, 300, -182, k.C.ink, 5, 14)}${k.arrow('y4', 154, -135, 136, -135, k.C.ink, 5, 12)}${k.arrow('y5', -156, -135, -174, -135, k.C.ink, 5, 12)}
        ${k.box('ev', -460, -60, 920, 60, k.in(0, -20, 'every step is an event', 's29'), k.C.focus, 10)}${['price', 'messages', 'fraud', 'statistics'].map((s, i) => k.pill('v' + i, -345 + i * 230, 45, s, k.C.lblue, 29)).join('')}
        ${[['phone goes dark', 'the server still knows', 'lgreen'], ['connection is back', 'ask for the state', 'lgreen'], ['payment', 'after the trip, never blocks', 'lamber']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 95, 296, 110, k.in(-312 + i * 310, 142, n, 's30') + k.in(-312 + i * 310, 184, d, i === 2 ? 's23 cd' : 's26 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 290, 'the server owns the trip, the phones only show it', 's36 cg')}`,
      anim: a => { a.pop('z0', 0.4); for (let i = 1; i < 6; i++) { a.arr('y' + i, 0.4 + i * 0.8, 0.2); a.pop('z' + i, 0.6 + i * 0.8); } a.pop('ev', 5.4); a.pop('v0 v1 v2 v3', 5.8, 0.15); a.pop('k0', 7.2); a.pop('k1', 7.7); a.pop('k2', 8.2); a.fin('e', 9.4); }
    },
    {
      name: "Surge, regions", h2: "Rain, New Year, and many cities",
      simple: "It rains, everybody wants a rickshaw, and nobody wants to drive. If the price goes up a little, more drivers come, and some people wait ten minutes. Then it goes down again.",
      tech: "**Surge**: for each cell compare open requests with free drivers in the last minutes, and turn it into a factor with an upper limit. Smooth it, so that it does not jump, and **fix the price** for the customer when he books. **Sharding** by city or region: a trip in Surat never needs data from Delhi, so an error stays in one city. A driver at the border is known to both. **New Year**: more machines before midnight, and switch off extras (nice car animations, old trips) before the core: **graceful degradation**. What to watch: how many requests find a driver, the median time to match, and the age of the positions.",
      say: "I shard by city because trips are local, which also limits the blast radius. Surge is demand over supply per cell, smoothed and capped, and the quoted price is locked. Under peak load I degrade non-essential features first.",
      draw: k => `
        ${[['12 wait', '10 drivers', '1.0', 'lgreen'], ['30 wait', '10 drivers', '1.4', 'lamber'], ['60 wait', '10 drivers', '2.0', 'lterra']].map(([w, d, f, c], i) => k.box('s' + i, -460 + i * 160, -310, 148, 180, k.in(-386 + i * 160, -270, w, 's25') + k.in(-386 + i * 160, -236, d, 's23 cd') + k.in(-386 + i * 160, -165, 'x ' + f, 's36 m'), k.C[c])).join('')}${k.t('st', -225, -90, 'smooth it, limit it, fix it at booking', 's25 cd')}
        ${[['Surat', 'lblue'], ['Pune', 'lgreen'], ['Delhi', 'lpurple']].map(([n, c], i) => k.box('r' + i, 60 + i * 136, -310, 126, 180, k.in(123 + i * 136, -262, n, 's28'), k.C[c]) + k.sym('d' + i, 'db', 123 + i * 136, -190, 60, 66, '')).join('')}${k.no('x', 259, -310, 24)}${k.t('rt', 259, -90, 'an error stays in one city', 's25 cg')}
        ${k.t('n', -455, -20, 'New Year: switch off from the left', 's28 st')}${[['animations', 'card'], ['old trips', 'card'], ['ratings', 'lamber'], ['matching', 'lgreen']].map(([s, c], i) => k.box('o' + i, -460 + i * 232, 5, 220, 84, k.in(-350 + i * 232, 57, s, 's31'), k.C[c])).join('')}
        ${k.box('w', -460, 120, 920, 90, k.in(0, 176, 'watch: found a driver? how quickly? how old is his position?', 's31'), k.C.lblue)}
        ${k.t('e', 0, 285, 'keep the core alive, everything else can wait', 's38 cg')}`,
      anim: a => { a.pop('s0', 0.4); a.pop('s1', 1); a.pop('s2', 1.6); a.fin('st', 2.4); a.pop('r0 r1 r2', 3.4, 0.12); a.pop('d0 d1 d2', 3.7, 0.12); a.pop('x', 4.6); a.dim('r1 d1', 4.7, 0.3); a.fin('rt', 5); a.fin('n', 6); a.pop('o0 o1 o2 o3', 6.2, 0.12); a.dim('o0', 7, 0.2); a.dim('o1', 7.4, 0.2); a.dim('o2', 7.8, 0.35); a.pop('w', 8.6); a.fin('e', 9.7); }
    }
  ],
  qa: [
    ["1 million drivers, one position every 4 seconds. How many writes per second?", "250,000. So the last position lives in memory."],
    ["Why must you also read the neighbour cells?", "Two places near each other can lie in different cells at a border."],
    ["How do you stop two customers from getting one driver?", "Reserve him with one atomic step and a short end time, then ask him."],
    ["Why is the straight line not enough for the ETA?", "Rivers, one-way roads and traffic. You need the road graph with times."],
    ["How do you shard a ride app?", "By city or region, because a trip is local."]
  ]
});
