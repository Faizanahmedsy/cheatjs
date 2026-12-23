BE.chapter({
  n: 11, title: "When a whole region is gone", lines: ["When a whole", "region is gone"],
  topics: [["RPO and RTO", "four plans", "pilot light"], ["the switch", "safe backups", "nines"]],
  example: "Running example: 10:00 in the morning, the main region does not answer",
  blurb: "RPO and RTO on a clock, the four recovery plans and their price, what runs in a pilot light and a warm standby, the switch with Route 53, backups that nobody can delete, and how to count nines.", lesson: "backup",
  covers: "disaster recovery on AWS, RPO and RTO, backup and restore, pilot light, warm standby, multi-site active-active, Route 53 failover routing and health checks, Aurora Global Database, S3 Cross-Region Replication, S3 versioning and Object Lock, AWS Backup and Vault Lock, availability in series and in parallel",
  intro: "The exam loves this chapter, and so does every bank. Two questions decide everything: how much may we lose, and how long may we be closed? The answer has a price.",
  points: ["Two numbers that decide everything", "Four plans from cheap to instant", "What is on and what is off", "How long the switch really takes", "Why three times 99.9 is not 99.9"],
  scenes: [
    {
      name: "RPO and RTO", h2: "How much is lost, how long are we closed?",
      simple: "You write your diary each night. The bag with it is stolen in the morning. The pages since last night are gone: that is the first number. Buying a new bag takes until noon: that is the second.",
      tech: "**RPO** (recovery point objective): how much **data** may be lost, measured in time, back to the last copy. **RTO** (recovery time objective): how long the **service** may be down. Both are wishes of the business, not of the technicians, and each kind of data can have its own: orders five minutes, holiday photos one day. A backup every night gives an RPO of up to **24 hours**. Asynchronous copies give seconds. **Zero** loss needs a synchronous copy, which works between zones, but is slow between regions. Smaller numbers cost more, so always ask first: what does one hour closed cost us?",
      say: "RPO is the maximum acceptable data loss, RTO the maximum acceptable downtime. I ask the business for both per system, then pick the cheapest strategy that meets them.",
      draw: k => `
        ${k.line('ax', -440, -150, 440, -150, k.C.ink, 7)}
        ${[['02:00', -380, 'green', 'last copy'], ['10:00', 40, 'terra', 'it breaks'], ['13:00', 370, 'green', 'open again']].map(([t, x, c, w], i) => k.dot('p' + i, x, -150, k.C[c], 20) + k.t('t' + i, x, -200, t, 's40 m') + k.t('w' + i, x, -252, w, 's30 cd')).join('')}
        ${k.box('l', -380, -110, 410, 88, k.in(-175, -53, '8 hours of orders lost', 's34'), k.C.lterra, 10)}${k.box('d', 50, -110, 320, 88, k.in(210, -53, '3 hours closed', 's34'), k.C.lamber, 10)}
        ${k.t('lt', -175, 28, 'RPO: how much may be lost?', 's34 ct')}${k.t('dt', 215, 72, 'RTO: how long may we be closed?', 's32')}
        ${[['a copy each night', 'up to 24 hours', 'lterra'], ['a copy that follows', 'seconds', 'lamber'], ['written in both at once', 'zero', 'lgreen']].map(([n, v, c], i) => k.box('k' + i, -460 + i * 310, 110, 296, 116, k.in(-312 + i * 310, 156, n, 's27') + k.in(-312 + i * 310, 202, v, 's33'), k.C[c])).join('')}
        ${k.t('e', 0, 302, 'the shop owner decides both numbers', 's40 cg')}`,
      anim: a => { a.draw('ax', 0.3, 0.6); a.pop('p0', 1); a.fin('t0 w0', 1.1); a.pop('p1', 2); a.fin('t1 w1', 2.1); a.shake('p1', 2.4); a.pop('p2', 3.4); a.fin('t2 w2', 3.5); a.pop('l', 4.4); a.fin('lt', 5); a.pop('d', 6); a.fin('dt', 6.6); a.pop('k0', 7.6); a.pop('k1', 8.2); a.pop('k2', 8.8); a.fin('e', 9.9); }
    },
    {
      name: "Four plans", h2: "Four plans, from cheap to instant",
      simple: "Your shop burns down. Do you have the recipe in a bank box? A small stove that is always warm? A second small shop? Or two full shops that sell every day?",
      tech: "**Backup and restore**: only copies in another region. After the disaster you build everything new from code (CloudFormation). Hours, very cheap. **Pilot light**: the **database** runs and follows, the servers are switched off. Tens of minutes. **Warm standby**: a **small** but complete copy runs all the time and only has to grow. Minutes. **Multi-site active-active**: both regions serve customers now. Seconds, the most expensive, and hard, because data is written in two places. For the exam read the numbers in the question and take the **cheapest** plan that still fits. Several zones in one region protect against a broken building, not a broken region.",
      say: "Backup and restore for hours, pilot light for tens of minutes, warm standby for minutes, active-active for near zero. I choose the cheapest one that meets the RTO and RPO.",
      draw: k => `
        ${[['backup', 'only copies', 'hours', 60, 'lblue'], ['pilot light', 'database runs', '10 to 60 min', 120, 'lgreen'], ['warm standby', 'small, complete', 'minutes', 210, 'lamber'], ['active-active', 'both sell', 'seconds', 330, 'lterra']].map(([n, w, t, h, c], i) => k.box('b' + i, -460 + i * 235, 60 - h, 215, h, '', k.C[c]) + k.t('n' + i, -352 + i * 235, 102, n, 's30') + k.t('w' + i, -352 + i * 235, 138, w, 's26 cd') + k.t('t' + i, -352 + i * 235, 182, t, 's32 cg')).join('')}
        ${k.t('c', -300, -275, 'what it costs', 's34 ct')}${k.arrow('ca', -330, -205, -60, -270, k.C.terra, 6)}
        ${k.t('q', 0, 245, 'take the cheapest one that is fast enough', 's34')}${k.t('e', 0, 312, 'fast is expensive', 's42 cg')}`,
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('b' + i, 0.5 + i * 1.5); a.fin('n' + i, 0.8 + i * 1.5); a.fin('w' + i, 1.1 + i * 1.5); a.fin('t' + i, 1.5 + i * 1.5); } a.fin('c', 7); a.arr('ca', 7.2, 0.5); a.fin('q', 8.3); a.fin('e', 9.3); }
    },
    {
      name: "What runs", h2: "Pilot light or warm standby: what is on?",
      simple: "In the first house only the little flame of the boiler burns. To shower you must first heat the water. In the second house a small shower already runs. You only open the tap wider.",
      tech: "In both the **data** must already be there: **Aurora Global Database** (usually under a second behind), an RDS **cross-region read replica**, **DynamoDB global tables**, and **S3 Cross-Region Replication** (it copies only **new** objects; older ones need a batch job). **Pilot light**: no server runs, the Auto Scaling group stands at **0**, images (AMI, containers) are already copied. **Warm standby**: 2 servers instead of 20, a real request works at any moment, so you can test it each day. Do not forget the small things: **secrets**, **KMS keys**, certificates and **service quotas** must exist in the second region too.",
      say: "Pilot light keeps the data layer live and compute at zero. Warm standby runs a scaled-down full stack. Both need images, secrets, keys, certificates and quotas ready in the second region.",
      draw: k => `
        ${[['main region', -460, 'lblue'], ['pilot light', -150, 'lgreen'], ['warm standby', 160, 'lamber']].map(([n, x, c], i) => k.box('b' + i, x, -315, 300, 400, k.in(x + 150, -272, n, 's34'), k.C[c])).join('')}
        ${Array.from({ length: 6 }, (_, i) => k.sym('m' + i, 'server', -390 + (i % 3) * 80, -190 + (i > 2 ? 90 : 0), 54, 72, '')).join('')}${k.sym('d0', 'db', -310, 25, 90, 90, '')}
        ${[0, 1, 2].map(i => k.ring('o' + i, -107 + i * 80, -226, 54, 72, k.C.depth, 4)).join('')}${k.t('ot', 0, -110, 'servers: 0', 's30 ct ns')}${k.sym('d1', 'db', 0, 25, 90, 90, '')}
        ${k.sym('s0', 'server', 270, -190, 54, 72, '')}${k.sym('s1', 'server', 350, -190, 54, 72, '')}${k.t('st', 310, -110, 'servers: 2', 's30 cg ns')}${k.sym('d2', 'db', 310, 25, 90, 90, '')}
        ${k.arrow('r0', -255, 25, -55, 25, k.C.green, 6)}${k.path('r1', 'M-262 58 C -150 140, 170 140, 256 62', k.C.green, 6)}
        ${k.t('rt', 0, 150, 'the data follows all the time', 's32 cg')}
        ${k.box('f', -460, 170, 920, 76, k.in(0, 219, 'copy these too: images, secrets, keys, certificates, limits', 's32'), k.C.lpurple, 14)}
        ${k.t('e', 0, 312, 'the data first, the servers can come later', 's38 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('m0 m1 m2 m3 m4 m5', 0.7, 0.08); a.pop('d0', 1.4); a.pop('b1', 2.4); a.draw('o0 o1 o2', 2.8, 0.3); a.fin('ot', 3.2); a.pop('d1', 3.6); a.arr('r0', 4, 0.4); a.pop('b2', 5); a.pop('s0 s1', 5.4, 0.1); a.fin('st', 5.7); a.pop('d2', 6); a.draw('r1', 6.4, 0.5); a.fin('rt', 7.1); a.pop('f', 8); a.fin('e', 9.3); }
    },
    {
      name: "The switch", h2: "The switch: how long does it really take?",
      simple: "A boy knocks at the shop door every 30 seconds. After three times without an answer he changes the sign at the corner. But people who read the old sign a moment ago still walk the wrong way.",
      tech: "A **Route 53 health check** asks every **30 seconds** (or 10, for more money). After **3** misses it says unhealthy, and the **failover** record gives out the second address. Then clients still use the old answer until the **TTL** ends. So 3 × 30 + 60 = **150 seconds**. With 10 second checks: 90. **Global Accelerator** needs no DNS change and is quicker. Before the switch: is the second database **promoted** to writer? Does it have all the rows? Is there enough capacity? Many companies let a person press the button, because a **false alarm** is also a disaster. **Practise** it each quarter. A plan that nobody has tried is only a wish.",
      say: "Failover time is detection plus DNS TTL: three missed 30 second checks plus a 60 second TTL is about two and a half minutes. I promote the database first and rehearse the failover regularly.",
      draw: k => `
        ${k.sym('u', 'user', -410, -190, 70, 86, 'guest', 's28')}${k.box('r', -250, -245, 210, 110, k.in(-145, -178, 'Route 53', 's34'), k.C.focus)}${k.arrow('a', -365, -190, -260, -190)}
        ${k.box('m', 130, -315, 330, 100, k.in(295, -253, 'main region', 's34'), k.C.lterra)}${k.box('s', 130, -165, 330, 100, k.in(295, -103, 'second region', 's34'), k.C.lgreen)}${k.no('x', 130, -315, 28)}${k.arrow('b0', -32, -215, 118, -262, k.C.terra)}${k.arrow('b1', -32, -165, 118, -118, k.C.green, 6)}
        ${[0, 1, 2].map(i => k.no('k' + i, 0 + i * 44, -300, 17)).join('')}
        ${k.box('t0', -460, -30, 184, 84, k.in(-368, 24, '30 s', 's32'), k.C.lterra, 6)}${k.box('t1', -270, -30, 184, 84, k.in(-178, 24, '30 s', 's32'), k.C.lterra, 6)}${k.box('t2', -80, -30, 184, 84, k.in(12, 24, '30 s', 's32'), k.C.lterra, 6)}${k.box('t3', 110, -30, 350, 84, k.in(285, 24, 'TTL 60 s', 's32'), k.C.lamber, 6)}
        ${k.t('q', -178, 95, 'three knocks, no answer', 's28 cd')}${k.t('q1', 285, 95, 'the old sign still works', 's28 cd')}
        ${k.t('sum', 0, 155, '3 × 30 + 60 = 150 seconds', 's40')}
        ${k.box('p', -460, 185, 920, 68, k.in(0, 230, 'first promote the database, then change the sign', 's32'), k.C.lpurple, 14)}${k.t('e', 0, 312, 'practise it before you need it', 's40 cg')}`,
      anim: a => { a.pop('u', 0.3); a.pop('r', 0.6); a.arr('a', 0.9, 0.2); a.pop('m', 1.1); a.arr('b0', 1.4, 0.3); a.pop('s', 1.8); a.pop('x', 2.8); a.pop('k0', 3.4); a.pop('t0', 3.4); a.pop('k1', 4.1); a.pop('t1', 4.1); a.pop('k2', 4.8); a.pop('t2', 4.8); a.fin('q', 5.1); a.out('b0', 5.6); a.arr('b1', 5.8, 0.4); a.pop('t3', 6.2); a.fin('q1', 6.5); a.fin('sum', 7.4); a.pop('p', 8.4); a.fin('e', 9.5); }
    },
    {
      name: "Safe backups", h2: "A backup that nobody can delete",
      simple: "A thief who has the key of the house also has the key of the safe in it. So the second copy lies in another house, behind a clock lock. Not even the owner can open it before the time.",
      tech: "Attackers delete the backups **first**. Three rules: another **account**, another **region**, and a **lock**. **AWS Backup** makes plans for RDS, DynamoDB, EFS, EBS and more in one place, copies across accounts and regions, and **Vault Lock** in compliance mode cannot be opened even by root once its waiting time is over. For **S3**: **versioning** (a delete only puts a marker on top), and **Object Lock**: **governance** mode lets special people through, **compliance** mode lets nobody. RDS and DynamoDB have **point-in-time recovery** up to 35 days back, exact to the second. It always restores into a **new** database. And test it: a backup is good only after a **restore** has worked.",
      say: "I copy backups to a separate account and region with AWS Backup, protect them with Vault Lock or S3 Object Lock in compliance mode, use point-in-time recovery, and test restores.",
      draw: k => `
        ${k.box('h', -460, -310, 330, 220, k.in(-295, -268, 'your account', 's30'), k.C.lblue)}${k.sym('d', 'db', -370, -180, 84, 84, '')}${k.sym('b', 'doc', -230, -180, 66, 84, '')}${k.t('bt', -295, -108, 'data and copy', 's26 ns cd')}${k.no('x', -370, -180, 24)}${k.no('y', -230, -180, 24)}
        ${k.arrow('a', -122, -200, -42, -200, k.C.green, 6)}
        ${k.box('o', -34, -310, 494, 220, k.in(213, -268, 'other account, other region', 's30'), k.C.lgreen)}${k.sym('c', 'doc', 80, -175, 76, 96, '')}${k.sym('l', 'lock', 170, -175, 60, 76, '')}${k.t('lt', 335, -185, 'locked for', 's29 ns')}${k.t('lu', 335, -145, '30 days', 's36 ns cg')}${k.ok('ok', 460, -310, 26)}
        ${[['governance', 'special people may', 'lamber'], ['compliance', 'nobody, not even root', 'lgreen']].map(([n, t, c], i) => k.box('g' + i, -460 + i * 470, -60, 450, 100, k.in(-235 + i * 470, -18, n, 's34') + k.in(-235 + i * 470, 22, t, 's28 cd'), k.C[c])).join('')}
        ${[['versioning', 'delete = a marker'], ['any second', 'up to 35 days back'], ['new database', 'after each restore']].map(([n, t], i) => k.box('k' + i, -460 + i * 310, 65, 296, 105, k.in(-312 + i * 310, 109, n, 's32') + k.in(-312 + i * 310, 149, t, 's27 cd'), k.C.lpurple)).join('')}
        ${k.t('q', 0, 230, 'never tried to restore? Then you have no backup', 's34')}${k.t('e', 0, 306, 'another house, and a clock lock', 's40 cg')}`,
      anim: a => { a.pop('h', 0.4); a.pop('d', 0.7); a.pop('b', 1.1); a.fin('bt', 1.3); a.pop('o', 2); a.arr('a', 2.4, 0.3); a.pop('c', 2.8); a.pop('l', 3.3); a.fin('lt lu', 3.6); a.pop('x y', 4.8, 0.2); a.shake('h', 4.9); a.pop('ok', 5.6); a.pop('g0', 6.4); a.pop('g1', 7); a.pop('k0 k1 k2', 7.9, 0.3); a.fin('q', 9.3); a.fin('e', 10.1); }
    },
    {
      name: "Nines", h2: "Counting nines",
      simple: "Three friends each come on time 9 days of 10. Only if all three must be there, it often fails. If one of three is enough, it almost never fails.",
      tech: "**In a row** you multiply: a request needs the load balancer, the server and the database, each 99.9%: 0.999 × 0.999 × 0.999 = **99.7%**. Each new part in the chain makes it worse. **Side by side** you multiply the **failures**: two servers with 99% each, one is enough: 1 − 0.01 × 0.01 = **99.99%**. That is why you put servers in two zones. In time per year: 99% is 3.65 **days**, 99.9% is 8.8 **hours**, 99.99% is 53 **minutes**, 99.999% is about 5 **minutes**. Careful: the calculation is true only if they do not break **together**, for example because of the same bad release.",
      say: "Serial availability multiplies, so chains get weaker. Redundant components multiply failure rates, so two 99 percent instances give 99.99, if failures are independent. Four nines is about 53 minutes a year.",
      draw: k => `
        ${k.t('h0', -235, -282, 'all three must work', 's32')}${[0, 1, 2].map(i => k.box('r' + i, -455 + i * 152, -255, 130, 90, k.in(-390 + i * 152, -198, '99.9', 's34 m'), k.C.lamber)).join('')}${k.arrow('c0', -322, -210, -306, -210, k.C.ink, 4, 9)}${k.arrow('c1', -170, -210, -154, -210, k.C.ink, 4, 9)}${k.t('m0', -235, -105, '99.7 %', 's50 ct')}
        ${k.t('h1', 235, -282, 'one of two is enough', 's32')}${k.box('s0', 100, -262, 270, 56, k.in(235, -222, '99', 's34 m'), k.C.lgreen)}${k.box('s1', 100, -196, 270, 56, k.in(235, -156, '99', 's34 m'), k.C.lgreen)}${k.t('m1', 235, -85, '99.99 %', 's50 cg')}
        ${k.t('y', 0, -10, 'closed in one year', 's32 cd')}
        ${[['99 %', '3.65 days', 'lterra'], ['99.9 %', '8.8 hours', 'lamber'], ['99.99 %', '53 minutes', 'lgreen'], ['99.999 %', '5 minutes', 'lgreen']].map(([n, t, c], i) => k.box('n' + i, -460 + i * 233, 15, 221, 130, k.in(-350 + i * 233, 68, n, 's36') + k.in(-350 + i * 233, 118, t, 's31'), k.C[c])).join('')}
        ${k.t('q', 0, 205, 'a bad release breaks both at the same time', 's32 ct')}${k.t('e', 0, 295, 'a chain gets weaker, a pair gets stronger', 's40 cg')}`,
      anim: a => { a.fin('h0', 0.4); a.pop('r0', 0.8); a.arr('c0', 1.1, 0.1); a.pop('r1', 1.2); a.arr('c1', 1.5, 0.1); a.pop('r2', 1.6); a.fin('m0', 2.4); a.fin('h1', 3.6); a.pop('s0 s1', 4, 0.2); a.fin('m1', 4.9); a.fin('y', 6); for (let i = 0; i < 4; i++) a.pop('n' + i, 6.4 + i * 0.5); a.fin('q', 8.9); a.fin('e', 9.8); }
    }
  ],
  qa: [
    ["A backup each night at 02:00. What is the worst RPO?", "Almost 24 hours: all data since the last copy."],
    ["RTO 15 minutes, as cheap as possible. Which plan?", "Usually a warm standby. A pilot light if starting the servers fits into the 15 minutes."],
    ["What runs in a pilot light?", "The data: a database that follows. The servers are at zero."],
    ["Does S3 replication copy old objects?", "Not by itself, only new ones. For old ones run a batch replication job."],
    ["Three parts in a row with 99.9 percent each?", "About 99.7 percent."]
  ]
});
