BE.chapter({
  n: 5, title: "Fast queries and safe writes", lines: ["Fast queries,", "safe writes"],
  topics: [["EXPLAIN", "composite index", "index not used"], ["N+1, pages", "locks", "replicas, sharding"]],
  example: "Running example: a shop with 10 million orders",
  blurb: "Reading EXPLAIN, composite and covering indexes, when an index is ignored, N+1 and pagination, locks, and growing to many machines.", lesson: "transactions",
  covers: "EXPLAIN ANALYZE, sequential and index scan, composite index and the leftmost rule, covering index, selectivity, functions on columns, LIKE with a leading wildcard, N+1 queries, offset and keyset pagination, SELECT FOR UPDATE, optimistic locking, deadlock, read replicas, partitioning, sharding and connection pools",
  intro: "The page of the shop needs six seconds. Nobody changed the code. The table just grew to ten million rows. Here is how you find the reason and fix it.",
  points: ["Ask the database for its plan", "The order of columns in an index", "Five ways to make an index useless", "Page 5000 without waiting", "Two people buy the last piece"],
  scenes: [
    {
      name: "EXPLAIN", h2: "Do not guess: EXPLAIN",
      simple: "Before a trip you look at the map: which road, how long? EXPLAIN shows the road the database wants to take. EXPLAIN ANALYZE drives it and shows the real time.",
      tech: "`EXPLAIN ANALYZE SELECT ...` prints the plan with real times and row counts. A **sequential scan** reads the whole table. An **index scan** goes through the B+ tree and then to the row. Look for: a seq scan on a big table that returns few rows, and a big difference between **estimated** and **real** rows. That means old statistics: run `ANALYZE`. A seq scan is not always bad: when you need half of the table, it is **faster** than jumping around with an index.",
      say: "I start with EXPLAIN ANALYZE. I look for sequential scans on large tables that return few rows, and for estimates that are far from the real row count, which points to stale statistics.",
      draw: k => `
        ${k.t('q', 0, -300, 'orders of user 42, from 10 million rows', 's34')}
        ${k.box('a', -460, -265, 450, 250, k.in(-235, -218, 'Seq Scan', 's36 m'), k.C.lterra)}${Array.from({ length: 24 }, (_, i) => k.box('p' + i, -432 + (i % 8) * 50, -195 + ((i / 8) | 0) * 42, 42, 34, '', k.C.card, 5)).join('')}${k.t('ta', -235, -32, 'reads everything: 2,400 ms', 's28 ns')}
        ${k.box('b', 10, -265, 450, 250, k.in(235, -218, 'Index Scan', 's36 m'), k.C.lgreen)}${k.node('n0', 235, -165, '', 20, k.C.focus)}${[150, 235, 320].map((x, i) => k.node('n' + (i + 1), x, -90, '', 20, k.C.card) + k.line('l' + i, 235, -145, x, -110, k.C.ink, 4)).join('')}${k.t('tb', 235, -32, 'three steps, then the row: 0.4 ms', 's28 ns')}
        ${k.code('c', -460, 25, ['EXPLAIN ANALYZE', 'SELECT * FROM orders WHERE user_id = 42', '-> Seq Scan  rows=12  removed by filter: 9999988'], 920, 28)}
        ${k.t('e', 0, 245, 'many rows removed, few kept: an index is missing', 's36 ct')}${k.t('e2', 0, 305, 'you need half of the table? then a scan is right', 's30 cd')}`,
      anim: a => { a.fin('q', 0.3); a.pop('a', 0.8); a.pop(Array.from({ length: 24 }, (_, i) => 'p' + i).join(' '), 1.2, 0.02); a.fill(Array.from({ length: 24 }, (_, i) => 'p' + i).join(' '), 2.2, 'lamber'); a.fin('ta', 2.8); a.pop('b', 3.8); a.pop('n0', 4.2); a.draw('l0 l1 l2', 4.5, 0.3); a.pop('n1 n2 n3', 4.7, 0.05); a.fill('n0', 5.2, 'green'); a.fill('n2', 5.6, 'green'); a.fin('tb', 5.9); a.pop('c', 7); a.hl('c', 2, 7.8, 28); a.fin('e', 8.6); a.fin('e2', 9.6); }
    },
    {
      name: "Composite index", h2: "An index on two columns",
      simple: "A phone book is sorted by family name, then by first name. \"Shah, Meena\" is quick. All Shahs: quick. All Meenas: you must read the whole book.",
      tech: "An index on `(user_id, created_at)` is sorted by the first column, then by the second. It helps for `user_id`, and for `user_id` with `created_at`, but not for `created_at` alone: the **leftmost rule**. Order the columns like this: the ones with `=` first, then the **range** or the sort. After a range, the next columns only filter. A **covering index** already holds every column the query needs, so the table is not touched: an **index-only scan**. In PostgreSQL you can add extra columns with `INCLUDE`.",
      say: "In a composite index I put equality columns first, then the range or sort column. Because of the leftmost prefix rule, an index on A and B helps for A, but not for B alone.",
      draw: k => `
        ${k.box('t', -460, -305, 420, 320, k.in(-250, -258, 'user, date', 's32 m') + [['41', '02 Dec'], ['41', '19 Dec'], ['42', '01 Dec'], ['42', '11 Dec'], ['42', '20 Dec'], ['43', '05 Dec']].map(([u, d], i) => k.in(-350, -212 + i * 40, u, 's28 m') + k.in(-180, -212 + i * 40, d, 's28 m')).join(''), k.C.card)}
        ${k.ring('r', -440, -162, 380, 122, k.C.green, 7)}
        ${[['user = 42', 1], ['user = 42, date > 10 Dec', 1], ['date > 10 Dec', 0]].map(([s, o], i) => k.box('q' + i, 0, -300 + i * 100, 390, 80, k.in(195, -250 + i * 100, s, 's24 m'), o ? k.C.lgreen : k.C.lterra, 12) + (o ? k.ok('o' + i, 430, -260 + i * 100, 28) : k.no('o' + i, 430, -260 + i * 100, 28))).join('')}
        ${[['=', 'lgreen'], ['range or sort', 'lamber'], ['INCLUDE the rest', 'lblue']].map(([s, c], i) => k.box('s' + i, -460 + i * 310, 70, 296, 85, k.in(-312 + i * 310, 122, (i + 1) + '. ' + s, 's30'), k.C[c], 14)).join('')}
        ${k.t('e', 0, 230, 'like a phone book: family name first', 's36 cg')}${k.t('e2', 0, 295, 'everything is in the index? the table is not even opened', 's30')}`,
      anim: a => { a.pop('t', 0.4); a.pop('q0', 1.6); a.draw('r', 2, 0.6); a.pop('o0', 2.6); a.pop('q1', 3.4); a.pop('o1', 4); a.pop('q2', 4.9); a.out('r', 5.1); a.pop('o2', 5.6); a.pop('s0', 6.7); a.pop('s1', 7.2); a.pop('s2', 7.7); a.fin('e', 8.6); a.fin('e2', 9.5); }
    },
    {
      name: "Index not used", h2: "The index is there, and nobody uses it",
      simple: "The phone book is sorted by the start of the name. If you ask \"whose name ends with ah?\", the order does not help you at all.",
      tech: "Common reasons. A **function** on the column: `WHERE LOWER(email) = ...` needs an index on `LOWER(email)`. A **wildcard at the start**: `LIKE '%phone'`. Use full text or trigram search. A **wrong type**: text compared with a number. **Low selectivity**: a column with only true and false often matches half of the table. A **partial index** (`WHERE status = 'open'`) can help there. **OR** over different columns. And remember the price: each index makes every `INSERT` and `UPDATE` slower and needs space. So delete the ones that nobody uses.",
      say: "An index is skipped when I wrap the column in a function, search with a leading wildcard, compare different types, or match a large part of the table. Every extra index also slows down writes.",
      draw: k => `
        ${[["LOWER(email) = 'a@b.in'", 'index on LOWER(email)'], ["name LIKE '%shah'", 'trigram or full text'], ["phone = 98250 (text!)", "phone = '98250'"], ['is_active = true', 'partial index']].map(([b, g], i) => k.box('b' + i, -460, -310 + i * 100, 450, 82, k.in(-235, -259 + i * 100, b, 's27 m'), k.C.lterra, 12) + k.arrow('a' + i, -2, -269 + i * 100, 52, -269 + i * 100) + k.box('g' + i, 60, -310 + i * 100, 400, 82, k.in(260, -259 + i * 100, g, 's28'), k.C.lgreen, 12)).join('')}
        ${k.t('h', 0, 145, 'the price of each index', 's32 cd')}
        ${[1, 2, 3, 4, 5].map((n, i) => k.box('w' + i, -300 + i * 125, 270 - n * 20, 95, n * 20, '', [k.C.lgreen, k.C.lgreen, k.C.lamber, k.C.lamber, k.C.lterra][i], 6)).join('')}
        ${k.t('e', 0, 315, 'one INSERT writes into every index', 's32 ct')}`,
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('b' + i, 0.5 + i * 1.6); a.arr('a' + i, 1.1 + i * 1.6, 0.2); a.pop('g' + i, 1.3 + i * 1.6); } a.fin('h', 7.4); a.pop('w0 w1 w2 w3 w4', 7.7, 0.15); a.fin('e', 9); }
    },
    {
      name: "N+1 and pages", h2: "N+1 queries, and page 5000",
      simple: "To make tea for 50 guests, you walk to the shop 50 times. Or once, with a list. And to find page 5000, do not turn 4999 pages. Put a bookmark.",
      tech: "**N+1**: one query for 50 orders, then one more for each customer: 51 round trips. An ORM hides it inside a loop. Fix: a **join**, or one query with `IN (...)` (`include`, `prefetch`, DataLoader). **Pagination**: `OFFSET 100000 LIMIT 20` reads and throws away 100,000 rows. **Keyset** pagination remembers the last one: `WHERE (created_at, id) < (...) ORDER BY created_at DESC, id DESC LIMIT 20`. It is fast on each page and nothing is shown twice when new rows arrive. The price: you cannot jump to page 37.",
      say: "I fix N+1 with a join or a batched IN query. For deep pages I use keyset pagination on an indexed column instead of OFFSET, because OFFSET has to read and discard all previous rows.",
      draw: k => `
        ${k.t('h1', -235, -295, '50 orders + 50 customers', 's30')}${k.sym('a0', 'laptop', -400, -180, 110, 70, '')}${k.sym('d0', 'db', -75, -180, 80, 86, '')}${Array.from({ length: 9 }, (_, i) => k.line('n' + i, -335, -232 + i * 13, -122, -232 + i * 13, k.C.terra, 5)).join('')}${k.t('t1', -235, -85, '51 trips', 's34 ct')}
        ${k.t('h2', 235, -295, 'one query with IN (...)', 's30')}${k.sym('a1', 'laptop', 75, -180, 110, 70, '')}${k.sym('d1', 'db', 400, -180, 80, 86, '')}${k.line('m0', 140, -195, 350, -195, k.C.green, 9)}${k.line('m1', 140, -165, 350, -165, k.C.green, 9)}${k.t('t2', 235, -85, '2 trips', 's34 cg')}
        ${k.line('z', 0, -300, 0, -70, k.C.depth, 4)}
        ${k.t('p1', -455, 0, 'OFFSET 100000', 's28 st m')}${k.box('b1', -455, 20, 780, 60, k.in(-65, 60, 'read and thrown away', 's28'), k.C.lterra, 8)}${k.box('b2', 330, 20, 60, 60, '', k.C.lgreen, 8)}
        ${k.t('p2', -455, 135, 'WHERE id < 8812', 's28 st m')}${k.box('c1', -455, 155, 780, 60, '', k.C.card, 8)}${k.box('c2', 330, 155, 60, 60, '', k.C.lgreen, 8)}${k.ptr('k', 330, 155, 'bookmark', true, k.C.green)}
        ${k.t('e', 0, 290, 'remember where you stopped, and jump there', 's36 cg')}`,
      anim: a => { a.fin('h1', 0.3); a.pop('a0 d0', 0.5, 0.1); for (let i = 0; i < 9; i++) a.draw('n' + i, 1.1 + i * 0.16, 0.2); a.fin('t1', 2.8); a.draw('z', 3.3, 0.3); a.fin('h2', 3.5); a.pop('a1 d1', 3.7, 0.1); a.draw('m0', 4.2, 0.3); a.draw('m1', 4.5, 0.3); a.fin('t2', 5); a.fin('p1', 6); a.pop('b1', 6.2); a.pop('b2', 7.2); a.fin('p2', 7.9); a.fin('c1', 8.1, 0.4); a.fin('k', 8.4); a.pop('c2', 8.7); a.fin('e', 9.5); }
    },
    {
      name: "Locks", h2: "Two people buy the last piece",
      simple: "One pair of shoes is left. Two people look at the same second, both see \"1\", and both buy. Either you lock the box while one of them decides, or you check again at the moment of taking.",
      tech: "**Pessimistic**: `SELECT ... FOR UPDATE` locks the row until the transaction ends, so the second buyer waits. Good when conflicts are common. **Optimistic**: read a `version`, then `UPDATE ... SET version = 6 WHERE id = 1 AND version = 5`. Zero rows changed means somebody was faster, so try again. Good when conflicts are rare. Often **one statement** is enough: `UPDATE items SET stock = stock - 1 WHERE id = 1 AND stock > 0`. A **deadlock** happens when two transactions wait for each other. The database ends one of them. Always lock rows in the same **order** and keep transactions short.",
      say: "For stock I prefer one atomic update with stock greater than zero in the WHERE. Otherwise I use optimistic locking with a version when conflicts are rare and SELECT FOR UPDATE when they are common.",
      draw: k => `
        ${k.sym('u0', 'user', -410, -230, 60, 72, 'Asha', 's28')}${k.sym('u1', 'user', -410, -60, 60, 72, 'Ravi', 's28')}${k.box('s', -60, -240, 220, 200, k.in(50, -195, 'shoes', 's32'), k.C.lamber)}${k.seq('n', 50, -95, ['1', '0', '-1'], 's64 ns')}
        ${k.arrow('a0', -360, -225, -68, -175)}${k.arrow('a1', -360, -65, -68, -110)}${k.t('q0', -225, -235, 'stock is 1', 's26')}${k.t('q1', -225, -45, 'stock is 1', 's26')}
        ${k.t('bad', 330, -190, 'both paid', 's34 ct')}${k.t('bad2', 330, -145, 'one box', 's34 ct')}
        ${[['FOR UPDATE', 'the second one waits', 'lblue'], ['version = 5 ?', 'too late: try again', 'lamber'], ['stock > 0', 'in one single UPDATE', 'lgreen']].map(([n, d, c], i) => k.box('b' + i, -460 + i * 310, 45, 296, 120, k.in(-312 + i * 310, 96, n, 's32 m') + k.in(-312 + i * 310, 142, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 230, 'pessimistic · optimistic · atomic', 's32 cd')}${k.t('e', 0, 295, 'lock rows always in the same order, or you get a deadlock', 's32 ct')}`,
      anim: a => { a.pop('s', 0.4); a.seq('n', 0, 0.6); a.pop('u0 u1', 0.8, 0.1); a.arr('a0 a1', 1.6, 0.5); a.fin('q0 q1', 1.9); a.seq('n', 1, 3); a.seq('n', 2, 3.6); a.shake('s', 3.7); a.fin('bad', 4.1); a.fin('bad2', 4.4); a.pop('b0', 5.8); a.pop('b1', 6.8); a.pop('b2', 7.8); a.fin('t', 8.6); a.fin('e', 9.5); }
    },
    {
      name: "Many machines", h2: "One machine is not enough",
      simple: "First you hire people who read out answers. Then you split the big book into one book per year. Only at the end you open shops in different cities, each with its own guests.",
      tech: "**Pool** the connections first: PostgreSQL uses one process per connection, so 500 app instances need **PgBouncer**. **Read replicas** copy the primary and answer reads. They are a little late (**replication lag**), so read your own fresh write from the primary. **Partitioning** splits one table inside one machine, for example by month: old data goes away with a quick `DROP`. **Sharding** splits rows over machines by a **shard key**, such as `user_id`. Joins and transactions across shards become hard. A bad key makes one **hot shard**. So: index, cache, replica, partition, and sharding last.",
      say: "I scale in this order: fix queries and indexes, cache, pool connections, add read replicas, partition, and shard last. The shard key should spread the load and keep related rows together.",
      draw: k => `
        ${[['index', 'lgreen'], ['cache', 'lgreen'], ['pool', 'lgreen'], ['replica', 'lamber'], ['partition', 'lamber'], ['shard', 'lterra']].map(([s, c], i) => k.box('s' + i, -462 + i * 155, -300, 146, 74, k.in(-389 + i * 155, -254, s, 's28'), k.C[c], 12)).join('')}
        ${k.box('r', -460, -190, 296, 260, k.in(-312, -148, 'replicas', 's32'), k.C.card)}${k.sym('p', 'db', -390, -60, 74, 80, 'write', 's26')}${k.sym('q0', 'db', -240, -95, 56, 60, '')}${k.sym('q1', 'db', -240, -10, 56, 60, 'read', 's26')}${k.arrow('x0', -345, -70, -275, -92, k.C.green, 4)}${k.arrow('x1', -345, -50, -275, -20, k.C.green, 4)}
        ${k.box('t', -150, -190, 296, 260, k.in(-2, -148, 'partitions', 's32'), k.C.card)}${['Oct', 'Nov', 'Dec'].map((m, i) => k.box('m' + i, -110, -125 + i * 60, 216, 50, k.in(-2, -90 + i * 60, m, 's28'), k.C.lamber, 8)).join('')}
        ${k.box('h', 160, -190, 300, 260, k.in(310, -148, 'shards', 's32'), k.C.card)}${['A to H', 'I to P', 'Q to Z'].map((m, i) => k.sym('h' + i, 'db', 215 + i * 95, -60, 62, 66, m, 's24')).join('')}
        ${k.t('l', -312, 115, 'a little late', 's28 ct')}${k.t('l1', -2, 115, 'one machine', 's28 cd')}${k.t('l2', 310, 115, 'joins get hard', 's28 ct')}
        ${k.t('t2', 0, 200, 'shard by user, not by date: today would be one hot shard', 's32')}${k.t('e', 0, 275, 'go from left to right, and stop as early as you can', 's34 cg')}`,
      anim: a => { a.pop('s0 s1 s2 s3 s4 s5', 0.4, 0.2); a.pop('r', 2); a.pop('p q0 q1', 2.3, 0.1); a.arr('x0 x1', 2.8, 0.3); a.fin('l', 3.4); a.pop('t', 4.2); a.pop('m0 m1 m2', 4.5, 0.15); a.fin('l1', 5.2); a.pop('h', 6); a.pop('h0 h1 h2', 6.3, 0.15); a.fin('l2', 7); a.fin('t2', 8); a.fin('e', 9); }
    }
  ],
  qa: [
    ["What does EXPLAIN ANALYZE add to EXPLAIN?", "It runs the query and shows real times and row counts."],
    ["Index on (a, b). Does it help for b alone?", "Usually not. That is the leftmost rule."],
    ["Name three reasons why an index is not used.", "A function on the column, a wildcard at the start of LIKE, and a condition that matches a big part of the table."],
    ["Why is OFFSET 100000 slow?", "The database reads those rows and throws them away. Use keyset pagination."],
    ["Optimistic or pessimistic lock?", "Optimistic when conflicts are rare: check a version. Pessimistic when they are common: SELECT FOR UPDATE."]
  ]
});
