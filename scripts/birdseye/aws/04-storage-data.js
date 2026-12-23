BE.chapter({
  n: 4, title: "Storage and databases", lines: ["Storage", "and databases"],
  topics: [["S3", "classes", "presigned URL"], ["EBS and EFS", "RDS", "DynamoDB", "cache"]],
  example: "Running example: photos, orders and carts in Billu's shop",
  blurb: "S3 classes, presigned uploads, EBS and EFS, RDS, DynamoDB keys and caching.", lesson: "s3",
  covers: "S3 and storage classes, presigned URLs and multipart upload, EBS, EFS, RDS Multi-AZ and read replicas, DynamoDB keys, ElastiCache",
  intro: "Different things need different places. A photo, an order and a shopping cart should not live in the same store. This chapter shows where each one belongs, and why.",
  points: ["S3 and its price classes", "Uploads that skip your server", "Disk, shared folder or object store", "RDS: standby and read copies", "DynamoDB keys and caching"],
  scenes: [
    {
      name: "S3", h2: "S3: a huge store with labels",
      simple: "You hand over a box with a label. Later you show the label and get the box back. You never ask which shelf it was on. Boxes you rarely need go to a cheaper room far away.",
      tech: "**S3** stores **objects** in **buckets**, found by a **key**. It is designed for **eleven nines** of durability, because copies are kept in at least three zones. Classes: **Standard** (often used), **Infrequent Access** (cheap to keep, pay per read) and **Glacier** (archive, minutes to hours). **Lifecycle rules** move old objects by themselves. **Versioning** protects against overwriting and deleting. Reads after a write are **strongly consistent**.",
      say: "I store files in S3 and keep only the key in the database. Lifecycle rules move old objects to cheaper classes, and versioning protects against mistakes.",
      draw: k => `
        ${k.sym('b', 'bucket', -330, -190, 170, 190, '')}${k.t('k', -210, -200, 'photos/chai.jpg', 's32 st m')}${k.t('k2', -210, -155, 'the key is the label', 's28 st cd')}
        ${[['Standard', 'used often', 210, k.C.lterra], ['Infrequent', 'once a month', 125, k.C.lamber], ['Glacier', 'archive', 45, k.C.lblue]].map(([n, d, h, c], i) => `<g id="s${k.i}_c${i}" class="pp" opacity="0"><rect class="bx" x="${-400 + i * 290}" y="${190 - h}" width="220" height="${h}" rx="16" fill="${c}" stroke="${k.C.ink}" stroke-width="4"/>${k.in(-290 + i * 290, 232, n, 's34')}${k.in(-290 + i * 290, 270, d, 's26 cd')}</g>`).join('')}
        ${k.t('p', 330, 30, 'price to keep 1 GB', 's26 cd')}
        ${k.sym('d', 'doc', -290, -70, 70, 86, '')}
        ${k.t('e', 0, 345, 'a lifecycle rule moves old files by itself', 's34 cg')}`,
      anim: a => { a.pop('b', 0.4); a.fin('k', 1); a.fin('k2', 1.4); a.pop('c0', 2.6); a.pop('c1', 3.2); a.pop('c2', 3.8); a.fin('p', 4.2); a.pop('d', 5); a.mv('d', 5.8, 290, 80, 0.9); a.mv('d', 7.2, 580, 160, 0.9); a.fin('e', 8.4); }
    },
    {
      name: "Presigned URL", h2: "Uploads that skip your server",
      simple: "The office gives you a pass that opens one locker for five minutes. You put your parcel there yourself. Nobody in the office has to carry it.",
      tech: "The browser asks your API for permission. The API checks the user and returns a **presigned URL**, which is a normal S3 link with a signature and an expiry time. The browser then sends the file **straight to S3**. For big files use **multipart upload**: parts go in parallel, and only failed parts are sent again. A single PUT is limited to **5 GB**. When the file arrives, an **S3 event** can start a Lambda to resize it.",
      say: "My API only authorises the upload and returns a presigned URL. The file goes straight to S3, with multipart for large files, so my servers never carry the bytes.",
      draw: k => `
        ${k.sym('l', 'laptop', -340, -60, 210, 133, 'browser')}${k.sym('s', 'server', 30, -250, 100, 140, '')}${k.t('st', 100, -240, 'your API', 's28 st')}${k.sym('b', 'bucket', 340, -40, 160, 180, 'S3')}
        ${k.arrow('a1', -260, -150, -35, -245)}${k.arrow('a2', -35, -200, -230, -115, k.C.green, 6)}${k.arrow('a3', -210, -40, 240, -40, k.C.green, 10, 32)}
        ${k.t('t1', -250, -230, '1. may I?', 's28 ca')}${k.t('t2', -20, -130, '2. a pass for 5 minutes', 's28 st cg')}${k.t('t3', 10, 10, '3. the file goes straight', 's28')}
        ${k.cells('p', ['1', '2', '3', '4', '5'], -200, 90, 80, { fs: 36, fill: k.C.lamber })}${k.no('x', 0, 200, 22)}${k.t('t4', 40, 210, 'send only part 3 again', 's28 st ct')}
        ${k.t('e', 0, 320, '200 GB, and your server carried nothing', 's34 cg')}`,
      anim: a => { a.pop('l', 0.4); a.pop('s', 0.8); a.fin('st', 0.9); a.pop('b', 1.2); a.arr('a1', 2, 0.6); a.fin('t1', 2.1); a.arr('a2', 3.3, 0.6); a.fin('t2', 3.5); a.arr('a3', 4.8, 1); a.fin('t3', 5); a.pop('p_*', 6.2, 0.15); a.fill('p_0 p_1 p_3 p_4', 7.3, 'lgreen'); a.fill('p_2', 7.3, 'lterra'); a.pop('x', 7.5); a.fin('t4', 7.8); a.fill('p_2', 8.9, 'lgreen'); a.bump('p_2', 8.9, 1.2); a.out('x', 8.9); a.fin('e', 9.6); }
    },
    {
      name: "EBS and EFS", h2: "Disk, shared folder or object store?",
      simple: "EBS is the hard disk inside your laptop. EFS is the shared folder of the office. S3 is a store you reach by link from anywhere.",
      tech: "**EBS** is block storage for one instance, in **one AZ**. Use it for boot disks and databases, and make **snapshots** for backup. **EFS** is a network file system that **many instances in several zones** can mount together, and it grows by itself. **S3** is object storage reached by API, the cheapest and most scalable. **Instance store** is a very fast local disk, but its data is **lost** when the instance stops.",
      say: "One server needs a disk: EBS. Many servers share files: EFS. For uploads, images and backups I prefer S3.",
      draw: k => `
        ${[-300, 0, 300].map((x, i) => k.box('b' + i, x - 135, -290, 270, 440, k.in(x, -240, ['EBS', 'EFS', 'S3'][i], 's46') + k.in(x, 115, ['one disk', 'shared folder', 'object store'][i], 's30 cd'), [k.C.lamber, k.C.lgreen, k.C.lblue][i], 24)).join('')}
        ${k.sym('e1', 'server', -300, -130, 80, 112, '')}${k.line('l0', -300, -70, -300, -20, k.C.ink, 6)}${k.sym('e2', 'db', -300, 25, 80, 90, '')}
        ${[-70, 0, 70].map((x, i) => k.sym('f' + i, 'server', x, -130, 58, 82, '') + k.line('m' + i, x, -85, 0, -20, k.C.ink, 5)).join('')}${k.sym('fd', 'doc', 0, 25, 72, 88, '')}
        ${k.sym('g1', 'cloud', 300, -140, 150, 88, '')}${k.line('l1', 300, -95, 300, -40, k.C.ink, 6)}${k.sym('g2', 'bucket', 300, 20, 90, 100, '')}
        ${['one server, one zone', 'many servers, many zones', 'anyone with a link'].map((s, i) => k.pill('p' + i, -300 + i * 300, 210, s, k.C.card, 21)).join('')}
        ${k.t('e', 0, 315, 'uploads on one disk? the other servers cannot see them', 's32 ct')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('e1', 0.9); a.draw('l0', 1.3, 0.3); a.pop('e2', 1.5); a.pop('p0', 2.1); a.pop('b1', 3); a.pop('f0 f1 f2', 3.5, 0.12); a.draw('m0 m1 m2', 4.1, 0.4); a.pop('fd', 4.4); a.pop('p1', 5); a.pop('b2', 5.9); a.pop('g1', 6.4); a.draw('l1', 6.8, 0.3); a.pop('g2', 7); a.pop('p2', 7.6); a.fin('e', 8.6); }
    },
    {
      name: "RDS", h2: "RDS: a standby is not a read copy",
      simple: "Multi-AZ is the spare tyre: you hope you never need it. Read replicas are extra cash counters: they serve customers every day.",
      tech: "**RDS** runs Postgres, MySQL and others, with backups and patching done for you. **Multi-AZ** keeps a **synchronous** standby in another zone and fails over by itself, usually within a minute or two. In the classic setup it serves no reads. **Read replicas** copy **asynchronously**, so they can lag, and they share the read load. **Aurora** keeps its storage in three zones, and its replicas can do both jobs. Neither replaces **backups**: a wrong DELETE is copied too.",
      say: "Multi-AZ is for availability, with a synchronous standby. Read replicas are for read traffic and can lag. I still need backups with point-in-time recovery.",
      draw: k => `
        ${k.sym('a', 'server', -370, -130, 90, 126, 'app')}${k.sym('p', 'db', -60, -130, 140, 156, 'primary')}${k.sym('s', 'db', 310, -240, 110, 122, 'standby')}${k.sym('r', 'db', 310, 30, 110, 122, 'read replica')}
        ${k.arrow('w', -300, -130, -145, -130, k.C.ink, 7)}${k.arrow('c1', 25, -160, 240, -230, k.C.green, 7)}${k.arrow('c2', 25, -95, 240, 10, k.C.focusD, 6)}
        ${k.t('t1', 100, -245, 'waits for the copy', 's26 cg')}${k.t('t2', 60, 40, 'a moment later', 's26 ca')}
        ${k.path('rd', 'M-370,10 C-300,170 80,190 235,70', k.C.blue, 7)}${k.t('t3', -170, 165, 'reads', 's28 cd')}
        ${k.no('x', -60, -130, 44)}${k.path('fo', 'M-330,-190 C-250,-340 80,-370 245,-275', k.C.green, 8)}${k.t('t4', -60, -355, 'failover', 's30 cg')}
        ${k.pill('p1', -220, 250, 'Multi-AZ: stay alive', k.C.lgreen, 30)}${k.pill('p2', 220, 250, 'replica: read more', k.C.lamber, 30)}
        ${k.t('e', 0, 340, 'and still keep backups', 's32 ct')}`,
      anim: a => { a.pop('a', 0.4); a.pop('p', 0.8); a.arr('w', 1.3, 0.5); a.pop('s', 2.2); a.arr('c1', 2.6, 0.6); a.fin('t1', 3); a.pop('r', 4); a.arr('c2', 4.4, 0.6); a.fin('t2', 4.8); a.draw('rd', 5.4, 0.8); a.fin('t3', 5.8); a.shake('p', 6.8); a.pop('x', 7.1); a.dim('w c1 t1', 7.3, 0.2); a.draw('fo', 7.7, 0.8); a.fin('t4', 8.1); a.bump('s', 8.5, 1.2); a.pop('p1', 9.2); a.pop('p2', 9.6); a.fin('e', 10.3); }
    },
    {
      name: "DynamoDB", h2: "DynamoDB: choose the key well",
      simple: "A post office sorts letters by postcode into many boxes. If everyone in the country had the same postcode, one box would overflow while the others stayed empty.",
      tech: "**DynamoDB** is a managed key-value and document store with very steady speed at any size. The **partition key** is hashed to choose where an item lives, so it needs **many different, evenly used values**. The optional **sort key** orders items inside a partition: `userId` + `orderDate` gives one user's orders by date. **Query** reads one partition and is cheap. **Scan** reads everything, so avoid it. A **GSI** supports another access pattern. There are no joins, so list your **queries first**.",
      say: "I start from the access patterns. A high-cardinality partition key avoids hot partitions, the sort key gives ordering, and a GSI serves other queries.",
      draw: k => `
        ${k.t('h1', -230, -325, 'key = status', 's34 ct')}${k.t('h2', 230, -325, 'key = userId', 's34 cg')}${k.line('v', 0, -350, 0, 130, k.C.depth, 4, true)}
        ${[0, 1, 2].map(i => k.box('a' + i, -420 + i * 135, -60, 120, 150, '', k.C.card, 14) + k.box('b' + i, 40 + i * 135, -60, 120, 150, '', k.C.card, 14)).join('')}
        ${[0, 1, 2, 3, 4, 5].map(i => k.dot('d' + i, -230, -270, k.C.terra, 17) + k.dot('e' + i, 235, -270, k.C.green, 17)).join('')}
        ${k.t('t1', -230, 130, 'one box is on fire', 's30 ct')}${k.t('t2', 235, 130, 'evenly spread', 's30 cg')}
        ${k.box('q', -400, 175, 800, 90, k.in(0, 230, 'userId = 42, sorted by orderDate', 's34 m'), k.C.lamber)}
        ${k.t('e', 0, 330, 'write down your queries first, then the keys', 's34')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('a0 a1 a2', 0.7, 0.1); for (let i = 0; i < 6; i++) a.fly('d' + i, [[-230, -270], [-395 + (i % 3) * 35, 65 - Math.floor(i / 3) * 40]], 1.4 + i * 0.3, 0.45, true); a.fill('a0', 3.4, 'lterra'); a.shake('a0', 3.5); a.fin('t1', 3.7);
        a.show('v', 4.4); a.fin('h2', 4.6); a.pop('b0 b1 b2', 4.8, 0.1); for (let i = 0; i < 6; i++) a.fly('e' + i, [[235, -270], [75 + (i % 3) * 135 + (i > 2 ? 45 : 0), 60]], 5.4 + i * 0.3, 0.45, true); a.fill('b0 b1 b2', 7.4, 'lgreen'); a.fin('t2', 7.6); a.pop('q', 8.4); a.fin('e', 9.3); }
    },
    {
      name: "Cache", h2: "ElastiCache: keep hot things close",
      simple: "The shopkeeper keeps the best-selling biscuit on the counter. He does not walk to the store room for each customer.",
      tech: "**ElastiCache** is managed **Valkey, Redis OSS or Memcached** in memory, with answers in about a millisecond or less. The usual pattern is **cache-aside**: look in the cache, on a miss read the database, then store the value with a **TTL**. When the data changes, **delete the key**. Valkey and Redis also suit **sessions**, rate limits and leaderboards. Plan for a cache that is empty or down, so that the database is not flooded.",
      say: "I use cache-aside with a TTL and delete the key on writes. Sessions and rate limits also live there, which keeps my app servers stateless.",
      draw: k => `
        ${k.sym('a', 'server', -340, -90, 110, 154, 'app')}${k.sym('c', 'cache', 0, -230, 190, 148, 'cache')}${k.sym('d', 'db', 330, -30, 130, 145, 'database')}
        ${k.arrow('m1', -270, -140, -105, -215)}${k.no('x', -190, -240, 24)}${k.arrow('m2', -270, -60, 250, -30, k.C.terra, 6)}${k.arrow('m3', 265, -90, 100, -190, k.C.green, 6)}
        ${k.t('t1', 0, 10, 'miss: 20 ms', 's30 ct')}${k.t('t3', 260, -190, 'store it', 's28 cg')}
        ${k.dot('h', -270, -140, k.C.green, 18)}${k.pill('t2', -170, 105, 'next time: under 1 ms', k.C.lgreen, 32)}
        ${['sessions', 'rate limits', 'top sellers'].map((s, i) => k.pill('p' + i, -260 + i * 260, 220, s, k.C.lamber, 32)).join('')}
        ${k.t('e', 0, 325, 'data changed? delete the key', 's34 cg')}`,
      anim: a => { a.pop('a', 0.4); a.pop('c', 0.8); a.pop('d', 1.2); a.arr('m1', 2, 0.5); a.pop('x', 2.6); a.arr('m2', 3.3, 0.8); a.fin('t1', 3.8); a.arr('m3', 4.8, 0.6); a.fin('t3', 5.1); a.out('x', 5.8); a.fly('h', [[-270, -140], [-60, -220], [-270, -140]], 6, 0.35); a.pop('t2', 6.8); a.pop('p0 p1 p2', 7.8, 0.2); a.fin('e', 9); }
    }
  ],
  qa: [
    ["How do users upload big files safely?", "With a presigned URL and multipart upload, straight to S3."],
    ["Multi-AZ or read replica for more read traffic?", "Read replica. Multi-AZ is for failover."],
    ["Can two servers in different zones share one EBS volume?", "Not normally. Use EFS or S3."],
    ["What makes a bad DynamoDB partition key?", "Few values or uneven use, such as status or today's date."],
    ["Do replicas replace backups?", "No. A wrong delete is copied to the replicas."]
  ]
});
