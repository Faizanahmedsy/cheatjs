BE.chapter({
  n: 1, title: "Tables, keys and ER diagrams", lines: ["Tables, keys", "and diagrams"],
  topics: [["why a DBMS", "keys", "relations"], ["ER diagrams", "constraints", "SQL or NoSQL"]],
  example: "Running example: a school that kept everything in one Excel file",
  blurb: "Why not a file, all kinds of keys, one to many and many to many, ER diagrams, constraints, and SQL against NoSQL.", lesson: "database-design",
  covers: "DBMS against files, tables and rows, super key, candidate key, primary key, foreign key, composite and surrogate keys, one to one, one to many, many to many, ER diagrams, weak entities, constraints, cascades, SQL and NoSQL",
  intro: "Almost every database round starts with drawing tables. If the tables are right, the queries are easy. If they are wrong, no index can save you.",
  points: ["What a file cannot do", "Five words about keys", "How two tables are connected", "How to read an ER diagram", "Which rules the database can watch for you"],
  scenes: [
    {
      name: "Why a DBMS", h2: "Why not just a file?",
      simple: "In a small shop one notebook is enough. With ten sellers writing at the same time, pages get lost, numbers are different, and everybody can read the salary page.",
      tech: "A **DBMS** solves what files cannot. **Many users** at the same time without damage (**isolation**). **Rules** that are always checked (**constraints**). **Safe changes**: all or nothing, also in a power cut (**transactions**). **Fast search** with indexes. **Access rights** for each table. And you say **what** you want, not how to find it: SQL is **declarative**, and the **optimizer** chooses the way. The **three schema** idea keeps the layers separate: what users see, the logical tables, and the storage on disk. So you can add an index without changing the app.",
      say: "A DBMS gives concurrency, constraints, transactions, indexes and access control. SQL is declarative, so the optimizer decides how to run the query.",
      draw: k => `
        ${k.sym('f', 'doc', -300, -210, 120, 144, 'school.xlsx', 's30')}${k.sym('d', 'db', 300, -210, 140, 150, 'database', 's30')}${k.arrow('a', -190, -210, 190, -210, k.C.ink, 7)}
        ${[['10 people write', 'last one wins', 'everybody is safe'], ['power cut', 'half saved', 'all or nothing'], ['wrong value', 'is accepted', 'is refused'], ['find one row', 'read it all', 'use an index']].map(([q, x, y], i) => k.pill('q' + i, 0, -65 + i * 82, q, k.C.lamber, 28) + k.t('x' + i, -310, -55 + i * 82, x, 's30 ct') + k.t('y' + i, 310, -55 + i * 82, y, 's30 cg')).join('')}
        ${k.t('e', 0, 295, 'you say what you want, the database finds the way', 's36')}`,
      anim: a => { a.pop('f', 0.4); a.arr('a', 1, 0.6); a.pop('d', 1.5); for (let i = 0; i < 4; i++) { a.pop('q' + i, 2.4 + i * 1.4); a.fin('x' + i, 2.8 + i * 1.4); a.fin('y' + i, 3.2 + i * 1.4); } a.fin('e', 8.4); }
    },
    {
      name: "Keys", h2: "Keys: how to name one row",
      simple: "There are three Priyas in the school. The name is not enough. The roll number is unique, the phone number too. The school picks one of them for its lists.",
      tech: "**Super key**: any columns that name exactly one row. **Candidate key**: a super key with nothing extra in it. **Primary key**: the candidate you choose, unique and never `NULL`. The others are **alternate keys**, with a `UNIQUE` constraint. **Composite key**: two or more columns together, such as (student, course). **Foreign key**: a column that points to the primary key of another table. A **surrogate key** is a number or **UUID** without meaning. It is popular because real values such as an email can change. **UUIDv7** is sorted by time, so inserts stay fast.",
      say: "A candidate key is a minimal super key, and the primary key is the one we choose. I usually use a surrogate key and add a unique constraint on the natural key, such as the email.",
      draw: k => `
        ${k.box('t', -460, -310, 920, 270, ['id', 'roll no', 'email', 'name', 'class_id'].map((s, i) => k.in([-400, -270, -80, 160, 350][i], -262, s, 's30 ca')).join('') + [['1', 'A-07', 'priya@s.in', 'Priya', '3'], ['2', 'A-08', 'ravi@s.in', 'Ravi', '3'], ['3', 'B-07', 'pri2@s.in', 'Priya', '4']].map((r, y) => r.map((v, i) => k.in([-400, -270, -80, 160, 350][i], -200 + y * 58, v, 's28' + (i < 1 || i > 3 ? ' m' : ''))).join('')).join(''), k.C.card, 12)}
        ${k.ring('h0', -446, -302, 92, 254, k.C.green, 7)}${k.ring('h1', -332, -302, 124, 254, k.C.blue, 7)}${k.ring('h2', -192, -302, 224, 254, k.C.blue, 7)}${k.ring('h3', 272, -302, 156, 254, k.C.purple, 7)}${k.ring('h4', 98, -302, 124, 254, k.C.amber, 7)}
        ${[['super key', 'id + name'], ['candidate keys', 'id, roll no, email'], ['primary key', 'id'], ['foreign key', 'class_id']].map(([n, v], i) => k.box('b' + i, -460 + (i % 2) * 470, 0 + (i >> 1) * 105, 450, 90, k.in(-340 + (i % 2) * 470, 56 + (i >> 1) * 105, n, 's30') + k.in(-120 + (i % 2) * 470, 56 + (i >> 1) * 105, v, 's28 cd'), [k.C.lamber, k.C.lblue, k.C.lgreen, k.C.lpurple][i], 12)).join('')}
        ${k.t('e', 0, 285, 'an email can change, an id never does', 's36 cg')}`,
      anim: a => { a.pop('t', 0.4); a.pop('b0', 1.4); a.draw('h0 h4', 1.7, 0.6); a.out('h4', 3.2); a.pop('b1', 3.4); a.draw('h1 h2', 3.7, 0.6); a.pop('b2', 5.2); a.out('h1 h2', 5.4); a.pop('b3', 6.6); a.draw('h3', 6.9, 0.6); a.fin('e', 8.2); }
    },
    {
      name: "Relations", h2: "One to many, many to many",
      simple: "One class has many students: write the class on each student. But one student takes many courses, and each course has many students. For that you need a third list: who takes what.",
      tech: "**One to many** (1:N): the foreign key goes on the **many** side, `student.class_id`. **Many to many** (M:N): make a **junction table** with two foreign keys. Its primary key is usually both together, so nobody joins the same course twice. It can hold its own data, for example the **grade**. **One to one** (1:1): a foreign key with `UNIQUE`, for example a student and his locker. Never store a list such as `\"3,7,9\"` in one cell: you cannot index it, join it or check it.",
      say: "For one to many, the foreign key is on the many side. For many to many I add a junction table with a composite primary key, which can also carry attributes like the grade.",
      draw: k => `
        ${k.box('c', -455, -300, 240, 100, k.in(-335, -238, 'class 3', 's36'), k.C.lblue)}${['Priya', 'Ravi', 'Sana'].map((s, i) => k.box('s' + i, -90, -320 + i * 78, 300, 64, k.in(60, -277 + i * 78, s + ' · class 3', 's28'), k.C.lamber, 12) + k.arrow('a' + i, -95, -288 + i * 78, -208, -258 + i * 14)).join('')}
        ${k.t('t1', 355, -210, '1 : N', 's44')}
        ${k.box('p', -455, 0, 240, 180, k.in(-335, 45, 'student', 's32') + k.in(-335, 100, '1 Priya', 's28') + k.in(-335, 145, '2 Ravi', 's28'), k.C.lamber)}${k.box('j', -150, -20, 300, 220, k.in(0, 25, 'takes', 's32') + k.in(0, 80, '1  OS   A', 's28 m') + k.in(0, 125, '1  DB   B', 's28 m') + k.in(0, 170, '2  OS   A', 's28 m'), k.C.lgreen)}${k.box('o', 215, 0, 240, 180, k.in(335, 45, 'course', 's32') + k.in(335, 100, 'OS', 's28') + k.in(335, 145, 'DB', 's28'), k.C.lblue)}
        ${k.arrow('x1', -155, 90, -208, 90)}${k.arrow('x2', 155, 90, 208, 90)}
        ${k.t('t2', 0, 245, 'M : N needs a third table', 's36 cg')}${k.t('e', 0, 305, 'never "3,7,9" in one cell', 's32 ct')}`,
      anim: a => { a.pop('c', 0.4); a.pop('s0 s1 s2', 0.9, 0.2); a.arr('a0 a1 a2', 1.7, 0.4); a.fin('t1', 2.4); a.pop('p', 3.8); a.pop('o', 4.2); a.pop('j', 5.2); a.arr('x1 x2', 6, 0.4); a.fin('t2', 6.8); a.fin('e', 8); }
    },
    {
      name: "ER diagrams", h2: "Reading an ER diagram",
      simple: "Boxes are things, circles are facts about them, diamonds are what happens between them. Read it like a sentence: a student takes a course.",
      tech: "**Entity** (box): something you store. **Attribute** (oval): the primary key is underlined, a **multivalued** one has a double line (phone numbers), and a **derived** one is dashed (age from birthday). **Relationship** (diamond) with its **cardinality**. A **weak entity** has no key of its own: room 5 exists only inside a building. In daily work people draw the **crow's foot** style: a line with a small fork on the many side, a bar for \"one\" and a ring for \"optional\". To make tables: each entity becomes a table, M:N and multivalued attributes get their own.",
      say: "Each entity becomes a table, a 1:N relation becomes a foreign key, and M:N or multivalued attributes become separate tables. A weak entity uses the owner's key plus its own partial key.",
      draw: k => `
        ${k.box('s', -440, -160, 220, 90, k.in(-330, -102, 'student', 's34'), k.C.lblue, 6)}${k.path('r', 'M0,-190 L110,-115 L0,-40 L-110,-115 Z', k.C.green, 7)}${k.t('rt', 0, -103, 'takes', 's34')}${k.box('c', 220, -160, 220, 90, k.in(330, -102, 'course', 's34'), k.C.lblue, 6)}
        ${k.line('l1', -220, -115, -110, -115, k.C.ink, 5)}${k.line('l2', 110, -115, 220, -115, k.C.ink, 5)}${k.t('m', -165, -130, 'M', 's32 ct')}${k.t('n', 165, -130, 'N', 's32 ct')}
        ${[['roll no', -415, -270], ['name', -245, -270], ['code', 250, -270], ['title', 410, -270]].map(([s, x, y], i) => k.pill('a' + i, x, y, s, k.C.lamber, 28) + k.line('k' + i, x, y + 26, i < 2 ? -330 : 330, -160, k.C.ink, 4)).join('')}${k.line('u0', -458, -258, -372, -258, k.C.ink, 4)}${k.line('u2', 222, -258, 278, -258, k.C.ink, 4)}
        ${k.t('h', 0, 40, 'the same in crow\'s foot style', 's30 cd')}
        ${k.box('s2', -440, 80, 220, 80, k.in(-330, 132, 'student', 's32'), k.C.card, 6)}${k.box('j2', -110, 80, 220, 80, k.in(0, 132, 'takes', 's32'), k.C.card, 6)}${k.box('c2', 220, 80, 220, 80, k.in(330, 132, 'course', 's32'), k.C.card, 6)}
        ${k.line('z1', -220, 120, -110, 120, k.C.ink, 5)}${k.line('z2', 110, 120, 220, 120, k.C.ink, 5)}${k.path('w1', 'M-110,100 L-145,120 L-110,140', k.C.ink, 5)}${k.path('w2', 'M110,100 L145,120 L110,140', k.C.ink, 5)}${k.line('v1', -200, 102, -200, 138, k.C.ink, 5)}${k.line('v2', 200, 102, 200, 138, k.C.ink, 5)}
        ${k.t('e', 0, 250, 'box: table · diamond M:N: one more table', 's34 cg')}`,
      anim: a => { a.pop('s', 0.4); a.pop('c', 0.8); a.draw('r', 1.4, 0.8); a.fin('rt', 1.5); a.draw('l1 l2', 1.9, 0.3); a.pop('a0 a1 a2 a3', 2.6, 0.2); a.draw('k0 k1 k2 k3', 2.9, 0.3); a.draw('u0 u2', 4, 0.4); a.fin('m n', 4.8); a.fin('h', 6); a.pop('s2 j2 c2', 6.3, 0.2); a.draw('z1 z2', 7, 0.3); a.draw('w1 w2', 7.4, 0.3); a.draw('v1 v2', 7.8, 0.3); a.fin('e', 8.8); }
    },
    {
      name: "Constraints", h2: "Rules that the database watches",
      simple: "The guard at the gate does not get tired. Even if the app has a mistake, a student with a class that does not exist cannot come in.",
      tech: "`NOT NULL`: must have a value. `UNIQUE`: no copies. `CHECK (age >= 3)`: your own rule. `DEFAULT`: a value if none is given. A **foreign key** keeps **referential integrity**: no student in a class that does not exist. When a class is deleted: `RESTRICT` refuses, `CASCADE` deletes the students too, and `SET NULL` empties the field. Be careful with cascade on important data. Check in the app for friendly messages, but also in the database, because two requests at the same moment can both pass the app check. Only `UNIQUE` really stops that.",
      say: "I validate in the app for good messages and in the database for correctness. Uniqueness must be a database constraint, because two concurrent requests can both pass an application check.",
      draw: k => `
        ${k.sym('d', 'db', 330, -170, 170, 190, 'students', 's30')}${k.box('g', 110, -290, 40, 260, '', k.C.focus, 8)}
        ${[['Priya, class 3', 1, ''], ['no name', 0, 'NOT NULL'], ['email used twice', 0, 'UNIQUE'], ['class 99', 0, 'foreign key']].map(([s, o, w], i) => k.box('r' + i, -455, -290 + i * 68, 270, 56, k.in(-320, -252 + i * 68, s, 's28'), o ? k.C.lgreen : k.C.lterra, 12) + k.arrow('a' + i, -175, -262 + i * 68, 95, -262 + i * 68) + (o ? k.ok('o' + i, 70, -262 + i * 68, 24) : k.no('o' + i, 70, -262 + i * 68, 24)) + (w ? k.t('w' + i, -65, -272 + i * 68, w, 's25 ct m') : '')).join('')}
        ${k.t('h', 0, 50, 'class 3 is deleted. what about its students?', 's34')}
        ${[['RESTRICT', 'refuse', 'lgreen'], ['SET NULL', 'no class', 'lamber'], ['CASCADE', 'delete them too', 'lterra']].map(([n, d, c], i) => k.box('b' + i, -455 + i * 308, 85, 294, 115, k.in(-308 + i * 308, 132, n, 's32 m') + k.in(-308 + i * 308, 176, d, 's28 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 280, 'two requests at once can both pass the check in your app', 's32 ct')}`,
      anim: a => { a.pop('d', 0.4); a.pop('g', 0.8); for (let i = 0; i < 4; i++) { a.pop('r' + i, 1.4 + i * 1.1); a.arr('a' + i, 1.7 + i * 1.1, 0.4); if (i) a.fin('w' + i, 2 + i * 1.1); a.pop('o' + i, 2.1 + i * 1.1); } a.fin('h', 6.4); a.pop('b0', 6.9); a.pop('b1', 7.4); a.pop('b2', 7.9); a.fin('e', 9); }
    },
    {
      name: "SQL or NoSQL", h2: "SQL or NoSQL?",
      simple: "A cupboard with fixed drawers, or a room with open boxes. Drawers keep order. Boxes take anything, quickly, but later you must look into each one.",
      tech: "**Relational** (PostgreSQL, MySQL): fixed columns, joins and transactions over many tables. The normal choice. **Document** (MongoDB): one JSON per object, good when you always read it as a whole. **Key-value** (Redis, DynamoDB): very fast by key. **Wide column** (Cassandra): very many writes over many machines. **Graph** (Neo4j): friends of friends. PostgreSQL also stores JSON (`jsonb`), so you rarely need MongoDB only for flexible fields. NoSQL usually asks you to know your **queries first** and to copy data, because joins are missing or slow.",
      say: "I start with PostgreSQL. I choose NoSQL for a clear reason: huge write volume, simple key access at scale, or a natural graph, and I accept weaker joins and duplicated data.",
      draw: k => `
        ${k.box('p', -170, -310, 340, 120, k.in(0, -262, 'start here', 's28 cd') + k.in(0, -215, 'PostgreSQL', 's42'), k.C.lgreen)}
        ${[['one object, read whole', 'MongoDB', 'lblue'], ['very fast by key', 'Redis, DynamoDB', 'lamber'], ['huge number of writes', 'Cassandra', 'lpurple'], ['friends of friends', 'Neo4j', 'lterra']].map(([q, n, c], i) => k.arrow('a' + i, -120 + i * 80, -180, -340 + i * 227, -110) + k.box('b' + i, -450 + i * 227, -100, 215, 150, k.in(-342 + i * 227, -45, n.split(', ')[0], 's32') + (n.includes(',') ? k.in(-342 + i * 227, -5, n.split(', ')[1], 's28') : '') , k.C[c]) + q.split(' ').reduce((r, w) => { const l = r[r.length - 1]; if ((l + ' ' + w).length > 14) r.push(w); else r[r.length - 1] = (l + ' ' + w).trim(); return r; }, ['']).map((s, j) => k.t('q' + i + j, -342 + i * 227, 95 + j * 34, s, 's26 cd')).join('')).join('')}
        ${k.t('t', 0, 210, 'NoSQL: know your questions before you store', 's34')}${k.t('e', 0, 280, 'flexible fields alone are no reason: PostgreSQL has jsonb', 's32 cg')}`,
      anim: a => { a.pop('p', 0.4); for (let i = 0; i < 4; i++) { const t = 1.6 + i * 1.3; a.arr('a' + i, t, 0.3); a.pop('b' + i, t + 0.3); a.fin(['q00 q01', 'q10 q11', 'q20 q21', 'q30 q31'][i], t + 0.6); } a.fin('t', 7.2); a.fin('e', 8.4); }
    }
  ],
  qa: [
    ["Candidate key or super key?", "A super key names one row. A candidate key does it with no extra column."],
    ["Where does the foreign key go in one to many?", "On the many side."],
    ["How do you store many to many?", "With a junction table that holds two foreign keys."],
    ["Why is UNIQUE needed when the app already checks?", "Two requests at the same moment can both pass the check in the app."],
    ["What does ON DELETE CASCADE do?", "When the parent row is deleted, its child rows are deleted too."]
  ]
});

BE.chapter({
  n: 2, title: "SQL, step by step", lines: ["SQL, step", "by step"],
  topics: [["order of a query", "GROUP BY", "HAVING"], ["NULL", "subqueries", "DELETE, TRUNCATE"]],
  example: "Running example: the orders of Billu's tea stall",
  blurb: "The real order of a query, GROUP BY, WHERE or HAVING, the traps of NULL, subqueries with EXISTS, and DELETE against TRUNCATE.", lesson: "sql-for-interviews",
  covers: "logical order of a SQL query, FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY and LIMIT, aggregates, COUNT star against COUNT column, NULL and three-valued logic, NOT IN trap, subqueries, EXISTS, CTE, DDL and DML, DELETE, TRUNCATE and DROP",
  intro: "You write SELECT first, but the database does it almost last. When you know the real order, most confusing SQL errors suddenly make sense.",
  points: ["Why an alias does not work in WHERE", "What GROUP BY really does to the rows", "WHERE or HAVING in one sentence", "Why NULL = NULL is not true", "IN, EXISTS and a query inside a query"],
  scenes: [
    {
      name: "Query order", h2: "The order you do not see",
      simple: "You tell the cook: \"bring me the three best mangoes\". He first goes to the basket, throws away the bad ones, sorts the rest, and only then takes three. The word \"three\" came first, but it is done last.",
      tech: "Logical order: `FROM` and `JOIN`, then `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `DISTINCT`, `ORDER BY`, `LIMIT`. That is why you **cannot use an alias** from `SELECT` in `WHERE`: it does not exist yet. In `ORDER BY` it works. And `LIMIT 3` without `ORDER BY` gives **any** three rows, because a table has **no order**. The optimizer may run the steps in another way, but the result must be the same as with this order.",
      say: "Logically a query runs FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. So a SELECT alias is not visible in WHERE, and LIMIT without ORDER BY is not deterministic.",
      draw: k => `
        ${k.code('c', -460, -300, ['SELECT item, SUM(price) AS total', 'FROM orders', "WHERE city = 'Surat'", 'GROUP BY item', 'HAVING SUM(price) > 100', 'ORDER BY total DESC', 'LIMIT 3'], 560, 26)}
        ${['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT'].map((s, i) => k.pill('p' + i, 320, -275 + i * 62, (i + 1) + '. ' + s, [k.C.lblue, k.C.lgreen, k.C.lamber, k.C.lamber, k.C.focus, k.C.lpurple, k.C.lpurple][i], 30)).join('')}
        ${k.t('t', -180, 90, 'total is born in step 5', 's34')}${k.t('t2', -180, 140, 'so WHERE cannot see it', 's34 ct')}
        ${k.t('e', 0, 245, 'LIMIT without ORDER BY: any three rows', 's36 ct')}`,
      anim: a => { a.pop('c', 0.4); [1, 2, 3, 4, 0, 5, 6].forEach((l, i) => { a.hl('c', l, 1.4 + i * 0.9, 26); a.pop('p' + i, 1.5 + i * 0.9); }); a.fin('t', 8); a.fin('t2', 8.7); a.fin('e', 9.8); }
    },
    {
      name: "GROUP BY", h2: "GROUP BY: many rows become one",
      simple: "You sort the bills into heaps: all tea bills here, all samosa bills there. Then you write one line for each heap: how many and how much.",
      tech: "`GROUP BY item` makes one output row per item. An **aggregate** squeezes the heap into one value: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`. Every column in `SELECT` must be in the `GROUP BY` or inside an aggregate, otherwise the database does not know which value to show. `COUNT(*)` counts **rows**. `COUNT(phone)` counts rows where the phone is **not NULL**. `COUNT(DISTINCT city)` counts different values. `AVG` ignores NULL, which can surprise you.",
      say: "GROUP BY collapses rows with the same key into one, and aggregates summarise each group. COUNT star counts rows, COUNT of a column skips NULLs.",
      draw: k => {
        const R = [['tea', 10], ['samosa', 20], ['tea', 10], ['tea', 15], ['samosa', 25]];
        return R.map(([n, p], i) => k.box('r' + i, -440, -300 + i * 76, 250, 62, k.in(-365, -259 + i * 76, n, 's30') + k.in(-235, -259 + i * 76, p, 's30 m'), n === 'tea' ? k.C.lgreen : k.C.lamber, 10)).join('') +
          k.box('g0', 150, -290, 300, 130, k.in(300, -240, 'tea', 's36') + k.in(300, -190, '3 bills · 35', 's32'), k.C.lgreen) + k.box('g1', 150, -110, 300, 130, k.in(300, -60, 'samosa', 's36') + k.in(300, -10, '2 bills · 45', 's32'), k.C.lamber) +
          R.map(([n], i) => k.arrow('a' + i, -182, -269 + i * 76, 142, n === 'tea' ? -240 + (i > 1 ? 14 * (i - 1) : 0) : -60 + (i - 1) * 6, n === 'tea' ? k.C.green : k.C.amber, 5)).join('') +
          [['COUNT(*)', 'all rows: 5'], ['COUNT(phone)', 'without NULL: 4'], ['COUNT(DISTINCT item)', 'different: 2']].map(([c, d], i) => k.box('c' + i, -460 + i * 310, 110, 300, 105, k.in(-310 + i * 310, 154, c, i === 2 ? 's22 m' : 's28 m') + k.in(-310 + i * 310, 194, d, 's26 cd'), k.C.card, 12)).join('') + k.t('e', 0, 290, 'a column that is not grouped has no single value', 's34 ct');
      },
      anim: a => { a.pop('r0 r1 r2 r3 r4', 0.4, 0.12); a.arr('a0 a2 a3', 1.6, 0.5); a.pop('g0', 2.4); a.arr('a1 a4', 3.4, 0.5); a.pop('g1', 4.1); a.pop('c0', 5.4); a.pop('c1', 6.2); a.pop('c2', 7); a.fin('e', 8.4); }
    },
    {
      name: "WHERE or HAVING", h2: "WHERE is before, HAVING is after",
      simple: "WHERE: throw away the bad bills before you make heaps. HAVING: make the heaps first, then throw away the small heaps.",
      tech: "`WHERE` filters **rows** before the grouping and can use an index. `HAVING` filters **groups** after it and can use aggregates such as `COUNT(*) > 5`. `WHERE COUNT(*) > 5` is an error, because no groups exist at that moment. If a condition is about a normal column, put it in `WHERE`: fewer rows reach the grouping, so it is faster. The famous question \"find **duplicate** emails\" is just this: `GROUP BY email HAVING COUNT(*) > 1`.",
      say: "WHERE filters rows before grouping, HAVING filters groups after aggregation. Duplicates are found with GROUP BY email HAVING COUNT star greater than one.",
      draw: k => `
        ${[['rows', -460, 'lblue'], ['WHERE', -265, 'focus'], ['groups', -70, 'lgreen'], ['HAVING', 125, 'focus'], ['result', 320, 'lgreen']].map(([s, x, c], i) => k.box('b' + i, x, -290, 150, 100, k.in(x + 75, -230, s, 's30'), k.C[c]) + (i ? k.arrow('a' + i, x - 40, -240, x - 6, -240, k.C.ink, 5) : '')).join('')}
        ${Array.from({ length: 6 }, (_, i) => k.dot('d' + i, -420 + (i % 3) * 35, -155 + ((i / 3) | 0) * 40, i === 1 || i === 5 ? k.C.terra : k.C.green, 13)).join('')}
        ${k.no('n0', -190, -140, 24)}${k.box('h0', -60, -165, 130, 60, k.in(5, -125, '3 rows', 's28'), k.C.lgreen, 10)}${k.box('h1', -60, -95, 130, 60, k.in(5, -55, '1 row', 's28'), k.C.lamber, 10)}${k.no('n1', 200, -65, 24)}${k.box('h2', 330, -165, 130, 60, k.in(395, -125, '3 rows', 's28'), k.C.lgreen, 10)}
        ${k.code('c', -330, 30, ['SELECT email, COUNT(*)', 'FROM users', 'GROUP BY email', 'HAVING COUNT(*) > 1'], 660, 30)}
        ${k.t('e', 0, 305, 'the classic answer for "find the duplicates"', 's34 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('d0 d1 d2 d3 d4 d5', 0.7, 0.06); a.arr('a1', 1.4, 0.2); a.pop('b1', 1.6); a.pop('n0', 2.1); a.out('d1 d5', 2.3); a.arr('a2', 2.8, 0.2); a.pop('b2', 3); a.pop('h0', 3.4); a.pop('h1', 3.7); a.arr('a3', 4.3, 0.2); a.pop('b3', 4.5); a.pop('n1', 5); a.dim('h1', 5.1); a.arr('a4', 5.5, 0.2); a.pop('b4', 5.7); a.pop('h2', 6); a.pop('c', 7); a.hl('c', 3, 8, 30); a.fin('e', 8.8); }
    },
    {
      name: "NULL", h2: "NULL means: I do not know",
      simple: "Two closed boxes. Is the same thing inside? You cannot say yes, and you cannot say no. The answer is \"unknown\". That is NULL.",
      tech: "SQL has **three** answers: true, false and **unknown**. Every comparison with `NULL` gives unknown, even `NULL = NULL`, and `WHERE` keeps only rows that are **true**. So write `IS NULL`. The big trap is `NOT IN (1, 2, NULL)`: it returns **no rows at all**, because one part is always unknown. Use `NOT EXISTS`. `COALESCE(phone, 'none')` gives the first value that is not NULL. A normal `UNIQUE` column usually allows **many** NULLs, but SQL Server allows only one.",
      say: "Comparisons with NULL give unknown, so I use IS NULL. NOT IN with a NULL in the list returns nothing, which is why I prefer NOT EXISTS.",
      draw: k => `
        ${[['1 = 1', 'true', 'lgreen'], ['1 = 2', 'false', 'lterra'], ['NULL = NULL', 'unknown', 'lamber']].map(([q, r, c], i) => k.box('q' + i, -455 + i * 308, -300, 294, 130, k.in(-308 + i * 308, -248, q, 's34 m') + k.in(-308 + i * 308, -198, r, 's34'), k.C[c])).join('')}
        ${k.t('w', 0, -120, 'WHERE keeps only "true"', 's34')}
        ${k.box('b0', -455, -75, 440, 90, k.in(-235, -20, 'phone = NULL', 's34 m'), k.C.lterra)}${k.box('b1', 15, -75, 440, 90, k.in(235, -20, 'phone IS NULL', 's34 m'), k.C.lgreen)}${k.no('x0', -455, -75, 26)}${k.ok('x1', 455, -75, 26)}
        ${k.box('c0', -455, 50, 440, 90, k.in(-235, 105, 'NOT IN (1, 2, NULL)', 's32 m'), k.C.lterra)}${k.box('c1', 15, 50, 440, 90, k.in(235, 105, 'NOT EXISTS (...)', 's32 m'), k.C.lgreen)}${k.no('y0', -455, 50, 26)}${k.ok('y1', 455, 50, 26)}
        ${k.t('t', -235, 185, 'returns nothing at all', 's30 ct')}${k.t('e', 0, 275, "COALESCE(phone, 'none'): first value that is there", 's32 m cg')}`,
      anim: a => { a.pop('q0', 0.4); a.pop('q1', 1); a.pop('q2', 1.8); a.fin('w', 2.8); a.pop('b0', 3.8); a.pop('x0', 4.2); a.pop('b1', 4.8); a.pop('x1', 5.2); a.pop('c0', 6.2); a.pop('y0', 6.6); a.fin('t', 6.8); a.pop('c1', 7.6); a.pop('y1', 8); a.fin('e', 9); }
    },
    {
      name: "Subqueries", h2: "A query inside a query",
      simple: "\"Which guests ordered something?\" Way one: write down all guest numbers from the bills, then look at the list. Way two: for each guest, look if at least one bill exists, and stop at the first.",
      tech: "A **subquery** can give one value, a list or a table. `IN` checks against a list. `EXISTS` only asks if **at least one** row is there. A **correlated** subquery uses a column of the outer row, so logically it runs once **per row**, but modern optimizers often turn it into a join. A **CTE** (`WITH big AS (...)`) gives a query a name, so long SQL can be read from top to bottom. A **recursive** CTE walks through a tree: all people under one manager, or all sub-categories.",
      say: "I use EXISTS when I only need to know if a match is there. CTEs make long queries readable, and a recursive CTE walks hierarchies such as an org chart.",
      draw: k => `
        ${k.code('c', -460, -305, ['SELECT name FROM guests g', 'WHERE EXISTS (', '  SELECT 1 FROM orders o', '  WHERE o.guest_id = g.id)'], 540, 26)}
        ${['Asha', 'Ravi', 'Sana'].map((s, i) => k.box('g' + i, 130, -300 + i * 72, 160, 58, k.in(210, -261 + i * 72, s, 's28'), k.C.lblue, 10) + (i === 1 ? k.no('o' + i, 350, -271 + i * 72, 24) : k.ok('o' + i, 350, -271 + i * 72, 24))).join('')}
        ${k.t('w', 270, -58, 'at least one order?', 's28 cd')}
        ${k.code('d', -460, -80, ['WITH RECURSIVE team AS (', '  SELECT id FROM emp WHERE id = 1', '  UNION ALL', '  SELECT e.id FROM emp e', '  JOIN team t ON e.boss = t.id)', 'SELECT * FROM team'], 540, 26)}
        ${[[290, 0], [190, 90], [390, 90], [140, 180], [240, 180]].map(([x, y], i) => k.node('n' + i, x, y, i + 1, 32, k.C.card, 28)).join('')}${[[290, 0, 190, 90], [290, 0, 390, 90], [190, 90, 140, 180], [190, 90, 240, 180]].map(([a, b, c, d], i) => k.line('l' + i, a, b + 32, c, d - 32, k.C.ink, 4)).join('')}
        ${k.t('e', 0, 290, 'WITH gives your steps a name', 's36 cg')}`,
      anim: a => { a.pop('c', 0.4); a.pop('g0 g1 g2', 1.2, 0.15); a.fin('w', 2.2); a.pop('o0', 2.6); a.pop('o1', 3.2); a.pop('o2', 3.8); a.dim('g1', 3.9); a.pop('d', 5); a.pop('n0', 5.8); a.fill('n0', 6, 'lgreen'); a.draw('l0 l1', 6.6, 0.3); a.pop('n1 n2', 6.9, 0.1); a.fill('n1 n2', 7.1, 'lgreen'); a.draw('l2 l3', 7.7, 0.3); a.pop('n3 n4', 8, 0.1); a.fill('n3 n4', 8.2, 'lgreen'); a.fin('e', 9.2); }
    },
    {
      name: "DELETE or TRUNCATE", h2: "DELETE, TRUNCATE and DROP",
      simple: "DELETE: cross out lines, one by one. TRUNCATE: tear out all pages at once and keep the empty book. DROP: burn the whole book.",
      tech: "`DELETE FROM orders WHERE ...` removes chosen rows, one by one, writes each to the log and runs triggers. `TRUNCATE` empties the whole table by freeing its pages: very fast, no `WHERE`. In PostgreSQL and SQL Server it can be rolled back, in **MySQL and Oracle not**, because there it **commits** at once. `DROP` removes the table itself. Groups of commands: **DDL** (`CREATE`, `ALTER`, `DROP`), **DML** (`INSERT`, `UPDATE`, `DELETE`), **DCL** (`GRANT`), **TCL** (`COMMIT`). Many teams use a **soft delete**: a `deleted_at` column.",
      say: "DELETE removes chosen rows and is logged row by row. TRUNCATE is DDL-like and empties the table fast. DROP removes the table and its structure.",
      draw: k => `
        ${['DELETE', 'TRUNCATE', 'DROP'].map((n, i) => { const x = -455 + i * 308; return k.box('b' + i, x, -310, 294, 340, k.in(x + 147, -262, n, 's38 m'), [k.C.lgreen, k.C.lamber, k.C.lterra][i]) + [0, 1, 2, 3].map(j => k.box('r' + i + j, x + 47, -230 + j * 48, 200, 38, '', k.C.card, 6)).join('') + k.t('d' + i, x + 147, 5, ['row by row', 'all rows, very fast', 'the table is gone'][i], 's28 ns'); }).join('')}
        ${k.box('w', -455, 65, 910, 85, k.in(-235, 119, 'DELETE FROM orders;', 's32 m') + k.in(200, 119, 'no WHERE? every row is gone', 's32 ct'), k.C.card, 14)}${k.no('x', 440, 65, 28)}
        ${k.t('t', 0, 215, 'soft delete: set deleted_at, keep the row', 's34 cg')}${k.t('e', 0, 285, 'first run it as a SELECT, then change it to DELETE', 's32')}`,
      anim: a => { a.pop('b0 b1 b2', 0.4, 0.2); a.pop('r00 r01 r02 r03 r10 r11 r12 r13 r20 r21 r22 r23', 1.2, 0.03); a.fin('d0', 2.2); a.out('r01', 2.5); a.out('r03', 3.1); a.fin('d1', 4.2); a.out('r10 r11 r12 r13', 4.5); a.fin('d2', 5.6); a.out('r20 r21 r22 r23', 5.9); a.dim('b2', 6, 0.35); a.pop('w', 7); a.pop('x', 7.5); a.fin('t', 8.4); a.fin('e', 9.3); }
    }
  ],
  qa: [
    ["Why can you not use a SELECT alias in WHERE?", "WHERE runs before SELECT, so the alias does not exist yet."],
    ["WHERE or HAVING?", "WHERE filters rows before grouping, HAVING filters groups after it."],
    ["COUNT(*) or COUNT(phone)?", "COUNT(*) counts rows. COUNT(phone) skips rows where the phone is NULL."],
    ["What is wrong with NOT IN when the list has a NULL?", "It returns no rows. Use NOT EXISTS."],
    ["DELETE or TRUNCATE?", "DELETE removes chosen rows one by one. TRUNCATE empties the whole table at once."]
  ]
});

BE.chapter({
  n: 3, title: "Joins and window functions", lines: ["Joins and", "windows"],
  topics: [["inner, left", "full, cross, self", "missing rows"], ["ROW_NUMBER", "RANK", "running total"]],
  example: "Running example: three guests and four orders",
  blurb: "Inner, left, full, cross and self joins, finding rows with no match, ROW_NUMBER, RANK, running totals and LAG.", lesson: "sql-for-interviews",
  covers: "inner join, left join, right join, full join, cross join, self join, anti join, join that multiplies rows, window functions, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, second highest salary, running total, LAG and LEAD",
  intro: "In almost every SQL round you get two tables and one question about people who did, or did not, do something. Then a question with \"top 2 of each group\". Both are here.",
  points: ["Which rows survive in each join", "How to find people without orders", "Why a sum is suddenly too big", "Top 2 in each group", "The second highest salary, the safe way"],
  scenes: [
    {
      name: "Inner and left", h2: "INNER JOIN and LEFT JOIN",
      simple: "Left list: guests. Right list: orders. INNER: show only guests who ordered. LEFT: show every guest, and leave the order empty if there is none.",
      tech: "A join puts rows together where the `ON` condition is true. `INNER JOIN` keeps only pairs that match. `LEFT JOIN` keeps **all rows of the left table** and fills the right side with `NULL` when nothing matches. A classic bug: `LEFT JOIN orders o ... WHERE o.city = 'Surat'` throws the NULL rows away again, so it becomes an inner join. Put the condition into the `ON` part. `RIGHT JOIN` is the same with the tables swapped, and most people just write a left join.",
      say: "INNER JOIN returns only matching rows, LEFT JOIN keeps all left rows with NULLs on the right. A filter on the right table must go into ON, otherwise the left join turns into an inner join.",
      draw: k => `
        ${['Asha', 'Ravi', 'Sana'].map((s, i) => k.box('g' + i, -455, -300 + i * 86, 170, 68, k.in(-370, -255 + i * 86, s, 's32'), k.C.lblue, 12)).join('')}
        ${[['tea', 0], ['samosa', 0], ['coffee', 2]].map(([s, g], i) => k.box('o' + i, -130, -300 + i * 86, 180, 68, k.in(-40, -255 + i * 86, s, 's32'), k.C.lamber, 12) + k.line('l' + i, -282, -266 + g * 86, -132, -266 + i * 86, k.C.green, 6)).join('')}
        ${k.box('i', 130, -315, 330, 190, k.in(295, -272, 'INNER', 's34') + ['Asha · tea', 'Asha · samosa', 'Sana · coffee'].map((s, i) => k.in(295, -228 + i * 40, s, 's28')).join(''), k.C.lgreen)}
        ${k.box('j', 130, -105, 330, 230, k.in(295, -62, 'LEFT', 's34') + ['Asha · tea', 'Asha · samosa', 'Ravi · NULL', 'Sana · coffee'].map((s, i) => k.in(295, -18 + i * 40, s, i === 2 ? 's28 ct' : 's28')).join(''), k.C.lgreen)}
        ${k.t('q', -200, 25, 'Ravi ordered nothing', 's32 ct')}
        ${k.box('w', -455, 165, 910, 70, k.in(0, 211, "LEFT JOIN ... WHERE o.city = 'Surat'  is an INNER JOIN", 's25 m'), k.C.lterra, 12)}${k.t('e', 0, 300, 'put that condition into ON', 's36 cg')}`,
      anim: a => { a.pop('g0 g1 g2', 0.4, 0.12); a.pop('o0 o1 o2', 1, 0.12); a.draw('l0', 1.8, 0.4); a.draw('l1', 2.2, 0.4); a.draw('l2', 2.6, 0.4); a.pop('i', 3.4); a.flash('g1', 4.6, 'terra', 3); a.fin('q', 4.7); a.pop('j', 5.6); a.pop('w', 7.4); a.fin('e', 8.6); }
    },
    {
      name: "Other joins", h2: "FULL, CROSS and SELF",
      simple: "FULL: nobody is left out, from both lists. CROSS: every shirt with every trouser. SELF: one list looks at itself, for example each worker and his boss, who is also in the list.",
      tech: "`FULL JOIN` keeps rows from **both** sides that have no partner. MySQL does not have it: use a left join `UNION` a right join. `CROSS JOIN` gives **every combination**: 3 rows and 4 rows make 12. It is useful for \"each product on each day\", and dangerous when you forget the condition. A **self join** uses one table twice with two names: `emp e JOIN emp b ON e.boss_id = b.id`. The classic question: who earns more than the boss? Just add `WHERE e.salary > b.salary`.",
      say: "A full join keeps unmatched rows from both sides, a cross join returns all combinations, and a self join is used for hierarchies, for example employees who earn more than their manager.",
      draw: k => `
        ${k.box('f', -460, -310, 300, 330, k.in(-310, -262, 'FULL', 's36') + [['Asha', 'tea'], ['Ravi', 'NULL'], ['NULL', 'cake']].map(([x, y], i) => k.in(-375, -195 + i * 60, x, x === 'NULL' ? 's30 ct' : 's30') + k.in(-245, -195 + i * 60, y, y === 'NULL' ? 's30 ct' : 's30')).join('') + k.in(-310, -15, 'nobody is lost', 's26 cd'), k.C.lblue)}
        ${k.box('c', -145, -310, 300, 330, k.in(5, -262, 'CROSS', 's36') + k.in(5, -15, '3 x 4 = 12 rows', 's26 cd'), k.C.lamber)}${Array.from({ length: 12 }, (_, i) => k.dot('d' + i, -70 + (i % 4) * 50, -200 + ((i / 4) | 0) * 60, k.C.amber, 15)).join('')}
        ${k.box('s', 170, -310, 290, 330, k.in(315, -262, 'SELF', 's36') + k.in(315, -15, 'worker and boss', 's26 cd'), k.C.lpurple)}${k.node('b', 315, -195, 'boss', 40, k.C.card, 26)}${k.node('w0', 240, -85, 'e', 32, k.C.card, 28)}${k.node('w1', 390, -85, 'e', 32, k.C.card, 28)}${k.line('m0', 257, -112, 292, -162, k.C.ink, 5)}${k.line('m1', 373, -112, 338, -162, k.C.ink, 5)}
        ${k.code('q', -400, 60, ['SELECT e.name FROM emp e', 'JOIN emp b ON e.boss_id = b.id', 'WHERE e.salary > b.salary'], 800, 32)}
        ${k.t('e', 0, 305, 'who earns more than the boss?', 's36 cg')}`,
      anim: a => { a.pop('f', 0.4); a.pop('c', 2); a.pop('d0 d1 d2 d3 d4 d5 d6 d7 d8 d9 d10 d11', 2.6, 0.08); a.pop('s', 4.4); a.pop('b', 4.9); a.pop('w0 w1', 5.2, 0.1); a.draw('m0 m1', 5.6, 0.3); a.pop('q', 6.8); a.fin('e', 8.2); }
    },
    {
      name: "Missing and double", h2: "Rows that are missing, rows that are double",
      simple: "\"Who never ordered?\" Take all guests, and keep those with an empty place on the right. And be careful: a guest with three orders appears three times. If you add up his wallet now, he looks three times as rich.",
      tech: "**Anti join**: `LEFT JOIN orders o ON ... WHERE o.id IS NULL`, or `NOT EXISTS`. Both find guests without orders. The other trap is **fan-out**: a one to many join **repeats** the left row for each match. `SUM(guest.wallet)` after such a join is too big. Fix: calculate the sum first in a subquery or CTE, and join after that. `SUM(DISTINCT ...)` looks like a fix but is wrong when two guests have the same amount. If a result is bigger than expected, look for a join on a column that is not unique.",
      say: "For rows without a match I use NOT EXISTS or a left join with IS NULL. For wrong totals I check join fan-out and pre-aggregate before joining.",
      draw: k => `
        ${k.t('h1', -235, -290, 'who never ordered?', 's34')}
        ${[['Asha', 'tea'], ['Ravi', 'NULL'], ['Sana', 'coffee']].map(([a, b], i) => k.box('r' + i, -455, -265 + i * 74, 430, 60, k.in(-350, -224 + i * 74, a, 's30') + k.in(-140, -224 + i * 74, b, b === 'NULL' ? 's30 ct' : 's30'), i === 1 ? k.C.lgreen : k.C.card, 10)).join('')}
        ${k.pill('p1', -240, -5, 'WHERE o.id IS NULL', k.C.focus, 30, true)}
        ${k.t('h2', 240, -290, 'the wallet of Asha: 100', 's34')}
        ${['tea', 'samosa', 'cake'].map((s, i) => k.box('w' + i, 30, -265 + i * 74, 430, 60, k.in(150, -224 + i * 74, 'Asha · ' + s, 's28') + k.in(360, -224 + i * 74, '100', 's30 m'), k.C.lamber, 10)).join('')}
        ${k.pill('p2', 240, -5, 'SUM = 300', k.C.lterra, 32, true)}${k.no('x', 370, -5, 26)}
        ${k.line('z', 0, -300, 0, 40, k.C.depth, 4)}
        ${[['orders', 'lamber'], ['sum per guest', 'focus'], ['then join', 'lgreen']].map(([s, c], i) => k.box('f' + i, -420 + i * 300, 85, 250, 90, k.in(-295 + i * 300, 140, s, 's32'), k.C[c]) + (i ? k.arrow('a' + i, -164 + (i - 1) * 300, 130, -126 + (i - 1) * 300, 130) : '')).join('')}
        ${k.t('e', 0, 255, 'total too big? look for a join that repeats rows', 's36 cg')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('r0 r1 r2', 0.8, 0.12); a.pop('p1', 2); a.dim('r0 r2', 2.6); a.bump('r1', 2.8); a.draw('z', 3.6, 0.3); a.fin('h2', 3.8); a.pop('w0 w1 w2', 4.2, 0.15); a.pop('p2', 5.4); a.pop('x', 5.9); a.pop('f0', 7); a.arr('a1', 7.4, 0.2); a.pop('f1', 7.6); a.arr('a2', 8, 0.2); a.pop('f2', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "Window functions", h2: "Window functions: look around, keep the row",
      simple: "GROUP BY makes one line out of the heap. A window function leaves every bill on the table, but writes a small note on each: \"you are number 2 in your heap\".",
      tech: "A **window function** calculates over a group of rows and **keeps every row**: `ROW_NUMBER() OVER (PARTITION BY city ORDER BY total DESC)`. `PARTITION BY` makes the groups, `ORDER BY` the order inside them. The famous question \"**top 2 in each city**\": give each row its number in a CTE, then `WHERE rn <= 2` outside. You need the outer query, because windows are calculated **after** `WHERE` and `HAVING`. Some databases (Snowflake, BigQuery, DuckDB) have `QUALIFY` for this.",
      say: "A window function does not collapse rows. For top N per group I use ROW_NUMBER with PARTITION BY in a CTE and filter on it outside, because window functions run after WHERE.",
      draw: k => {
        const R = [['Surat', 'Asha', 90], ['Surat', 'Ravi', 70], ['Surat', 'Om', 40], ['Pune', 'Sana', 80], ['Pune', 'Dev', 60], ['Pune', 'Lia', 30]];
        return R.map(([c, n, t], i) => { const y = -310 + i * 62 + (i > 2 ? 16 : 0); return k.box('r' + i, -455, y, 480, 52, k.in(-380, y + 36, c, 's27') + k.in(-230, y + 36, n, 's27') + k.in(-70, y + 36, t, 's27 m'), i < 3 ? k.C.lblue : k.C.lamber, 8) + k.pill('n' + i, 80, y + 26, i % 3 + 1, i % 3 < 2 ? k.C.lgreen : k.C.lterra, 28); }).join('') +
          k.t('h', 80, -330, 'rn', 's28 m ca') + k.box('i', 170, -290, 290, 130, k.in(315, -240, 'PARTITION BY city', 's25 m') + k.in(315, -192, 'makes the groups', 's26 cd'), k.C.card) + k.box('j', 170, -140, 290, 130, k.in(315, -90, 'ORDER BY total', 's25 m') + k.in(315, -42, 'order in the group', 's26 cd'), k.C.card) +
          k.code('c', -455, 105, ['WITH r AS (SELECT *, ROW_NUMBER() OVER (', '  PARTITION BY city ORDER BY total DESC) rn FROM s)', 'SELECT * FROM r WHERE rn <= 2'], 910, 28);
      },
      anim: a => { a.pop('r0 r1 r2 r3 r4 r5', 0.4, 0.08); a.pop('i', 1.6); a.flash('r0 r1 r2', 2.1, 'blue', 1); a.flash('r3 r4 r5', 2.7, 'amber', 1); a.pop('j', 3.6); a.fin('h', 4.4); a.pop('n0 n1 n2', 4.6, 0.15); a.pop('n3 n4 n5', 5.4, 0.15); a.pop('c', 6.6); a.hl('c', 2, 7.8, 28); a.dim('r2 n2 r5 n5', 8.4); }
    },
    {
      name: "Ranks", h2: "RANK, DENSE_RANK and the second salary",
      simple: "Two runners arrive together. ROW_NUMBER still says 1 and 2. RANK says 1, 1, 3. DENSE_RANK says 1, 1, 2.",
      tech: "`ROW_NUMBER` gives every row its own number, even in a tie, so a tie is decided by chance if you do not add a second sort column. `RANK` leaves a **gap** after a tie, `DENSE_RANK` does not. The famous **second highest salary**: `DENSE_RANK() ... = 2` also works when two people have the highest salary. Or without a window: `SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp)`. It returns `NULL` if there is no second one, which is often what the question wants.",
      say: "ROW_NUMBER is always unique, RANK leaves gaps after ties, DENSE_RANK does not. For the nth highest salary I use DENSE_RANK, because ties count as one place.",
      draw: k => `
        ${['salary', 'ROW_NUMBER', 'RANK', 'DENSE_RANK'].map((s, i) => k.t('h' + i, [-365, -130, 110, 335][i], -290, s, i ? 's27 m ca' : 's30')).join('')}
        ${[[90, 1, 1, 1], [90, 2, 1, 1], [70, 3, 3, 2], [50, 4, 4, 3]].map((r, y) => k.box('r' + y, -455, -265 + y * 82, 180, 68, k.in(-365, -220 + y * 82, r[0] + 'k', 's34 m'), k.C.card, 12) + [1, 2, 3].map(i => k.pill('c' + y + i, [0, -130, 110, 335][i], -231 + y * 82, r[i], [0, k.C.lblue, k.C.lamber, k.C.lgreen][i], 32)).join('')).join('')}
        ${k.t('g', 225, -63, 'gap', 's26 ct')}
        ${k.code('c', -455, 90, ['SELECT MAX(salary) FROM emp', 'WHERE salary < (SELECT MAX(salary) FROM emp)'], 910, 32)}
        ${k.t('e', 0, 285, 'second highest = DENSE_RANK 2, also with a tie at the top', 's34 cg')}`,
      anim: a => { a.fin('h0', 0.4); a.pop('r0 r1 r2 r3', 0.6, 0.12); a.fin('h1', 1.8); a.pop('c01 c11 c21 c31', 2, 0.12); a.fin('h2', 3.4); a.pop('c02 c12 c22 c32', 3.6, 0.12); a.fin('g', 4.6); a.fin('h3', 5.4); a.pop('c03 c13 c23 c33', 5.6, 0.12); a.flash('c23', 6.8, 'green', 3); a.pop('c', 7.4); a.fin('e', 8.8); }
    },
    {
      name: "Running total", h2: "Running total, yesterday and today",
      simple: "In the evening you write under each bill: \"until now we have 120\". And next to today's number you write yesterday's, to see if business is better.",
      tech: "`SUM(sales) OVER (ORDER BY day)` gives a **running total**: from the first row to this one. `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` gives a **7-day window**, for example a moving average. `LAG(sales)` reads the **previous** row, `LEAD` the next one: growth, days between two orders, or \"three days in a row\". Careful: with equal values in `ORDER BY`, the default frame (`RANGE`) adds them together in one step. Write `ROWS` to be sure. Before windows, people used a slow self join for all this.",
      say: "SUM OVER ORDER BY gives a running total, a ROWS frame gives a moving average, and LAG compares with the previous row, for example for day over day growth.",
      draw: k => {
        const S = [40, 60, 20, 80, 50], R = S.map((_, i) => S.slice(0, i + 1).reduce((a, b) => a + b, 0));
        return S.map((v, i) => { const x = -440 + i * 180; return k.box('b' + i, x, 0 - v * 2.4, 130, v * 2.4, '', k.C.lblue, 8) + k.t('v' + i, x + 65, -14 - v * 2.4, v, 's32') + k.t('d' + i, x + 65, 38, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i], 's28 cd') + k.pill('r' + i, x + 65, 90, R[i], k.C.lgreen, 32) + k.pill('g' + i, x + 65, 165, i ? (v - S[i - 1] > 0 ? '+' : '') + (v - S[i - 1]) : 'NULL', i && v > S[i - 1] ? k.C.lgreen : k.C.lterra, 30); }).join('') +
          k.t('t0', 0, -300, 'SUM(sales) OVER (ORDER BY day)', 's30 m cg') + k.t('t1', 0, -255, 'sales - LAG(sales) OVER (ORDER BY day)', 's30 m ca') + k.t('e', 0, 275, 'every row stays, and it knows its neighbours', 's36 cg');
      },
      anim: a => { a.pop('b0 b1 b2 b3 b4', 0.4, 0.1); a.fin('v0 v1 v2 v3 v4 d0 d1 d2 d3 d4', 1); a.fin('t0', 2); for (let i = 0; i < 5; i++) { a.flash('b' + i, 2.4 + i * 0.6, 'green', 1); a.pop('r' + i, 2.6 + i * 0.6); } a.fin('t1', 6); for (let i = 0; i < 5; i++) a.pop('g' + i, 6.4 + i * 0.4); a.fin('e', 9); }
    }
  ],
  qa: [
    ["INNER or LEFT JOIN?", "INNER keeps only matches. LEFT keeps every left row, with NULL where nothing matches."],
    ["How do you find guests without orders?", "NOT EXISTS, or LEFT JOIN with WHERE o.id IS NULL."],
    ["Why can a SUM be too big after a join?", "A one to many join repeats the left row. Sum first, then join."],
    ["Top 2 in each group?", "ROW_NUMBER with PARTITION BY in a CTE, then WHERE rn <= 2 outside."],
    ["RANK or DENSE_RANK for the second highest salary?", "DENSE_RANK, because it has no gap after a tie."]
  ]
});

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

BE.chapter({
  n: 5, title: "Fast queries and safe writes", lines: ["Fast queries,", "safe writes"],
  topics: [["EXPLAIN", "composite index", "index not used"], ["N+1, pages", "locks", "replicas, sharding"]],
  example: "Running example: a shop with 10 million orders",
  blurb: "Reading EXPLAIN, composite and covering indexes, when an index is ignored, N+1 and pagination, locks, and growing to many machines.", lesson: "indexing",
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
