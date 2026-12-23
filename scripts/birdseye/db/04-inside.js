BE.chapter({
  n: 4, title: "How databases work inside", lines: ["Databases,", "inside"],
  topics: [["normalization", "B+ trees", "joins"], ["ACID and the log", "isolation", "MVCC"]],
  example: "Running example: a school with students and courses",
  blurb: "Normal forms, B+ trees, joins, the write-ahead log, isolation levels and MVCC.", lesson: "transactions",
  covers: "normal forms, B+ trees, join algorithms, ACID, write-ahead log, isolation levels, locks and MVCC",
  intro: "You can use a database for years and never look inside. Product companies ask how it works: why an index is fast, and what happens when two people write at the same time.",
  points: ["Splitting tables without losing data", "Why databases like B+ trees", "Three ways to join", "How data survives a power cut", "What two users can see at once"],
  scenes: [
    {
      name: "Normal forms", h2: "Normalization: say each fact once",
      simple: "If the teacher's phone number is written next to every student, one change means 200 edits, and you will miss one. Write it once, in the teacher list.",
      tech: "Repeating facts causes **update, insert and delete anomalies**. **1NF**: one value per cell. **2NF**: no column depends on only **part** of a composite key. **3NF**: no non-key column depends on another **non-key** column. **BCNF**: every determinant is a candidate key. An easy memory line: each column depends on \"the key, the whole key, and nothing but the key\". A good split is **lossless**: joining gives the same rows back. For heavy reads, teams sometimes **denormalize** on purpose.",
      say: "Normalization removes repeated facts, so one change happens in one place. I normally go to 3NF and denormalize only for a measured read problem.",
      draw: k => `
        ${k.box('b', -430, -310, 860, 170, ['student', 'course', 'teacher', 'teacher phone'].map((s, i) => k.in(-330 + i * 215, -272, s, 's26 ca')).join('') + [['Asha', 'OS', 'Mr Rao', '98…11'], ['Ravi', 'OS', 'Mr Rao', '98…11']].map((r, y) => r.map((v, i) => k.in(-330 + i * 215, -225 + y * 48, v, 's28')).join('')).join(''), k.C.lterra, 12)}
        ${k.t('w', 0, -98, 'the phone is written twice', 's30 ct')}
        ${[['student_course', 'student, course'], ['course', 'course, teacher'], ['teacher', 'teacher, phone']].map(([n, c], i) => k.box('t' + i, -430 + i * 293, -60, 274, 120, k.in(-293 + i * 293, -12, n, 's30') + k.in(-293 + i * 293, 32, c, 's24 cd'), k.C.lgreen, 12)).join('')}
        ${[['1NF', 'one value per cell'], ['2NF', 'the whole key'], ['3NF', 'nothing but the key']].map(([n, d], i) => k.box('n' + i, -430 + i * 293, 95, 274, 105, k.in(-293 + i * 293, 138, n, 's34') + k.in(-293 + i * 293, 178, d, 's24 cd'), k.C.lamber)).join('')}
        ${k.t('e', 0, 275, 'one fact, one place', 's40 cg')}`,
      anim: a => { a.pop('b', 0.4); a.fin('w', 2); a.shake('b', 2.2); a.pop('t0', 3.4); a.pop('t1', 4); a.pop('t2', 4.6); a.pop('n0', 5.8); a.pop('n1', 6.6); a.pop('n2', 7.4); a.fin('e', 8.6); }
    },
    {
      name: "B+ tree", h2: "B+ tree: a very wide tree",
      simple: "In a big library, the first sign says which floor, the next which shelf, and there you find the book. Three looks, not a million.",
      tech: "A **B+ tree** node is one disk **page** (such as 8 or 16 KB) with hundreds of keys, so the tree is **wide and low**. With about 300 children per node, three levels reach 27 million rows. All data pointers are in the **leaves**, and the leaves are **linked**, so range queries just walk along. A binary tree would be about 25 levels deep, which could mean 25 disk reads. A **hash index** is good for `=` only, not for ranges. A **clustered** index stores the rows themselves in key order.",
      say: "Databases use B+ trees because each node is a disk page with hundreds of keys, so a lookup needs three or four reads, and linked leaves make range scans fast.",
      draw: k => `
        ${k.box('r', -160, -315, 320, 80, k.in(0, -262, '100 · 200', 's36 m'), k.C.focus, 10)}
        ${['20 · 60', '120 · 160', '220 · 260'].map((s, i) => k.box('m' + i, -430 + i * 300, -165, 260, 76, k.in(-300 + i * 300, -114, s, 's32 m'), k.C.lamber, 10) + k.arrow('a' + i, -80 + i * 80, -232, -300 + i * 300, -172)).join('')}
        ${['100…119', '120…159', '160…199'].map((s, i) => k.box('l' + i, -330 + i * 245, -10, 215, 76, k.in(-222 + i * 245, 38, s, 's28 m'), k.C.lgreen, 10) + k.arrow('b' + i, -60 + i * 60, -86, -222 + i * 245, -18)).join('')}
        ${k.arrow('c0', -113, 28, -90, 28, k.C.green, 7)}${k.arrow('c1', 132, 28, 155, 28, k.C.green, 7)}
        ${k.dot('d', 0, -345, k.C.terra, 17)}${k.t('q', 330, -262, 'find 130', 's34 ct')}
        ${k.pill('p1', -220, 140, '3 levels → 27 million rows', k.C.lblue, 26)}${k.pill('p2', 220, 140, 'leaves are linked: ranges', k.C.lgreen, 26)}
        ${k.t('e', 0, 235, 'wide and low, so only a few disk reads', 's36 cg')}`,
      anim: a => { a.pop('r', 0.4); a.arr('a0 a1 a2', 1, 0.4); a.pop('m0 m1 m2', 1.4, 0.08); a.arr('b0 b1 b2', 2.3, 0.4); a.pop('l0 l1 l2', 2.8, 0.08); a.fin('q', 3.9); a.fly('d', [[0, -345], [0, -275], [0, -127], [23, -22]], 4.4, 0.8, true); a.fill('m1', 6, 'focus'); a.fill('l1', 6.8, 'focus'); a.arr('c0 c1', 7.6, 0.3); a.pop('p2', 7.9); a.pop('p1', 8.7); a.fin('e', 9.6); }
    },
    {
      name: "Joins", h2: "Three ways to join two tables",
      simple: "Match coats to people. Check every coat for every person. Or put all coats on numbered hooks first. Or sort both lists by name and walk along them together.",
      tech: "**Nested loop**: for each row of A look in B. Good when A is small and B has an **index**. Without an index it is O(n × m). **Hash join**: build a hash table from the smaller table, then check each row of the bigger one. About O(n + m), but only for `=`. **Merge join**: both sides sorted on the key, then one walk. Good for big sorted inputs and ranges. The **query planner** chooses with table **statistics**. Use `EXPLAIN` to see it. Old statistics lead to bad plans.",
      say: "Nested loop with an index for small inputs, hash join for large equality joins, merge join when both sides are sorted. The planner chooses by estimated cost.",
      draw: k => `
        ${[['nested loop', 'check one by one', 'small + index', k.C.lblue], ['hash join', 'hooks with numbers', 'big tables, only =', k.C.lgreen], ['merge join', 'both are sorted', 'one walk along both', k.C.lamber]].map(([n, d, u, c], i) => k.box('j' + i, -430, -315 + i * 145, 860, 128, k.in(-265, -240 + i * 145, n, 's38') + k.in(60, -265 + i * 145, d, 's28 cd') + k.in(60, -220 + i * 145, u, 's30 cg') + [0, 1, 2].map(b => `<rect x="${280 + b * 42}" y="${-285 + i * 145 + (i === 2 ? (2 - b) * 14 : (b * 23) % 30)}" width="30" height="60" rx="5" fill="${[k.C.blue, k.C.green, k.C.amber][b]}" stroke="${k.C.ink}" stroke-width="3"/>`).join(''), c)).join('')}
        ${k.box('x', -330, 135, 660, 80, k.in(0, 187, 'EXPLAIN shows which one is used', 's34'), k.C.card)}
        ${k.t('e', 0, 285, 'the planner picks the cheapest one', 's36 cg')}`,
      anim: a => { a.pop('j0', 0.4); a.pop('j1', 2.3); a.pop('j2', 4.2); a.pop('x', 6.2); a.fin('e', 7.6); }
    },
    {
      name: "The log", h2: "ACID and the log: surviving a power cut",
      simple: "Before a shopkeeper moves any goods, he writes it in a notebook. If the lights go out, he reads the notebook and finishes or cancels each job.",
      tech: "**Atomicity**: all or nothing. **Consistency**: the rules stay true. **Isolation**: transactions do not disturb each other. **Durability**: after commit, it stays. With **write-ahead logging (WAL)** the change is written to a log on disk **before** the data pages. Commit only needs the log to be on disk. After a crash: **redo** committed work that is missing in the data files, and **undo** unfinished work (some databases, such as PostgreSQL, just ignore the unfinished versions). A **checkpoint** limits how much log must be read.",
      say: "Durability and atomicity come from write-ahead logging: log first, data later. After a crash the database redoes committed changes and removes unfinished ones.",
      draw: k => `
        ${k.box('l', -430, -300, 380, 270, k.in(-240, -258, 'log (first)', 's30 cg') + ['T1: A 100 → 50', 'T1: B 20 → 70', 'T1: commit', 'T2: C 9 → 4'].map((s, i) => k.in(-240, -205 + i * 48, s, 's28 m')).join(''), k.C.lgreen)}
        ${k.sym('d', 'db', 280, -190, 170, 180, '')}${k.t('dt', 280, -65, 'data files (later)', 's30')}${k.arrow('a', -40, -180, 170, -180)}
        ${k.box('z', -430, 0, 860, 84, k.in(0, 55, 'power cut!', 's42 ct'), k.C.lterra)}
        ${k.pill('r', -220, 135, 'T1 committed: do it again', k.C.lgreen, 25)}${k.pill('u', 220, 135, 'T2 did not: forget it', k.C.lterra, 25)}
        ${k.t('ac', 0, 215, 'all or nothing · rules · alone · stays', 's32 cd')}
        ${k.t('e', 0, 290, 'write the log first, then the data', 's38 cg')}`,
      anim: a => { a.pop('l', 0.4); a.bump('l', 1.6, 1.05); a.pop('d', 2.4); a.fin('dt', 2.6); a.arr('a', 3, 0.6); a.pop('z', 4.3); a.shake('d l', 4.6); a.pop('r', 5.8); a.pop('u', 6.7); a.fin('ac', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Isolation", h2: "Isolation: what can you see?",
      simple: "You count the money while a friend is putting some in. Do you see the half-finished work? Do you get the same number if you count again?",
      tech: "**Dirty read**: you see data that is not committed. **Non-repeatable read**: the same row changes between two reads. **Phantom**: new rows appear in the same query. Levels in the SQL standard: **Read uncommitted** (allows all), **Read committed** (no dirty reads), **Repeatable read** (also no non-repeatable reads), **Serializable** (as if one after another). PostgreSQL uses read committed by default and MySQL InnoDB uses repeatable read. Real databases differ a little from the standard.",
      say: "Higher isolation removes dirty reads, then non-repeatable reads, then phantoms, but costs concurrency. I keep the default and use row locks or serializable for critical updates.",
      draw: k => `
        ${['dirty', 'changed row', 'new rows'].map((s, i) => k.t('h' + i, 40 + i * 165, -290, s, 's24')).join('')}
        ${[['read uncommitted', '111'], ['read committed', '011'], ['repeatable read', '001'], ['serializable', '000']].map(([n, m], y) => k.box('r' + y, -430, -262 + y * 92, 860, 80, k.in(-245, -210 + y * 92, n, 's32'), [k.C.lterra, k.C.lamber, k.C.lblue, k.C.lgreen][y], 12) + [0, 1, 2].map(i => (m[i] === '1' ? k.no : k.ok)('c' + y + i, 40 + i * 165, -222 + y * 92, 24)).join('')).join('')}
        ${k.arrow('a', -300, 145, 300, 145, k.C.ink, 6)}${k.t('a1', -300, 195, 'faster', 's30')}${k.t('a2', 300, 195, 'safer', 's30')}
        ${k.t('e', 0, 280, 'each level removes one more surprise', 's36 cg')}`,
      anim: a => { a.fin('h0 h1 h2', 0.4, 1, 0.1); for (let y = 0; y < 4; y++) { a.pop('r' + y, 1.2 + y * 1.4); a.pop('c' + y + '0 c' + y + '1 c' + y + '2', 1.6 + y * 1.4, 0.08); } a.arr('a', 7.2, 0.6); a.fin('a1 a2', 7.4); a.fin('e', 8.6); }
    },
    {
      name: "Locks and MVCC", h2: "Locks and MVCC: many people at once",
      simple: "A lock is a \"please wait\" sign on a page. MVCC is a photocopy: readers read the old copy while a writer makes the new one. So nobody waits.",
      tech: "**Shared lock**: many readers. **Exclusive lock**: one writer. **Two-phase locking (2PL)**: first only take locks, then only release them. This gives a serializable result, but deadlocks are possible. **MVCC** keeps several **versions** of a row, so **readers do not block writers** and writers do not block readers. Two writers of one row still wait. **Pessimistic** locking: `SELECT ... FOR UPDATE`. **Optimistic**: a **version** column and a check on update. Good when conflicts are rare.",
      say: "MVCC gives each transaction a snapshot, so readers and writers do not block each other. For write conflicts I use SELECT FOR UPDATE or an optimistic version check.",
      draw: k => `
        ${k.t('h', -430, -300, 'price of chai', 's32 st')}
        ${k.box('v1', -430, -270, 300, 110, k.in(-280, -225, 'version 1', 's28 cd') + k.in(-280, -183, '₹10', 's40'), k.C.lblue)}${k.box('v2', -100, -270, 300, 110, k.in(50, -225, 'version 2', 's28 cd') + k.in(50, -183, '₹12', 's40'), k.C.lgreen)}
        ${k.sym('r', 'user', -330, -70, 80, 96, 'reader', 's28')}${k.sym('w', 'user', 50, -70, 80, 96, 'writer', 's28')}
        ${k.arrow('a1', -330, -120, -330, -152, k.C.blue, 7)}${k.arrow('a2', 50, -120, 50, -152, k.C.green, 7)}
        ${k.t('n', 325, -200, 'nobody', 's36 cg')}${k.t('n2', 325, -155, 'waits', 's36 cg')}
        ${k.box('p', -430, 50, 410, 130, k.in(-225, 100, 'lock first', 's34') + k.in(-225, 145, 'many conflicts', 's28 cd'), k.C.lterra)}${k.box('o', 20, 50, 410, 130, k.in(225, 100, 'check the version', 's34') + k.in(225, 145, 'few conflicts', 's28 cd'), k.C.lamber)}
        ${k.t('e', 0, 265, 'two writers on one row still have to wait', 's34')}`,
      anim: a => { a.fin('h', 0.4); a.pop('v1', 0.8); a.pop('r', 1.4); a.arr('a1', 1.9, 0.3); a.pop('w', 2.8); a.arr('a2', 3.3, 0.3); a.pop('v2', 3.7); a.fin('n n2', 5); a.pop('p', 6.2); a.pop('o', 7); a.fin('e', 8.4); }
    }
  ],
  qa: [
    ["What does 3NF forbid?", "A non-key column that depends on another non-key column."],
    ["Why a B+ tree and not a binary tree?", "Each node holds hundreds of keys in one disk page, so there are only a few levels."],
    ["What is written first, the log or the data?", "The log. This is write-ahead logging."],
    ["What is a phantom read?", "The same query returns new rows, because another transaction added them."],
    ["Do readers block writers with MVCC?", "No. Readers see an older version of the row."]
  ]
});
