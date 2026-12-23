BE.chapter({
  n: 6, title: "Live documents, alerts and rankings", lines: ["Live documents,", "alerts, rankings"],
  topics: [["two people type", "OT and CRDT", "who is here?"], ["save and undo", "notifications", "leaderboard"]],
  example: "Running example: Billu's team writes the menu together, and a cooking contest runs",
  blurb: "Editing one text together, OT against CRDT, showing who is online, saving a document, sending notifications, and a live leaderboard.", lesson: "module-13c",
  covers: "collaborative editor system design, concurrent edits, operational transformation, CRDT, presence and cursors, WebSocket servers with publish and subscribe, operation log and snapshots, version history, offline editing, notification system with preferences, priority, deduplication and rate limits, leaderboard with a sorted set",
  intro: "Three designs that look different and have one thing in common: something changes, and many people must see it at once. They come up in rounds for products like editors, chats and games.",
  points: ["Why \"insert at place 5\" is wrong a moment later", "Two schools: transform it, or never collide", "Green dots for a million people", "Every key press saved, and still small", "Rank 1 of 10 million in one step"],
  scenes: [
    {
      name: "Two people type", h2: "Two people type in one line",
      simple: "Two people cut the same rope at \"one metre from the left\". Asha cuts a piece off at the front. Now \"one metre from the left\" is a different place for Ravi.",
      tech: "The text is `tea`. Asha puts `X` at place 0, and at the same time Ravi puts `Y` at place 3. If both sides simply apply the other one's order, Asha has `XteYa`, and Ravi has `XteaY`. The copies are **different for ever**. Sending the **whole text** is worse: the last one wins, and the work of the other is lost. A **lock** (\"Asha is editing\") is simple and exact, fine for a form, but not for a live document. So a real editor sends **operations** (insert, delete, format) and needs a rule that makes all copies **equal in the end**, whatever the order of arrival: **convergence**.",
      say: "Positions go stale when edits are concurrent, so naively applying remote operations makes replicas diverge. I send operations, not the whole document, and need a merge rule that guarantees convergence.",
      draw: k => `
        ${k.t('s', 0, -285, 'both start with: tea', 's34 m')}
        ${k.box('a', -460, -255, 450, 190, '', k.C.lblue)}${k.t('a0', -235, -212, 'Asha: X at place 0', 's30 ns')}${k.seq('a1', -235, -125, ['tea', 'Xtea', 'XteYa'], 's56 m ns')}
        ${k.box('b', 10, -255, 450, 190, '', k.C.lamber)}${k.t('b0', 235, -212, 'Ravi: Y at place 3', 's30 ns')}${k.seq('b1', 235, -125, ['tea', 'teaY', 'XteaY'], 's56 m ns')}
        ${k.no('x', 0, -150, 34)}${k.t('d', 0, -20, 'now they are different, for ever', 's34 ct')}
        ${[['send all the text', 'the last one wins', 'lterra'], ['lock it', 'fine for a form', 'lamber'], ['send the steps', 'and a rule to merge', 'lgreen']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 20, 296, 115, k.in(-312 + i * 310, 69, n, 's31') + k.in(-312 + i * 310, 112, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 195, 'the goal: all copies equal in the end', 's34')}${k.t('e', 0, 275, 'place 3 is not place 3 any more', 's40 cg')}`,
      anim: a => { a.fin('s', 0.4); a.pop('a b', 0.8, 0.1); a.seq('a1', 0, 1.1); a.seq('b1', 0, 1.1); a.fin('a0', 1.8); a.seq('a1', 1, 2.2); a.fin('b0', 2.6); a.seq('b1', 1, 3); a.seq('a1', 2, 4.4); a.seq('b1', 2, 4.4); a.pop('x', 5); a.fin('d', 5.2); a.pop('k0', 6.4); a.pop('k1', 7); a.pop('k2', 7.6); a.fin('q', 8.4); a.fin('e', 9.3); }
    },
    {
      name: "OT or CRDT", h2: "OT or CRDT: two ways to agree",
      simple: "OT: a teacher stands in the middle, puts all notes in order and corrects the numbers. CRDT: every letter gets a name tag that never changes, so nobody needs a teacher.",
      tech: "**OT** (operational transformation): a server gives every operation an order, and later ones are **changed** to fit: \"place 3\" becomes \"place 4\". Google Docs works like this. Small data, but the rules are hard to write and a **central server** is needed. **CRDT**: each letter has a unique id and knows its neighbour: \"Y comes after the letter a7\". Operations can arrive in **any order**, also from offline, and all copies become equal. Libraries: **Yjs**, **Automerge**. The price: more metadata and marks for deleted letters (**tombstones**). For a new product take Yjs, and do not write it yourself.",
      say: "OT transforms operations through a central server; CRDTs give each character a stable id so operations commute, which suits offline and peer-to-peer. For a new editor I would use a library such as Yjs.",
      draw: k => `
        ${k.box('o', -460, -315, 450, 260, '', k.C.lamber)}${k.t('ot', -235, -268, 'OT', 's42 ns')}${k.node('os', -235, -190, 'server', 44, k.C.focus, 24)}${k.t('o1', -235, -112, 'Y at 3  becomes  Y at 4', 's30 ns')}${k.t('o2', -235, -72, 'needs a middle', 's26 ns ct')}
        ${k.box('c', 10, -315, 450, 260, '', k.C.lgreen)}${k.t('ct', 235, -268, 'CRDT', 's42 ns')}${[['t', 'a5'], ['e', 'a6'], ['a', 'a7'], ['Y', 'r1']].map(([l, n], i) => k.box('l' + i, 60 + i * 92, -240, 82, 100, k.in(101 + i * 92, -188, l, 's40 m') + k.in(101 + i * 92, -153, n, 's21 cd m'), i === 3 ? k.C.focus : k.C.card, 10)).join('')}${k.t('c1', 235, -78, 'Y comes after a7, always', 's30 ns')}
        ${[['needs a server', 'yes', 'no'], ['offline', 'hard', 'easy'], ['size', 'small', 'bigger'], ['example', 'Google Docs', 'Yjs']].map(([q, a1, b1], i) => k.t('q' + i, 0, 0 + i * 48, q, 's29 cd') + k.t('p' + i, -270, 0 + i * 48, a1, 's30') + k.t('r' + i, 270, 0 + i * 48, b1, 's30')).join('')}
        ${k.box('y', -330, 175, 660, 74, k.in(0, 224, 'take a library, do not write it yourself', 's32'), k.C.lblue, 37)}${k.t('e', 0, 312, 'change the number, or give each letter a name', 's36 cg')}`,
      anim: a => { a.pop('o', 0.4); a.fin('ot', 0.6); a.pop('os', 0.9); a.fin('o1', 1.6); a.fin('o2', 2.4); a.pop('c', 3.4); a.fin('ct', 3.6); a.pop('l0 l1 l2', 3.9, 0.12); a.pop('l3', 4.8); a.fin('c1', 5.2); for (let i = 0; i < 4; i++) a.fin(`q${i} p${i} r${i}`, 6.2 + i * 0.5); a.pop('y', 8.6); a.fin('e', 9.5); }
    },
    {
      name: "Who is here", h2: "Who is here, and where is the cursor?",
      simple: "At a party you do not write into a book who stands where. You just look around. If somebody has not moved for a while, he has probably gone home.",
      tech: "**Presence** is not important data: never write it to the main database. The phone sends a **heartbeat** every 20 seconds, and Redis keeps `online:42` with 45 seconds of life. **Cursors**: at most 10 to 20 updates per second per person, thrown away if the line is slow. The problem of many servers: Asha is connected to server 1, Ravi to server 3. So each server **subscribes** to a channel for its documents (Redis pub/sub or NATS). Better: send all people of one document to the **same** server (routing by document id). With a million friends do not push every green dot: ask only for the people that are **visible** on the screen.",
      say: "Presence is ephemeral: heartbeats with a TTL in Redis, cursors throttled and lossy. WebSocket servers exchange events over pub/sub, or I route by document id so all editors land on the same node.",
      draw: k => `
        ${[['Asha', -400, 'lblue'], ['Ravi', 0, 'lgreen'], ['Sana', 400, 'lamber']].map(([n, x, c], i) => k.sym('u' + i, 'laptop', x, -270, 110, 70, n, 's27') + k.box('s' + i, x === 0 ? -90 : x < 0 ? -460 : 280, -140, 180, 76, k.in(x === 0 ? 0 : x < 0 ? -370 : 370, -92, 'server ' + (i + 1), 's28'), k.C[c]) + k.line('l' + i, x === 0 ? 0 : x < 0 ? -385 : 385, -196, x === 0 ? 0 : x < 0 ? -375 : 375, -142, k.C.ink, 5)).join('')}
        ${k.box('b', -460, -15, 920, 66, k.in(0, 28, 'channel: menu.doc', 's32 m'), k.C.lpurple, 33)}${[-370, 0, 370].map((x, i) => k.line('m' + i, x, -62, x, -15, k.C.ink, 5)).join('')}${k.dot('d', -370, -100, k.C.terra, 16)}${k.dot('d2', 0, 0, k.C.terra, 16)}
        ${[['heartbeat', '20 s, then 45 s to live', 'lgreen'], ['cursor', 'often, may get lost', 'lblue'], ['green dots', 'only who you see', 'lamber']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 80, 296, 110, k.in(-312 + i * 310, 128, n, 's32') + k.in(-312 + i * 310, 170, t, 's24 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 240, 'or: one document, one server', 's32')}${k.t('e', 0, 312, 'who is online does not belong into the database', 's36 cg')}`,
      anim: a => { a.pop('u0 u1 u2', 0.4, 0.12); a.draw('l0 l1 l2', 0.9, 0.2); a.pop('s0 s1 s2', 1.2, 0.12); a.draw('m0 m1 m2', 1.9, 0.2); a.pop('b', 2.1); a.fly('d', [[-400, -270], [-370, -100], [-370, 18], [370, 18], [370, -100], [400, -270]], 3, 0.45); a.fly('d2', [[-370, 18], [0, 18], [0, -100], [0, -270]], 3.9, 0.45); a.pop('k0', 6); a.pop('k1', 6.6); a.pop('k2', 7.2); a.fin('q', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "Save and undo", h2: "Save every step, and still stay small",
      simple: "A chess player does not draw the board after every move. He writes \"e4, e5, Nf3\". And every twenty moves he takes a photo, so that nobody must replay the whole game.",
      tech: "Save the **operations** in a log, in order, in small batches (every second). Loading a document from a million operations would be slow, so make a **snapshot** every few hundred steps: load the last snapshot plus the steps after it. Old steps go to cheap storage. This gives you the **version history** for free: \"the menu last Tuesday\". **Undo** means your **own** last step, not that of the other person: an inverse operation. **Offline**: steps wait in IndexedDB and are sent later. Rights (read, comment, write) are checked on the server for **every** step, not only when opening. Pictures go into object storage, only the link is in the text.",
      say: "I persist an append-only operation log with periodic snapshots, so loading is the last snapshot plus a short tail, and history comes for free. Undo inverts the user's own operation, and permissions are checked per operation.",
      draw: k => `
        ${Array.from({ length: 12 }, (_, i) => k.box('o' + i, -455 + i * 77, -290, 70, 62, k.in(-420 + i * 77, -249, i + 1, 's24 m'), k.C.lblue, 8)).join('')}${[3, 7].map((n, i) => k.sym('p' + i, 'doc', -420 + n * 77, -165, 56, 68, 'photo', 's24')).join('')}
        ${k.ring('r', -455 + 8 * 77 - 6, -300, 315, 84, k.C.green, 7)}${k.t('rt', 285, -165, 'photo 2 + 4 steps', 's30 cg')}${k.t('rt2', 285, -125, 'not 12 steps', 's27 cd')}
        ${[['history', '"last Tuesday"', 'lgreen'], ['undo', 'only my own step', 'lamber'], ['offline', 'the steps wait', 'lblue']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, -60, 296, 110, k.in(-312 + i * 310, -12, n, 's34') + k.in(-312 + i * 310, 30, t, 's28 cd'), k.C[c])).join('')}
        ${k.box('w', -460, 80, 920, 86, k.in(0, 135, 'may she write? check it at every step, not only when she opens it', 's30'), k.C.lterra)}
        ${k.t('q', 0, 215, 'pictures: only the link is in the text', 's30 cd')}${k.t('e', 0, 295, 'write the moves, and take a photo now and then', 's36 cg')}`,
      anim: a => { for (let i = 0; i < 12; i++) { a.pop('o' + i, 0.4 + i * 0.25); if (i === 3) a.pop('p0', 1.4); if (i === 7) a.pop('p1', 2.5); } a.dim('o0 o1 o2 o3 o4 o5 o6 o7 p0', 4.2, 0.3); a.draw('r', 4.3, 0.5); a.fin('rt', 4.8); a.fin('rt2', 5.3); a.pop('k0', 6.2); a.pop('k1', 6.8); a.pop('k2', 7.4); a.pop('w', 8.3); a.fin('q', 9); a.fin('e', 9.8); }
    },
    {
      name: "Notifications", h2: "Design a notification system",
      simple: "A good secretary does not ring you for every letter. She collects them, knows that you sleep at eleven, never tells you the same thing twice, and only when the house burns she wakes you up.",
      tech: "One service, many senders. The path: **event**, then **who** gets it (one post to a million followers is a fan-out in batches), **preferences** (channel, language, quiet hours), a **template**, a **queue per channel**, and at the end the providers: APNs, FCM, mail, SMS. **Priority**: a login code must not wait behind a million adverts, so use separate queues. **Deduplicate** by `event_id + user + channel`. **Limit**: at most some per day, and join them: \"Asha and 12 others liked\". Retry with backoff, and remove dead device tokens. Measure: sent, delivered, opened. A login code has a short life: after 5 minutes do not send it any more.",
      say: "Events flow through targeting, preferences and templating into per-channel queues, with separate priorities so OTPs never wait behind marketing. I deduplicate by event, user and channel, cap frequency, and retry with backoff.",
      draw: k => `
        ${[['event', 'lblue'], ['who?', 'lamber'], ['may I?', 'lamber'], ['text', 'lgreen']].map(([n, c], i) => k.box('s' + i, -460 + i * 135, -270, 118, 90, k.in(-401 + i * 135, -215, n, 's29'), k.C[c], 12) + (i ? k.arrow('a' + i, -340 + (i - 1) * 135, -225, -328 + (i - 1) * 135, -225, k.C.ink, 4, 10) : '')).join('')}
        ${[['login code', 'now', 'lterra'], ['order news', 'soon', 'lblue'], ['adverts', 'later', 'card']].map(([n, d, c], i) => k.box('q' + i, 120, -315 + i * 76, 340, 64, k.in(205, -273 + i * 76, n, 's27') + k.in(370, -273 + i * 76, d, 's23 cd'), k.C[c], 32) + k.arrow('b' + i, 70, -225, 112, -283 + i * 76, k.C.ink, 4, 14)).join('')}
        ${k.t('sl', -190, -120, 'she sleeps at 11: wait until the morning', 's28 cd')}
        ${[['never twice', 'event + user + channel', 'lgreen'], ['join them', '"Asha and 12 others"', 'lblue'], ['a code after 5 min', 'throw it away', 'lterra']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, -65, 296, 110, k.in(-312 + i * 310, -17, n, 's30') + k.in(-312 + i * 310, 26, t, 's25 cd'), k.C[c])).join('')}
        ${['push', 'mail', 'SMS', 'in the app'].map((s, i) => k.pill('c' + i, -345 + i * 230, 95, s, k.C.lpurple, 30)).join('')}
        ${k.box('f', -460, 140, 920, 80, k.in(0, 191, 'one post, a million followers: send it in batches from a queue', 's31'), k.C.focus)}
        ${k.t('e', 0, 295, 'a login code never waits behind an advert', 's38 cg')}`,
      anim: a => { a.pop('s0', 0.4); for (let i = 1; i < 4; i++) { a.arr('a' + i, 0.4 + i * 0.7, 0.2); a.pop('s' + i, 0.6 + i * 0.7); } a.fin('sl', 2.4); a.arr('b0 b1 b2', 3.3, 0.2); a.pop('q0 q1 q2', 3.6, 0.2); a.pop('k0', 5); a.pop('k1', 5.6); a.pop('k2', 6.2); a.pop('c0 c1 c2 c3', 7, 0.12); a.pop('f', 8); a.fin('e', 9.3); }
    },
    {
      name: "Leaderboard", h2: "Design a leaderboard",
      simple: "A long line of players, ordered by points. If you win ten points, you walk forward to your new place. To know your number you do not count from the front. Every hundredth person holds a sign.",
      tech: "In SQL `ORDER BY points` plus counting for each request is too slow with 10 million players. **Redis sorted set**: `ZINCRBY game 10 asha`, `ZREVRANGE game 0 9 WITHSCORES` for the top 10, `ZREVRANK game asha` for your rank. All **O(log n)**: inside is a **skip list** plus a hash map. 10 million players need roughly 1 GB. For a day or week: one set for each period, with an end time. Equal points: put the time into the score, so the earlier one is in front. Too big for one machine: split by **score ranges**, or show only an **estimated** rank (\"top 5 %\"). The truth is still in the database, and Redis can be built again.",
      say: "A Redis sorted set gives O(log n) updates, top N and rank. I keep one set per period with a TTL, break ties with time, and keep the source of truth in the database so the set can be rebuilt.",
      draw: k => `
        ${[['Sana', 980], ['Om', 940], ['Asha', 890], ['Ravi', 885], ['Lia', 610]].map(([n, s], i) => k.box('p' + i, -460, -315 + i * 74, 400, 64, k.in(-345, -272 + i * 74, n, 's31') + (i === 3 ? '' : k.in(-160, -271 + i * 74, s, 's32 m')), i === 3 ? k.C.focus : k.C.lblue, 10) + k.t('n' + i, -28, -271 + i * 74, i + 1, 's32 m cd')).join('')}${k.seq('rv', -160, -49, ['885', '895'], 's32 m ns')}
        ${k.code('c', 40, -315, ['ZINCRBY game 10 ravi', 'ZREVRANGE game 0 9', 'ZREVRANK game ravi'], 420, 30)}
        ${k.box('l', 40, -120, 420, 120, k.in(250, -72, 'every step: log n', 's34') + k.in(250, -30, '10 million: about 24 steps', 's26 cd'), k.C.lgreen)}
        ${[['this week', 'a set of its own', 'lblue'], ['same points', 'the earlier one first', 'lamber'], ['rank 4,812,330', 'say "top 50 %"', 'lpurple']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 80, 296, 110, k.in(-312 + i * 310, 128, n, 's31') + k.in(-312 + i * 310, 170, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 240, 'the database is the truth, Redis can be built again', 's30 cd')}${k.t('e', 0, 312, 'keep the order all the time, do not sort when asked', 's36 cg')}`,
      anim: a => { a.pop('p0 p1 p2 p3 p4', 0.4, 0.12); a.seq('rv', 0, 1); a.fin('n0 n1 n2 n3 n4', 1.2); a.pop('c', 2); a.hl('c', 0, 2.8, 30); a.seq('rv', 1, 3.2); a.mv('p3', 3.8, 0, -74, 0.6); a.mv('rv_1', 3.8, 0, -74, 0.6); a.mv('p2', 3.8, 0, 74, 0.6); a.hl('c', 1, 5, 30); a.hl('c', 2, 5.8, 30); a.flash('p3', 5.8, 'green', 3); a.pop('l', 6.4); a.pop('k0', 7.4); a.pop('k1', 7.9); a.pop('k2', 8.4); a.fin('q', 9.2); a.fin('e', 10); }
    }
  ],
  qa: [
    ["Why do two copies of a text become different?", "The positions are old when the other person's step arrives."],
    ["OT or CRDT: which one needs a central server?", "OT. A CRDT gives every letter a fixed id, so the order of arrival does not matter."],
    ["Where do you store who is online?", "In memory with an end time, never in the main database."],
    ["How do you load a document with a million steps?", "Take the last snapshot and only the steps after it."],
    ["Which structure fits a leaderboard?", "A sorted set: update, top 10 and rank in O(log n)."]
  ]
});
