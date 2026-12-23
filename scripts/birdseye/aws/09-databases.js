BE.chapter({
  n: 9, title: "Databases up close", lines: ["Databases", "up close"],
  topics: [["which one", "standby", "Aurora"], ["capacity", "indexes", "moving"]],
  example: "Running example: the order book of 200 shops",
  blurb: "Eight databases and the one sentence for each, three kinds of standby, the six copies of Aurora, DynamoDB capacity with real numbers, indexes, and moving a database while the shop is open.", lesson: "rds",
  covers: "choosing between RDS, Aurora, DynamoDB, ElastiCache, Redshift, OpenSearch, Neptune, DocumentDB and Keyspaces, Multi-AZ instance and Multi-AZ cluster, failover times, read replicas, Aurora storage quorum, writer and reader endpoints, Aurora Serverless and Global Database, DynamoDB RCU and WCU, on-demand capacity, GSI and LSI, DAX, TTL, global tables, DMS with change data capture",
  intro: "In every system design round somebody asks: which database, and what happens when it breaks? This chapter gives you the numbers behind the answer.",
  points: ["Eight databases, one sentence each", "60 seconds or 35 seconds?", "Why Aurora keeps six copies", "160 or 80 units: a small calculation", "Move without closing the shop"],
  scenes: [
    {
      name: "Which one", h2: "Which database for which question?",
      simple: "You do not keep fish in the bookshelf and books in the fridge. First ask what you will look for, and how. Then the right cupboard is almost clear.",
      tech: "Rows that belong together, and joins: **RDS** or **Aurora**. A known key, huge load, steady speed: **DynamoDB**. Very hot data in memory: **ElastiCache**. Reports over years of data: **Redshift**, which stores columns. Words in a text and logs: **OpenSearch**. Relations over many steps (\"friends of friends\", fraud): **Neptune**, a graph database. You have code for **MongoDB**: **DocumentDB**. Code for **Cassandra**: **Keyspaces**. Big systems use **several**: orders in Aurora, sessions in ElastiCache, search in OpenSearch. One of them is the **source of truth**, and the others can be built again from it.",
      say: "I start from the access pattern: joins and transactions go to Aurora, key-based access at scale to DynamoDB, analytics to Redshift, search to OpenSearch, and I name one source of truth.",
      draw: k => [['joins and money', 'RDS, Aurora', 'lblue'], ['key, huge load', 'DynamoDB', 'lamber'], ['very hot, in memory', 'ElastiCache', 'lterra'], ['reports over years', 'Redshift', 'lpurple'], ['words in a text', 'OpenSearch', 'focus'], ['friends of friends', 'Neptune', 'lgreen'], ['code for MongoDB', 'DocumentDB', 'lblue'], ['code for Cassandra', 'Keyspaces', 'lblue']].map(([q, s, c], i) => { const x = -460 + (i % 2) * 470, y = -315 + (i >> 1) * 128; return k.box('s' + i, x, y, 450, 112, k.in(x + 225, y + 48, s, 's36') + k.in(x + 225, y + 90, q, 's29 cd'), k.C[c]); }).join('') + k.t('e', 0, 262, 'first the question, then the database', 's40 cg'),
      anim: a => { for (let i = 0; i < 8; i++) a.pop('s' + i, 0.4 + i * 0.95); a.fin('e', 8.8); }
    },
    {
      name: "Standby", h2: "Three kinds of second database",
      simple: "A second driver who only sits there and takes the wheel if the first one faints. Two second drivers who also carry bags meanwhile. And helpers who only carry bags and are sometimes a step behind.",
      tech: "**Multi-AZ instance**: one standby in another zone, each write waits for both. It takes no reads. Failover usually **60 to 120 seconds**. **Multi-AZ cluster** (MySQL, Postgres): **two** standbys that also answer reads, failover usually **under 35 seconds**. **Read replicas** (up to 15 for MySQL and Postgres): copied a little **later**, for read load, also in another region, and you can promote one by hand. The **DNS name** stays the same after a failover, so the app must only connect again. Keep the DNS time in the app short, or put **RDS Proxy** in front, which hides most of the break.",
      say: "Multi-AZ is for availability with synchronous replication, read replicas are for read scaling with lag. A Multi-AZ cluster gives readable standbys and faster failover, and RDS Proxy shortens the interruption.",
      draw: k => `
        ${[['Multi-AZ', 'lblue'], ['Multi-AZ cluster', 'lgreen'], ['read replicas', 'lamber']].map(([n, c], i) => k.box('b' + i, -460 + i * 310, -315, 296, 400, k.in(-312 + i * 310, -270, n, 's34'), k.C[c])).join('')}
        ${[0, 1, 2].map(i => k.sym('m' + i, 'db', -312 + i * 310, -196, 84, 84, '')).join('')}
        ${k.sym('s0', 'db', -312, -52, 72, 72, '')}${k.arrow('w0', -312, -148, -312, -98, k.C.green)}
        ${k.sym('s1', 'db', -60, -52, 72, 72, '')}${k.sym('s2', 'db', 60, -52, 72, 72, '')}${k.arrow('w1', -14, -148, -48, -98, k.C.green)}${k.arrow('w2', 14, -148, 48, -98, k.C.green)}
        ${k.sym('r0', 'db', 220, -52, 60, 60, '')}${k.sym('r1', 'db', 308, -52, 60, 60, '')}${k.sym('r2', 'db', 396, -52, 60, 60, '')}${k.arrow('w3', 290, -148, 236, -96, k.C.terra)}${k.arrow('w4', 308, -148, 308, -96, k.C.terra)}${k.arrow('w5', 326, -148, 380, -96, k.C.terra)}
        ${[['no reads', 's28 ct'], ['both answer reads', 's28 cg'], ['a little behind', 's28 ct']].map(([t, c], i) => k.t('t' + i, -312 + i * 310, 14, t, c + ' ns')).join('')}${[['60 to 120 s', 's33'], ['under 35 s', 's33 cg'], ['you promote', 's33']].map(([t, c], i) => k.t('u' + i, -312 + i * 310, 62, t, c + ' ns')).join('')}
        ${k.box('d', -460, 110, 920, 84, k.in(0, 163, 'the name stays the same: the app only connects again', 's33'), k.C.focus, 14)}
        ${k.t('q', 0, 240, 'safe from a broken zone, or fast for many readers?', 's32')}${k.t('e', 0, 308, 'a standby is not a backup', 's40 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('m0', 0.7); a.arr('w0', 1.1, 0.3); a.pop('s0', 1.4); a.fin('t0', 1.8); a.fin('u0', 2.2); a.pop('b1', 3.2); a.pop('m1', 3.5); a.arr('w1 w2', 3.9, 0.3); a.pop('s1 s2', 4.2); a.fin('t1', 4.6); a.fin('u1', 5); a.pop('b2', 6); a.pop('m2', 6.3); a.arr('w3 w4 w5', 6.7, 0.3); a.pop('r0 r1 r2', 7, 0.1); a.fin('t2', 7.5); a.fin('u2', 7.9); a.pop('d', 8.8); a.fin('q', 9.5); a.fin('e', 10.4); }
    },
    {
      name: "Aurora", h2: "Aurora: many cooks, one pantry",
      simple: "Usually each cook has his own pantry and copies it from the first cook. In this house all cooks use one big pantry. It keeps everything six times, in three buildings.",
      tech: "**Aurora** separates the computers from the storage. The storage keeps **six copies in three zones**, repairs itself and grows alone, up to 256 TiB. A write counts when **4 of 6** say yes, a read needs **3 of 6**. So a whole zone may fail and you can still **write**; a zone plus one more copy, and you can still **read**. Up to **15 readers** share the same storage, so they are only milliseconds behind, and one of them takes over in usually under 30 seconds. **Writer endpoint** for writes, **reader endpoint** for reads. **Serverless** grows and shrinks with the load. **Global Database** copies to other regions, usually in less than a second.",
      say: "Aurora decouples compute from a shared, six-way replicated volume with a 4 of 6 write quorum. Replicas have very low lag and double as failover targets, and Global Database covers another region.",
      draw: k => `
        ${k.box('w', -460, -310, 240, 96, k.in(-340, -268, 'writer', 's34') + k.in(-340, -232, 'one', 's25 cd'), k.C.focus)}${[0, 1, 2].map(i => k.box('r' + i, -200 + i * 222, -310, 212, 96, k.in(-94 + i * 222, -268, 'reader', 's34') + k.in(-94 + i * 222, -232, i === 2 ? 'up to 15' : ' ', 's25 cd'), k.C.lblue)).join('')}
        ${k.arrow('a0', -340, -206, -340, -142, k.C.terra, 6)}${[0, 1, 2].map(i => k.arrow('b' + i, -94 + i * 222, -142, -94 + i * 222, -206, k.C.green)).join('')}
        ${k.box('v', -460, -132, 920, 180, '', k.C.lgreen)}${[0, 1, 2].map(z => k.box('z' + z, -440 + z * 302, -112, 286, 140, k.in(-297 + z * 302, -78, 'zone ' + 'ABC'[z], 's27 cd'), k.C.card)).join('')}${[0, 1, 2, 3, 4, 5].map(i => k.sym('c' + i, 'db', -355 + (i >> 1) * 302 + (i % 2) * 116, -22, 62, 62, '')).join('')}
        ${k.no('x0', -355, -22, 24)}${k.no('x1', -239, -22, 24)}${k.no('x2', -53, -22, 24)}
        ${k.box('p0', -460, 72, 450, 92, k.in(-235, 110, 'one zone gone: 4 left', 's32') + k.in(-235, 147, 'write and read', 's27 cg'), k.C.lgreen)}${k.box('p1', 10, 72, 450, 92, k.in(235, 110, 'and one more: 3 left', 's32') + k.in(235, 147, 'read only', 's27 ct'), k.C.lamber)}
        ${k.t('q', 0, 218, 'write: 4 of 6   ·   read: 3 of 6', 's36')}${k.t('e', 0, 298, 'one pantry for all the cooks', 's40 cg')}`,
      anim: a => { a.pop('v', 0.4); a.pop('z0 z1 z2', 0.7, 0.15); a.pop('c0 c1 c2 c3 c4 c5', 1.2, 0.1); a.pop('w', 2.4); a.arr('a0', 2.8, 0.3); a.pop('r0 r1 r2', 3.6, 0.15); a.arr('b0 b1 b2', 4.2, 0.3); a.fin('q', 5.2); a.pop('x0 x1', 6.2, 0.1); a.pop('p0', 6.7); a.pop('x2', 7.8); a.pop('p1', 8.2); a.fin('e', 9.6); }
    },
    {
      name: "Capacity", h2: "DynamoDB: count the boxes",
      simple: "The lift takes boxes of 4 kilos. A parcel of 6 kilos needs two boxes, because half a box does not exist. If you accept a parcel that may be one minute old, two of them go for the price of one.",
      tech: "One **read unit** (RCU) is one **strongly consistent** read per second of up to **4 KB**, or **two** eventually consistent ones. One **write unit** (WCU) is one write per second of up to **1 KB**. Always **round up** per item. 80 reads per second of 6 KB: 6 / 4 is 2 units, so 160. Eventually consistent: 80. 40 writes of 1.5 KB: 2 units each, so 80. A transaction costs double. **On-demand** mode: pay per request, no planning, good for new or jumpy load. **Provisioned** with auto scaling: cheaper for steady load. One **partition** gives at most 3,000 read and 1,000 write units, so a bad key becomes a **hot partition**.",
      say: "I round item size up to 4 KB for reads and 1 KB for writes, and halve reads if eventual consistency is fine. On-demand for unpredictable traffic, provisioned with auto scaling for steady traffic.",
      draw: k => `
        ${k.t('h0', -235, -282, '80 reads per second, 6 KB', 's32')}${k.box('a0', -400, -255, 150, 84, k.in(-325, -203, '4 KB', 's30 m'), k.C.lblue, 8)}${k.box('a1', -240, -255, 75, 84, k.in(-202, -203, '2', 's30 m'), k.C.lblue, 8)}${k.ring('a2', -240, -255, 150, 84, k.C.depth, 4)}
        ${k.t('m0', -235, -122, '2 units × 80 = 160', 's36 cg')}${k.t('m1', -235, -78, 'a little old is fine: 80', 's30 cd')}
        ${k.t('h1', 235, -282, '40 writes per second, 1.5 KB', 's32')}${k.box('b0', 100, -255, 120, 84, k.in(160, -203, '1 KB', 's30 m'), k.C.lamber, 8)}${k.box('b1', 230, -255, 60, 84, k.in(260, -203, '.5', 's28 m'), k.C.lamber, 8)}${k.ring('b2', 230, -255, 120, 84, k.C.depth, 4)}
        ${k.t('m2', 235, -122, '2 units × 40 = 80', 's36 cg')}${k.t('m3', 235, -78, 'always round up', 's30 cd')}
        ${k.box('o', -460, -45, 450, 110, k.in(-235, 0, 'on-demand', 's36') + k.in(-235, 42, 'new or jumpy load', 's28 cd'), k.C.lpurple)}${k.box('p', 10, -45, 450, 110, k.in(235, 0, 'provisioned', 's36') + k.in(235, 42, 'steady load, cheaper', 's28 cd'), k.C.lgreen)}
        ${k.t('q', 0, 118, 'one partition: 3,000 read, 1,000 write units', 's32')}
        ${[['shop 1', 420, 'lterra'], ['shop 2', 90, 'lgreen'], ['shop 3', 60, 'lgreen']].map(([n, w, c], i) => k.t('n' + i, -390, 166 + i * 38, n, 's26') + k.box('g' + i, -320, 144 + i * 38, w, 28, '', k.C[c], 5)).join('')}${k.t('g', 285, 170, 'hot partition', 's32 ct')}${k.t('gg', 285, 208, 'choose a better key', 's28 cg')}
        ${k.t('e', 0, 310, 'half a box does not exist', 's38 cg')}`,
      anim: a => { a.fin('h0', 0.4); a.draw('a2', 0.8, 0.3); a.pop('a0', 1); a.pop('a1', 1.4); a.fin('m0', 2.2); a.fin('m1', 3); a.fin('h1', 4); a.draw('b2', 4.4, 0.3); a.pop('b0', 4.6); a.pop('b1', 5); a.fin('m2', 5.7); a.fin('m3', 6.3); a.pop('o', 7.1); a.pop('p', 7.7); a.fin('q', 8.5); a.fin('n0 n1 n2', 9); a.pop('g0 g1 g2', 9.2, 0.3); a.fin('g gg', 10); a.fin('e', 10.8); }
    },
    {
      name: "Indexes", h2: "A second order for the same book",
      simple: "The guest book is sorted by guest. \"Show me all open orders\" would mean reading every page. So a helper keeps a second book, sorted by status. It is a moment behind the first one.",
      tech: "The table has the key `customer` + `date`. For \"all open orders\" you need a **global secondary index** (GSI): another partition key, its own capacity, can be added **at any time**, and is always **eventually consistent**. A **local secondary index** (LSI) keeps the same partition key with another sort key. It must be made **with the table**, but it can read strongly. Trick: a **sparse** index holds only items that have the attribute, so only open orders are in it. More helpers: **DAX**, a cache in front, answers in microseconds. **TTL** deletes old items for free. **Global tables** allow writes in several regions; by default the last write wins.",
      say: "I add a GSI for each extra access pattern and accept eventual consistency there. LSIs must be created with the table. Sparse indexes keep small sets, such as open orders, cheap to query.",
      draw: k => `
        ${k.box('t', -460, -310, 430, 270, k.in(-245, -268, 'table: by customer', 's31') + ['asha   packed', 'meena  open', 'ravi   packed', 'zoya   open'].map((r, i) => k.in(-245, -218 + i * 48, r, 's30 m')).join(''), k.C.card)}
        ${k.arrow('a', -22, -175, 42, -175, k.C.green, 6)}${k.t('at', 10, -205, 'copy', 's25 cd')}
        ${k.box('g', 50, -310, 410, 270, k.in(255, -268, 'GSI: by status', 's31'), k.C.lgreen)}${k.box('g0', 80, -235, 350, 60, k.in(255, -195, 'open  meena', 's30 m'), k.C.card, 8)}${k.box('g1', 80, -160, 350, 60, k.in(255, -120, 'open  zoya', 's30 m'), k.C.card, 8)}${k.t('gt', 255, -62, 'only open orders', 's27 cg ns')}
        ${[['GSI', 'another key, any time', 'a moment behind', 'lgreen'], ['LSI', 'same key, other order', 'only with a new table', 'lamber']].map(([n, x, y, c], i) => k.box('k' + i, -460 + i * 470, -10, 450, 130, k.in(-235 + i * 470, 32, n, 's36 m') + k.in(-235 + i * 470, 70, x, 's28') + k.in(-235 + i * 470, 104, y, 's26 cd'), k.C[c])).join('')}
        ${[['DAX', 'microseconds'], ['TTL', 'deletes old items'], ['global tables', 'write in 2 regions']].map(([n, d], i) => k.box('h' + i, -460 + i * 310, 145, 296, 96, k.in(-312 + i * 310, 186, n, 's32') + k.in(-312 + i * 310, 223, d, 's26 cd'), k.C.lblue)).join('')}
        ${k.t('e', 0, 308, 'one index for each new question', 's40 cg')}`,
      anim: a => { a.pop('t', 0.4); a.arr('a', 2, 0.4); a.fin('at', 2.2); a.pop('g', 2.5); a.pop('g0', 3); a.pop('g1', 3.4); a.fin('gt', 3.9); a.pop('k0', 5); a.pop('k1', 5.8); a.pop('h0 h1 h2', 7, 0.5); a.fin('e', 9.2); }
    },
    {
      name: "Moving", h2: "Move the database while the shop is open",
      simple: "First you carry the old books to the new shop. Meanwhile a boy writes down each new line and brings it after them. When both books are equal, you change the sign on the door.",
      tech: "**DMS** (Database Migration Service) does it in two parts: **full load** copies all rows, and **change data capture** (CDC) reads the transaction log and brings each new change after it. When the delay is near zero, you stop writes for a minute, check the counts, and point the app to the new database. The same kind of database (Postgres to Aurora Postgres) is easy. A different one (Oracle to Postgres) first needs the **Schema Conversion Tool** for tables and procedures. Keep the old one for some days as a way **back**. For files, not databases: **DataSync**. For whole servers: **Application Migration Service**.",
      say: "I use DMS with full load plus change data capture, SCT when the engine changes, validate row counts, cut over in a short window, and keep a rollback path.",
      draw: k => `
        ${k.sym('o', 'db', -370, -210, 130, 130, 'old: Oracle', 's30')}${k.sym('n', 'db', 370, -210, 130, 130, 'new: Aurora', 's30')}${k.box('m', -90, -265, 180, 110, k.in(0, -198, 'DMS', 's38'), k.C.focus)}
        ${k.arrow('a0', -292, -235, -100, -235, k.C.blue, 6)}${k.arrow('a1', 100, -235, 292, -235, k.C.blue, 6)}${k.t('l0', -195, -258, 'all rows', 's27 cd')}${k.arrow('b0', -292, -180, -100, -180, k.C.green, 6)}${k.arrow('b1', 100, -180, 292, -180, k.C.green, 6)}${k.t('l1', -195, -138, 'each change', 's27 cg')}${k.dot('d0', -300, -180, k.C.green, 13)}${k.dot('d1', -300, -180, k.C.green, 13)}
        ${k.box('s', -210, -100, 420, 68, k.in(0, -57, 'other kind of database? SCT first', 's25'), k.C.lpurple, 34)}
        ${k.line('ax', -460, 60, 460, 60, k.C.ink, 5)}${[['full load', -390, 'blue'], ['catch up', -130, 'green'], ['stop writes', 130, 'terra'], ['open again', 390, 'green']].map(([t, x, c], i) => k.dot('p' + i, x, 60, k.C[c], 16) + k.t('q' + i, x, 20, t, 's28')).join('')}${k.t('q5', 130, 112, 'a minute', 's26 ct')}
        ${[['files', 'DataSync', 'lblue'], ['whole servers', 'Application Migration', 'lblue'], ['the old one', 'keep it for some days', 'lamber']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 135, 296, 100, k.in(-312 + i * 310, 178, n, 's31') + k.in(-312 + i * 310, 216, d, 's26 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 308, 'closed for a minute, not for a weekend', 's38 cg')}`,
      anim: a => { a.pop('o', 0.4); a.pop('n', 0.8); a.pop('m', 1.2); a.arr('a0', 1.8, 0.3); a.arr('a1', 2.1, 0.3); a.fin('l0', 2.2); a.arr('b0', 3.2, 0.3); a.arr('b1', 3.5, 0.3); a.fin('l1', 3.6); a.fly('d0', [[-300, -180], [300, -180]], 4, 1.1); a.fly('d1', [[-300, -180], [300, -180]], 4.5, 1.1); a.pop('s', 5.8); a.draw('ax', 6.6, 0.4); for (let i = 0; i < 4; i++) { a.pop('p' + i, 6.9 + i * 0.6); a.fin('q' + i, 7 + i * 0.6); } a.fin('q5', 8.3); a.pop('k0 k1 k2', 9.2, 0.3); a.fin('e', 10.6); }
    }
  ],
  qa: [
    ["Does a Multi-AZ standby answer reads?", "In the classic setup no. In a Multi-AZ cluster the two standbys do."],
    ["How many of the six copies must confirm a write in Aurora?", "Four. For a read three are enough."],
    ["80 strongly consistent reads per second of 6 KB. How many RCU?", "160. Each item needs 2 units."],
    ["GSI or LSI: which can you add later?", "Only a GSI. An LSI is made together with the table."],
    ["How do you move a live database with little downtime?", "DMS with full load and change data capture, then a short switch."]
  ]
});
