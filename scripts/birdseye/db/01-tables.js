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
