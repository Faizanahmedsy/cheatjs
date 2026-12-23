BE.chapter({
  n: 1, title: "When machines disagree", lines: ["When machines", "disagree"],
  topics: [["CAP", "how fresh?", "quorum"], ["one leader", "clocks lie", "who is dead?"]],
  example: "Running example: Billu has shops in Surat and Pune with one shared stock list",
  blurb: "CAP in plain words, levels of consistency, quorums, leader election with Raft, why clocks cannot be trusted, and split brain.", lesson: "module-13",
  covers: "distributed systems, CAP theorem and PACELC, strong and eventual consistency, read your own writes, quorum with N, W and R, consensus, Raft leader election and log replication, clock skew, last write wins, Lamport and vector clocks, heartbeats, split brain and fencing tokens",
  intro: "One machine is easy: there is one truth. With two machines the cable between them can break, and then both are sure that they are right. Every senior interview goes there sooner or later.",
  points: ["What you must give up when the cable breaks", "Five levels between \"always right\" and \"right later\"", "Why 2 of 3 is enough", "How machines vote for a boss", "Why you must not trust the clock"],
  scenes: [
    {
      name: "CAP", h2: "CAP: the cable is broken. What now?",
      simple: "Surat and Pune share one stock list. The phone line is dead, and one last kettle is left. Pune can refuse to sell (safe, but the guest is angry), or sell and hope (happy guest, maybe sold twice).",
      tech: "**C**onsistency: every read sees the newest write. **A**vailability: every working node answers. **P**artition tolerance: it goes on when the network is split. A split **will** happen, so you do not choose P. During a split you choose **C or A**. **CP**: refuse, for money and stock (etcd, ZooKeeper, most SQL setups with a leader). **AP**: answer with maybe old data, for likes, carts and feeds (Cassandra, DynamoDB by default). **PACELC** adds: **else**, without a split, you choose between **latency** and consistency. That choice is there every day.",
      say: "Partitions are not optional, so during one I choose consistency or availability, per feature: money is CP, likes are AP. PACELC adds that even without a partition I trade latency against consistency.",
      draw: k => `
        ${k.sym('s', 'server', -330, -190, 100, 140, 'Surat', 's30')}${k.sym('p', 'server', 330, -190, 100, 140, 'Pune', 's30')}${k.line('l', -265, -190, 265, -190, k.C.green, 8)}${k.no('x', 0, -190, 40)}${k.t('xt', 0, -250, 'the cable is broken', 's28 ct')}
        ${k.pill('k0', -330, -300, '1 kettle', k.C.focus, 28)}${k.pill('k1', 330, -300, '1 kettle', k.C.focus, 28)}
        ${k.box('c', -460, -40, 450, 170, k.in(-235, 12, 'CP: refuse', 's38') + k.in(-235, 62, '"please come back later"', 's28 cd') + k.in(-235, 108, 'money, stock', 's30 cg'), k.C.lblue)}${k.box('a', 10, -40, 450, 170, k.in(235, 12, 'AP: answer', 's38') + k.in(235, 62, 'maybe old, maybe double', 's28 cd') + k.in(235, 108, 'likes, cart, feed', 's30 cg'), k.C.lamber)}
        ${k.t('t', 0, 190, 'no split? then: quick or exact (PACELC)', 's32 cd')}${k.t('e', 0, 270, 'the split is not your choice, the answer is', 's38 cg')}`,
      anim: a => { a.pop('s p', 0.4, 0.2); a.draw('l', 1, 0.4); a.pop('k0 k1', 1.6, 0.1); a.pop('x', 2.6); a.fin('xt', 2.7); a.dim('l', 2.7, 0.25); a.pop('c', 4); a.pop('a', 5.4); a.fin('t', 7); a.fin('e', 8.2); }
    },
    {
      name: "How fresh", h2: "How fresh must it be?",
      simple: "A newspaper shows yesterday. A live match shows now. Both are fine, for different things. But if you write a comment yourself, you want to see it at once.",
      tech: "From strong to weak. **Linearizable**: as if there were one copy. Slowest, because machines must talk first. **Read your own writes**: you see your change, others a little later. **Monotonic reads**: you never go back in time. **Causal**: an answer never appears before its question. **Eventual**: if nothing changes, all copies become equal some day. The typical bug: write to the **primary**, read from a **replica** that is 200 ms behind, and the comment \"is gone\". Fix: read your own data from the primary for a few seconds, or remember a version number.",
      say: "I pick the weakest level that the feature allows. Usually eventual consistency plus read-your-own-writes is enough, for example by routing a user's reads to the primary right after a write.",
      draw: k => `
        ${[['one copy', 'bank balance', 'lterra'], ['my own writes', 'my comment', 'lamber'], ['never back in time', 'scrolling a feed', 'lgreen'], ['question first', 'a chat', 'lgreen'], ['some day equal', 'number of likes', 'lblue']].map(([n, d, c], i) => k.box('b' + i, -460 + i * 30, -315 + i * 74, 560, 62, k.in(-330 + i * 30, -274 + i * 74, n, 's29') + k.in(-40 + i * 30, -275 + i * 74, d, 's27 cd'), k.C[c], 10)).join('')}
        ${k.arrow('v', 330, -300, 330, 20, k.C.ink, 7)}${k.t('v0', 400, -285, 'exact', 's28 ct')}${k.t('v1', 400, 15, 'quick', 's28 cg')}
        ${k.box('p', -460, 85, 260, 110, k.in(-330, 130, 'primary', 's32') + k.in(-330, 173, 'has the comment', 's25 cg'), k.C.lgreen)}${k.arrow('r', -192, 140, -62, 140, k.C.ink, 5)}${k.t('rt', -127, 122, '200 ms', 's25 cd')}${k.box('q', -55, 85, 260, 110, k.in(75, 130, 'replica', 's32') + k.in(75, 173, 'not yet', 's25 ct'), k.C.lterra)}${k.t('g', 340, 135, '"my comment', 's28')}${k.t('g2', 340, 172, 'is gone!"', 's28 ct')}
        ${k.t('e', 0, 280, 'your own data: read it from the primary', 's38 cg')}`,
      anim: a => { a.arr('v', 0.4, 0.6); a.fin('v0 v1', 0.8); for (let i = 0; i < 5; i++) a.pop('b' + i, 1.2 + i * 0.8); a.pop('p', 5.8); a.arr('r', 6.2, 0.4); a.fin('rt', 6.3); a.pop('q', 6.7); a.fin('g g2', 7.4); a.fin('e', 8.8); }
    },
    {
      name: "Quorum", h2: "Quorum: two of three",
      simple: "Three friends write down each decision. You tell at least two. Later you ask at least two. Then at least one of them knows the newest one, always.",
      tech: "`N` copies, a write needs `W` answers, a read needs `R`. If **W + R > N**, both groups overlap in at least one node, so a read sees the newest write (it is found by its version number). The usual: N = 3, W = 2, R = 2: one machine may be dead. W = 1, R = 1: very quick, but maybe old. W = 3: quick reads, but one dead node stops all writes. **Read repair** fixes old copies when a read notices them. **Hinted handoff**: another node keeps the write for the dead one. Cassandra lets you choose it for each query (`QUORUM`, `ONE`).",
      say: "With N replicas, W plus R greater than N guarantees that the read and write sets overlap. N three, W two, R two tolerates one failure. Lower values trade consistency for latency.",
      draw: k => `
        ${[-300, 0, 300].map((x, i) => k.sym('n' + i, 'db', x, -190, 120, 130, 'copy ' + (i + 1), 's28') + k.seq('v' + i, x, -175, ['v1', 'v2'], 's40 m')).join('')}
        ${k.ring('w', -385, -275, 470, 220, k.C.green, 8)}${k.t('wt', -150, -300, 'write to 2', 's32 cg')}${k.ring('r', -85, -262, 470, 196, k.C.blue, 8)}${k.t('rt', 240, -300, 'read from 2', 's32')}
        ${k.t('o', 0, -10, 'copy 2 is in both: you see v2', 's36 cg')}
        ${[['2 + 2 > 3', 'one may be dead', 'lgreen'], ['1 + 1', 'quick, maybe old', 'lamber'], ['3 + 1', 'one dead: no writes', 'lterra']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 45, 296, 120, k.in(-312 + i * 310, 97, n, 's38 m') + k.in(-312 + i * 310, 143, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('f', 0, 220, 'W + R > N', 's48 m')}${k.t('e', 0, 295, 'the two groups must share one friend', 's38 cg')}`,
      anim: a => { a.pop('n0 n1 n2', 0.4, 0.12); a.seq('v0', 0, 1); a.seq('v1', 0, 1); a.seq('v2', 0, 1); a.draw('w', 1.8, 0.5); a.fin('wt', 1.9); a.seq('v0', 1, 2.5); a.seq('v1', 1, 2.5); a.draw('r', 3.8, 0.5); a.fin('rt', 3.9); a.bump('n1', 4.5, 1.2); a.fin('o', 4.8); a.pop('k0', 6); a.pop('k1', 6.6); a.pop('k2', 7.2); a.fin('f', 8); a.fin('e', 9); }
    },
    {
      name: "One leader", h2: "How machines choose a boss",
      simple: "Five friends plan a trip. If everybody decides, there is chaos. They vote: whoever gets three votes is the boss for now. If the boss does not call for a while, they vote again.",
      tech: "**Consensus**: all agree on the same order of changes, even if some machines die. **Raft** is the version people can explain. Each node is follower, candidate or **leader**. The leader sends **heartbeats**. If they stop, a follower waits a **random** time, raises the **term** number and asks for votes. The **majority** wins. All writes go to the leader. A write counts when a majority has it in the log. 3 nodes survive **1** failure, 5 survive **2**. An even number brings nothing. You do not build this yourself: use **etcd**, **ZooKeeper** or a database that has it.",
      say: "Raft elects a leader by majority vote within a term, and an entry is committed once a majority has it. Five nodes tolerate two failures. In practice I use etcd or ZooKeeper instead of writing consensus myself.",
      draw: k => {
        const P = [[0, -290], [180, -195], [115, -50], [-115, -50], [-180, -195]];
        return P.map(([x, y], i) => k.node('n' + i, x, y, 'ABCDE'[i], 42, k.C.lblue, 36)).join('') + [1, 2, 3, 4].map(i => k.dot('h' + i, 0, -290, k.C.green, 12)).join('') + k.no('x', 32, -322, 24) + [2, 4].map(i => k.dot('v' + i, ...P[i], k.C.terra, 13)).join('') +
          k.box('t', -460, -310, 230, 120, k.in(-345, -262, 'term', 's28 cd'), k.C.card) + k.seq('tv', -345, -212, ['1', '2'], 's44 m') + k.box('s', 260, -310, 200, 120, k.in(360, -262, 'leader', 's28 cd'), k.C.card) + k.seq('sv', 360, -212, ['A', '?', 'B'], 's44 m') +
          k.t('m', 330, -90, '3 of 5 votes', 's32 cg') + [['3 nodes', '1 may die'], ['4 nodes', 'still only 1'], ['5 nodes', '2 may die']].map(([n, d], i) => k.box('k' + i, -460 + i * 310, 30, 296, 105, k.in(-312 + i * 310, 76, n, 's34') + k.in(-312 + i * 310, 116, d, 's28 cd'), i === 1 ? k.C.lterra : k.C.lgreen)).join('') +
          k.t('w', 0, 190, 'a write counts when the majority has it', 's32') + k.t('e', 0, 270, 'the majority decides, so there is only one truth', 's36 cg');
      },
      anim: a => { a.pop('n0 n1 n2 n3 n4', 0.4, 0.08); a.fill('n0', 1, 'focus'); a.pop('t s', 1.1, 0.1); a.seq('tv', 0, 1.4); a.seq('sv', 0, 1.4); [[1, 180, -195], [2, 115, -50], [3, -115, -50], [4, -180, -195]].forEach(([i, x, y]) => a.fly('h' + i, [[0, -290], [x, y]], 1.9, 0.6)); a.pop('x', 3); a.dim('n0', 3.1, 0.3); a.seq('sv', 1, 3.3); a.bump('n1', 4.2); a.seq('tv', 1, 4.4); a.fly('v2', [[115, -50], [180, -195]], 4.8, 0.6); a.fly('v4', [[-180, -195], [180, -195]], 4.8, 0.7); a.fill('n1', 5.6, 'focus'); a.seq('sv', 2, 5.6); a.fin('m', 5.8); a.pop('k0', 6.8); a.pop('k1', 7.3); a.pop('k2', 7.8); a.fin('w', 8.6); a.fin('e', 9.4); }
    },
    {
      name: "Clocks lie", h2: "Do not trust the clock",
      simple: "Asha's watch is five minutes slow. She writes \"15 cups\" at 10:02 by her watch. Ravi wrote \"12 cups\" at 10:04 by his. Hers is newer, but the clock says older, and it is thrown away.",
      tech: "Clocks on machines drift apart by **milliseconds**, sometimes seconds, and NTP can even turn them **back**. \"**Last write wins**\" by timestamp quietly loses data. Better: a **version number** from one place (the leader or the database). **Lamport clock**: a counter that goes up with every message, so cause always has a smaller number than effect. **Vector clock**: one counter per node. It also shows that two writes happened **at the same time**, and then you must merge them or ask. Google Spanner uses atomic clocks and **waits** out the small error. For durations use the **monotonic** clock.",
      say: "I never order events across machines by wall-clock time. I use version numbers from a single leader, or logical clocks. Vector clocks can detect concurrent writes that need merging.",
      draw: k => `
        ${k.sym('a', 'user', -390, -240, 70, 84, 'Asha', 's28')}${k.sym('r', 'user', -390, -70, 70, 84, 'Ravi', 's28')}
        ${k.box('w0', -310, -290, 240, 90, k.in(-190, -235, '10:02  "15"', 's32 m'), k.C.lterra, 12)}${k.box('w1', -310, -120, 240, 90, k.in(-190, -65, '10:04  "12"', 's32 m'), k.C.lgreen, 12)}${k.t('l', -190, -165, 'her watch is slow', 's26 ct')}
        ${k.box('d', 60, -260, 400, 190, k.in(260, -212, 'last write wins', 's32') + k.in(260, -105, '15 is lost', 's30 ct'), k.C.card)}${k.t('dv', 260, -155, 'keeps "12"', 's36 m ns')}${k.arrow('x0', -62, -240, 52, -200)}${k.arrow('x1', -62, -80, 52, -130)}
        ${[['version', 'one place counts', 'lgreen'], ['Lamport', 'cause before effect', 'lblue'], ['vector clock', 'sees "at the same time"', 'lpurple']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 20, 296, 115, k.in(-312 + i * 310, 70, n, 's34') + k.in(-312 + i * 310, 112, t, 's26 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 190, 'NTP can even turn the clock back', 's32 ct')}${k.t('e', 0, 270, 'count, do not look at the time', 's40 cg')}`,
      anim: a => { a.pop('a r', 0.4, 0.1); a.pop('w1', 1.2); a.pop('w0', 2.2); a.fin('l', 2.6); a.arr('x0 x1', 3.4, 0.4); a.pop('d', 4); a.fin('dv', 4.4); a.shake('w0', 5); a.dim('w0', 5.4, 0.3); a.pop('k0', 6.4); a.pop('k1', 7); a.pop('k2', 7.6); a.fin('t', 8.4); a.fin('e', 9.3); }
    },
    {
      name: "Split brain", h2: "Two bosses at the same time",
      simple: "The old boss fell asleep. They choose a new one. Then the old one wakes up and still gives orders. So each boss gets a number, and nobody obeys a smaller number.",
      tech: "You cannot see from outside if a machine is **dead** or only **slow**. **Heartbeats** with a timeout are a guess: too short, false alarms, too long, a slow reaction. The danger is **split brain**: two leaders write at once. Two answers. **Majority**: the smaller side of a split must stop. **Fencing token**: each lock comes with a growing number, and the storage refuses an older one. That matters for every **distributed lock** with a time limit (Redis `SET NX PX`): a long garbage collection pause, the lock is over, and you do not know it. **Gossip** spreads who is alive in very big clusters.",
      say: "A timeout cannot distinguish dead from slow, so a paused leader may come back. Majority quorums and fencing tokens prevent split brain: the storage rejects writes with an older token.",
      draw: k => `
        ${k.node('o', -340, -210, 'old', 56, k.C.lterra, 32)}${k.node('n', -340, -30, 'new', 56, k.C.lgreen, 32)}${k.pill('t0', -200, -210, 'token 33', k.C.lterra, 28, true)}${k.pill('t1', -200, -30, 'token 34', k.C.lgreen, 28, true)}
        ${k.t('z', -340, -285, 'sleeps for 20 s', 's27 cd')}
        ${k.sym('d', 'db', 250, -120, 150, 164, 'storage', 's30')}${k.t('dl', 250, 40, 'highest seen: 34', 's28 cg')}
        ${k.arrow('a1', -100, -35, 160, -95, k.C.green, 7)}${k.arrow('a0', -100, -205, 160, -145, k.C.terra, 7)}${k.ok('y', 130, -60, 28)}${k.no('x', 130, -180, 28)}
        ${[['timeout', 'dead or only slow?', 'lamber'], ['majority', 'the small side stops', 'lgreen'], ['fencing token', 'an old number is refused', 'lgreen']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 85, 296, 115, k.in(-312 + i * 310, 135, n, 's34') + k.in(-312 + i * 310, 177, t, i === 2 ? 's24 cd' : 's27 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 285, 'a lock with a time limit needs a number', 's38 cg')}`,
      anim: a => { a.pop('o', 0.4); a.pop('t0', 0.8); a.pop('d', 1.2); a.fin('z', 2); a.dim('o', 2.2, 0.4); a.pop('n', 3.2); a.pop('t1', 3.6); a.arr('a1', 4.2, 0.5); a.pop('y', 4.8); a.fin('dl', 5); a.fin('o', 5.8); a.arr('a0', 6.2, 0.5); a.pop('x', 6.8); a.shake('t0', 7); a.pop('k0', 7.8); a.pop('k1', 8.3); a.pop('k2', 8.8); a.fin('e', 9.8); }
    }
  ],
  qa: [
    ["Do you choose P in CAP?", "No. Splits happen. During one you choose consistency or availability."],
    ["N = 3, W = 2, R = 2. Why is a read always fresh?", "2 + 2 is more than 3, so at least one node is in both groups."],
    ["How many failures do 5 Raft nodes survive?", "Two. A majority of three must be alive."],
    ["What is wrong with \"last write wins\"?", "Clocks differ, so a newer write can be thrown away."],
    ["What does a fencing token do?", "The storage refuses writes with an older number, so an old leader can do no harm."]
  ]
});

BE.chapter({
  n: 2, title: "Patterns for many services", lines: ["Patterns for", "many services"],
  topics: [["where to cut", "saga", "outbox"], ["event sourcing", "gateway, BFF", "moving slowly"]],
  example: "Running example: Billu's shop grows into orders, stock, payment and delivery",
  blurb: "Where to cut a system, the saga instead of one big transaction, the outbox, event sourcing and CQRS, gateways, and moving away from a monolith.", lesson: "module-6",
  covers: "microservices, bounded context, database per service, distributed monolith, two-phase commit, saga with choreography and orchestration, compensating transactions, transactional outbox, change data capture, event sourcing, CQRS, API gateway, backend for frontend, service mesh, bulkhead, strangler fig migration",
  intro: "Cutting a system into services is easy. The hard part comes after: one order now touches four databases, and any of them can say no. These patterns are the answers.",
  points: ["Cut along the business, not along the layers", "Undo a trip that is half booked", "Save and tell, without losing one of them", "Keep the story, not only the result", "How to leave the old system alive"],
  scenes: [
    {
      name: "Where to cut", h2: "Where to cut the system",
      simple: "A big family house becomes flats. Good: each flat has its own kitchen and door. Bad: one flat has all kitchens, another one all beds. Then everybody runs through the stairs all day.",
      tech: "Cut along **business abilities** (orders, stock, payment), not along technical layers. A **bounded context** is an area where one word has one meaning: \"product\" in the warehouse is a box, in the shop a page. Each service owns its **data**: nobody else reads its tables. The warning sign is the **distributed monolith**: every change needs three teams, everything must be deployed together, and one page needs ten calls in a row. For a small team one **modular monolith** is the better start. The real reasons to split are **teams** and different **scaling**, not fashion.",
      say: "I split by business capability with a database per service. If services must be deployed together or share tables, it is a distributed monolith. For small teams I start with a modular monolith.",
      draw: k => `
        ${[['orders', 'lblue'], ['stock', 'lgreen'], ['payment', 'lamber']].map(([n, c], i) => k.box('g' + i, -460 + i * 160, -310, 148, 250, k.in(-386 + i * 160, -262, n, 's29'), k.C[c]) + k.sym('d' + i, 'db', -386 + i * 160, -165, 70, 76, '') + k.ok('o' + i, -386 + i * 160, -90, 18)).join('')}${k.t('gt', -225, -20, 'by business: own door, own data', 's28 cg')}
        ${['all pages', 'all logic', 'all tables'].map((n, i) => k.box('b' + i, 50, -310 + i * 86, 410, 74, k.in(255, -262 + i * 86, n, 's30'), k.C.lterra, 12)).join('')}${k.t('bt', 255, -20, 'by layer: everybody waits', 's28 ct')}
        ${k.box('m', -460, 25, 920, 100, k.in(-240, 70, 'distributed monolith', 's34 ct') + k.in(-240, 108, 'the worst of both', 's26 cd') + k.in(230, 86, '3 teams, 1 release, 10 calls', 's30'), k.C.card)}
        ${k.box('s', -330, 155, 660, 80, k.in(0, 206, 'small team? one app with clean modules', 's34'), k.C.lgreen, 40)}
        ${k.t('e', 0, 300, 'split for teams and load, not for fashion', 's38 cg')}`,
      anim: a => { for (let i = 0; i < 3; i++) { a.pop('g' + i, 0.4 + i * 0.5); a.pop('d' + i, 0.7 + i * 0.5); a.pop('o' + i, 1 + i * 0.5); } a.fin('gt', 2.4); a.pop('b0 b1 b2', 3.6, 0.15); a.fin('bt', 4.6); a.pop('m', 6); a.pop('s', 7.6); a.fin('e', 9); }
    },
    {
      name: "Saga", h2: "Saga: undo what you have done",
      simple: "You book a flight, a hotel and a car. The car is not possible. You cannot turn back time, but you can cancel the hotel and cancel the flight, one after the other.",
      tech: "One database transaction cannot reach over four services. **Two-phase commit** (2PC) exists, but it locks everything and stops if the coordinator dies. A **saga** is a chain of **local** transactions. If a step fails, run **compensating** actions backwards: give the money back, release the stock. **Choreography**: services react to each other's events, simple with 2 or 3 steps, hard to follow with more. **Orchestration**: one coordinator (Temporal, Step Functions) knows the plan. Each step must be **idempotent**. Others can see the middle state, so show \"in progress\". Put steps that cannot be undone **last**.",
      say: "A saga replaces a distributed transaction with local transactions plus compensations. I use orchestration when there are more than a few steps, make each step idempotent and put irreversible steps last.",
      draw: k => `
        ${[['order', 'lblue'], ['stock', 'lgreen'], ['pay', 'lamber'], ['courier', 'lpurple']].map(([n, c], i) => k.box('s' + i, -460 + i * 240, -290, 200, 90, k.in(-360 + i * 240, -234, n, 's34'), k.C[c]) + (i ? k.arrow('a' + i, -254 + (i - 1) * 240, -245, -228 + (i - 1) * 240, -245, k.C.green, 6, 14) : '')).join('')}${[0, 1, 2].map(i => k.ok('o' + i, -360 + i * 240, -300, 22)).join('')}${k.no('x', 360, -300, 26)}
        ${['cancel', 'give back', 'refund'].map((n, i) => k.box('c' + i, -460 + i * 240, -140, 200, 80, k.in(-360 + i * 240, -90, n, 's30'), k.C.lterra) + k.arrow('b' + i, i === 2 ? 340 : -240 + (i + 1) * 240 - 20, i === 2 ? -192 : -100, i === 2 ? 230 : -254 + i * 240, i === 2 ? -120 : -100, k.C.terra, 6, 14)).join('')}
        ${[['events', 'they tell each other', 'good for 2 or 3 steps', 'lblue'], ['coordinator', 'one knows the plan', 'good for many steps', 'lgreen']].map(([n, d, t, c], i) => k.box('k' + i, -460 + i * 470, -15, 450, 135, k.in(-235 + i * 470, 32, n, 's36') + k.in(-235 + i * 470, 72, d, 's28') + k.in(-235 + i * 470, 106, t, 's25 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 180, '2PC locks everybody until the last one answers', 's32 ct')}${k.t('e', 0, 265, 'you cannot roll back, so do the opposite', 's38 cg')}`,
      anim: a => { a.pop('s0', 0.4); a.pop('o0', 0.8); a.arr('a1', 1, 0.2); a.pop('s1', 1.2); a.pop('o1', 1.6); a.arr('a2', 1.8, 0.2); a.pop('s2', 2); a.pop('o2', 2.4); a.arr('a3', 2.6, 0.2); a.pop('s3', 2.8); a.pop('x', 3.3); a.shake('s3', 3.5); a.arr('b2', 4.2, 0.3); a.pop('c2', 4.5); a.arr('b1', 5, 0.3); a.pop('c1', 5.3); a.arr('b0', 5.8, 0.3); a.pop('c0', 6.1); a.pop('k0', 7.2); a.pop('k1', 7.8); a.fin('t', 8.8); a.fin('e', 9.7); }
    },
    {
      name: "Outbox", h2: "Save and tell: the outbox",
      simple: "You write \"parcel sent\" in your book, and then you want to call the customer. In between the phone dies. So write a note \"must call\" on the same page. Somebody goes through the notes every minute.",
      tech: "The **dual write** problem: save to the database **and** send to Kafka. If the app dies in between, one of the two is missing, and no order of the steps is safe. **Transactional outbox**: write the order and a row in the table `outbox` in **one** transaction. A relay reads new rows and sends them, or **change data capture** (Debezium) reads the log of the database. It can send **twice**, so it is at-least-once, and the receiver keeps the ids it has seen (**inbox**). \"Exactly once\" over a network does not exist: it is at-least-once plus idempotency.",
      say: "I avoid dual writes with a transactional outbox: the event is stored in the same transaction and a relay or CDC publishes it. Delivery is at least once, so consumers deduplicate by event id.",
      draw: k => `
        ${k.box('a', -460, -290, 170, 100, k.in(-375, -230, 'app', 's36'), k.C.lblue)}${k.sym('d', 'db', -60, -315 + 70, 120, 130, '')}${k.sym('q', 'queue', 340, -240, 150, 80, 'Kafka', 's28')}
        ${k.arrow('w0', -282, -250, -130, -250, k.C.green, 6)}${k.path('w1', 'M-375,-184 C-375,-90 200,-90 320,-180', k.C.terra, 6)}${k.no('x', -20, -112, 28)}${k.t('xt', 110, -95, 'the app dies here', 's26 ct')}
        ${k.box('t', -460, -40, 520, 130, k.in(-200, 0, 'one transaction', 's28 cd') + k.box('t0', -440, 15, 235, 60, k.in(-322, 55, 'orders', 's30 m'), k.C.lgreen, 8) + k.box('t1', -190, 15, 235, 60, k.in(-72, 55, 'outbox', 's30 m'), k.C.focus, 8), k.C.card)}
        ${k.node('r', 175, 30, 'relay', 50, k.C.lpurple, 28)}${k.arrow('r0', 68, 35, 118, 32)}${k.arrow('r1', 215, -8, 320, -175, k.C.green, 6)}
        ${k.box('i', 260, 40, 200, 90, k.in(360, 80, 'seen id 81?', 's27') + k.in(360, 115, 'skip it', 's27 cg'), k.C.lamber)}
        ${k.t('s', 0, 170, 'it may arrive twice, never zero times', 's34')}${k.t('e', 0, 260, 'at least once + idempotent = as good as once', 's38 cg')}`,
      anim: a => { a.pop('a', 0.4); a.pop('d q', 0.7, 0.1); a.arr('w0', 1.4, 0.3); a.draw('w1', 2, 0.6); a.pop('x', 2.6); a.fin('xt', 2.7); a.dim('w1', 3.2, 0.25); a.pop('t', 4); a.pop('t0', 4.3); a.pop('t1', 4.5); a.arr('r0', 5.4, 0.2); a.pop('r', 5.6); a.arr('r1', 6.2, 0.4); a.pop('i', 7.2); a.fin('s', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "Event sourcing", h2: "Keep the story, not only the result",
      simple: "A bank does not only write \"you have 70\". It writes: plus 100, minus 50, plus 20. The 70 can be calculated again at any time, and everybody can see how it came.",
      tech: "**Event sourcing**: save every change as an event that is never edited. The current state is the **sum** of all events. You get a full history, you can rebuild any day, and find errors. **Snapshots** save the state every 100 events or so, so that reading stays quick. **CQRS** splits writing and reading: commands go to one model, and events build one or more **read models**, each made for one screen. The price: more parts, the read side is a little **behind**, old event formats must stay readable. Good for money, orders and audits. For a simple form page it is far too much.",
      say: "Event sourcing stores immutable events and derives state by replaying them, with snapshots for speed. CQRS builds separate read models from them. I use it where audit and history matter, not for plain CRUD.",
      draw: k => `
        ${[['+100', 'lgreen'], ['-50', 'lterra'], ['+20', 'lgreen']].map(([v, c], i) => k.box('v' + i, -460 + i * 165, -300, 150, 90, k.in(-385 + i * 165, -242, v, 's38 m'), k.C[c], 12) + (i ? k.line('l' + i, -308 + (i - 1) * 165, -255, -297 + (i - 1) * 165, -255, k.C.ink, 6) : '')).join('')}${k.t('n', -230, -165, 'never changed, only added', 's27 cd')}
        ${k.arrow('a', 40, -255, 120, -255, k.C.ink, 7)}${k.box('s', 130, -315, 330, 120, k.in(295, -270, 'state = the sum', 's28 cd') + k.in(295, -215, '70', 's48 m cg'), k.C.focus)}
        ${k.box('w', -460, -120, 260, 120, k.in(-330, -72, 'write', 's34') + k.in(-330, -30, 'checks the rules', 's26 cd'), k.C.lblue)}${k.box('e0', -130, -120, 260, 120, k.in(0, -72, 'events', 's34') + k.in(0, -30, 'the truth', 's26 cd'), k.C.focus)}${[['my orders', -120], ['best sellers', -52]].map(([n, y], i) => k.box('r' + i, 200, y, 260, 60, k.in(330, y + 40, n, 's28'), k.C.lgreen, 10) + k.arrow('q' + i, 138, -60, 192, y + 30, k.C.ink, 5)).join('')}${k.arrow('p', -194, -60, -138, -60)}
        ${k.t('c', 330, 45, 'one list for each screen', 's26 cd')}
        ${[['good for', 'money, orders', 'lgreen'], ['too much for', 'a simple form', 'lterra']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 470, 75, 450, 90, k.in(-360 + i * 470, 131, n, 's29') + k.in(-140 + i * 470, 131, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 220, 'the reading side is a moment behind', 's32 ct')}${k.t('e', 0, 295, 'the result can always be calculated again', 's38 cg')}`,
      anim: a => { a.pop('v0', 0.4); a.draw('l1', 0.9, 0.2); a.pop('v1', 1); a.draw('l2', 1.5, 0.2); a.pop('v2', 1.6); a.fin('n', 2.2); a.arr('a', 2.8, 0.3); a.pop('s', 3.1); a.pop('w', 4.4); a.arr('p', 4.9, 0.2); a.pop('e0', 5.1); a.arr('q0 q1', 5.7, 0.2); a.pop('r0', 5.9); a.pop('r1', 6.2); a.fin('c', 6.6); a.pop('k0', 7.4); a.pop('k1', 7.9); a.fin('t', 8.8); a.fin('e', 9.6); }
    },
    {
      name: "Gateway", h2: "Gateway, BFF and service mesh",
      simple: "A hotel has one reception. It checks who you are and sends you to the right floor. The business guest and the family get different maps of the same house.",
      tech: "**API gateway**: one door for all clients. It ends TLS, checks the token, limits the rate and routes. Do not put business rules there, or it becomes the new monolith. **BFF** (backend for frontend): a small backend for each kind of client. The phone gets one small answer instead of seven calls, the web page gets more. **Service mesh** (Istio, Linkerd): a small proxy next to each service, which does encryption between services (mTLS), retries and metrics, without code in the app. **Bulkhead**: separate pools, so one slow service cannot eat all threads.",
      say: "The gateway handles cross-cutting concerns at the edge, a BFF shapes responses per client, and a mesh handles service-to-service traffic. Bulkheads and timeouts keep one slow dependency from taking everything down.",
      draw: k => `
        ${k.sym('u0', 'phone', -410, -250, 56, 92, '')}${k.sym('u1', 'laptop', -410, -70, 110, 70, '')}
        ${k.box('g', -310, -310, 110, 330, '', k.C.focus)}${k.t('gt', -255, -150, 'gate', 's30 ns')}${k.t('gt2', -255, -112, 'way', 's30 ns')}
        ${k.box('b0', -140, -290, 210, 90, k.in(-35, -235, 'BFF phone', 's29'), k.C.lpurple)}${k.box('b1', -140, -110, 210, 90, k.in(-35, -55, 'BFF web', 's29'), k.C.lpurple)}
        ${['orders', 'stock', 'payment'].map((n, i) => k.box('s' + i, 190, -315 + i * 115, 190, 90, k.in(285, -260 + i * 115, n, 's30'), k.C.lgreen) + k.box('m' + i, 390, -315 + i * 115, 60, 90, k.in(420, -262 + i * 115, 'P', 's28 m'), k.C.lamber, 10)).join('')}
        ${k.arrow('a0', -378, -250, -318, -240)}${k.arrow('a1', -350, -75, -318, -90)}${k.arrow('c0', -192, -245, -148, -245)}${k.arrow('c1', -192, -65, -148, -65)}${[0, 1, 2].map(i => k.arrow('d' + i, 76, i < 2 ? -245 + i * 14 : -65, 182, -270 + i * 115, k.C.ink, 4)).join('')}
        ${k.t('mt', 320, 60, 'P: a small proxy (mesh)', 's26 cd')}
        ${[['gateway', 'login, limits, routes', 'focus'], ['BFF', 'one answer per screen', 'lpurple'], ['bulkhead', 'own pool for each', 'lblue']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 85, 296, 115, k.in(-312 + i * 310, 134, n, 's34') + k.in(-312 + i * 310, 178, d, 's26 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 280, 'no business rules in the gateway', 's38 ct')}`,
      anim: a => { a.pop('u0 u1', 0.4, 0.1); a.arr('a0 a1', 0.9, 0.2); a.pop('g', 1.2); a.fin('gt gt2', 1.4); a.arr('c0 c1', 2.2, 0.2); a.pop('b0 b1', 2.4, 0.15); a.arr('d0 d1 d2', 3.4, 0.2); a.pop('s0 s1 s2', 3.6, 0.15); a.pop('m0 m1 m2', 4.8, 0.15); a.fin('mt', 5.4); a.pop('k0', 6.4); a.pop('k1', 7); a.pop('k2', 7.6); a.fin('e', 9); }
    },
    {
      name: "Moving slowly", h2: "Leaving the old system alive",
      simple: "There is a fig tree that grows around an old tree. It gets stronger year after year. One day the old tree inside is gone, and nobody noticed the moment.",
      tech: "Never rewrite everything at once: for a year you deliver nothing, and the old system goes on changing. **Strangler fig**: put a **proxy** in front, move **one** part, for example search, send its traffic to the new service, and repeat. **Anti-corruption layer**: a translator, so that the strange old names do not come into the new code. For the data: write to **both**, compare, then switch the reading, then stop the old one (**expand and contract**). **Shadow traffic**: the new service gets a copy of real requests, and its answers are only compared. Always keep the way **back** open.",
      say: "I use the strangler fig pattern: route through a facade, move one capability at a time, run in shadow mode to compare, then shift traffic gradually with a quick rollback. No big-bang rewrite.",
      draw: k => `
        ${k.box('p', -460, -310, 150, 300, k.in(-385, -150, 'proxy', 's34'), k.C.focus)}
        ${k.box('o', -200, -310, 300, 300, k.in(-50, -270, 'old app', 's30 cd'), k.C.lterra)}${['search', 'orders', 'users'].map((n, i) => k.box('o' + i, -180, -245 + i * 76, 260, 64, k.in(-50, -203 + i * 76, n, 's28'), k.C.card, 8)).join('')}
        ${['search', 'orders', 'users'].map((n, i) => k.box('n' + i, 200, -245 + i * 76, 260, 64, k.in(330, -203 + i * 76, n, 's28'), k.C.lgreen, 8)).join('')}${k.t('nt', 330, -275, 'new services', 's28 cg')}
        ${[0, 1, 2].map(i => k.arrow('a' + i, -304, -213 + i * 76, -188, -213 + i * 76, k.C.ink, 5) + k.path('b' + i, `M-304,${-222 + i * 76} C-220,${-262 + i * 76} 120,${-262 + i * 76} 192,${-222 + i * 76}`, k.C.green, 5)).join('')}
        ${[['write to both', 'lblue'], ['compare', 'lamber'], ['read the new one', 'lgreen'], ['switch it off', 'lpurple']].map(([s, c], i) => k.box('s' + i, -460 + i * 232, 30, 220, 80, k.in(-350 + i * 232, 79, s, 's26'), k.C[c], 40) + (i ? k.arrow('sa' + i, -238 + (i - 1) * 232, 70, -232 + (i - 1) * 232, 70, k.C.ink, 3, 9) : '')).join('')}
        ${k.box('r', -330, 140, 660, 80, k.in(0, 191, 'big rewrite: one year, and nothing delivered', 's31 ct'), k.C.card, 14)}
        ${k.t('e', 0, 290, 'one part, then the next, always with a way back', 's36 cg')}`,
      anim: a => { a.pop('p', 0.4); a.pop('o', 0.8); a.pop('o0 o1 o2', 1, 0.1); a.arr('a0 a1 a2', 1.6, 0.3); for (let i = 0; i < 3; i++) { const t = 2.8 + i * 1.3; if (!i) a.fin('nt', t); a.pop('n' + i, t); a.out('a' + i, t + 0.4); a.draw('b' + i, t + 0.4, 0.4); a.dim('o' + i, t + 0.6, 0.15); } a.dim('o', 6.6, 0.3); a.pop('s0', 7); a.pop('s1', 7.4); a.pop('s2', 7.8); a.pop('s3', 8.2); a.pop('r', 9); a.fin('e', 9.9); }
    }
  ],
  qa: [
    ["What is a distributed monolith?", "Services that must be changed and deployed together, or that share tables."],
    ["How does a saga undo a failed step?", "With compensating actions for the steps before, in reverse order."],
    ["Which problem does the outbox solve?", "Saving to the database and sending an event, without losing one of them."],
    ["What is the state in event sourcing?", "The sum of all events. It can always be built again."],
    ["How do you replace an old system?", "Piece by piece behind a proxy: the strangler fig pattern."]
  ]
});

BE.chapter({
  n: 3, title: "Design a payment system", lines: ["Design a", "payment system"],
  topics: [["the plan", "pay only once", "the ledger"], ["webhooks", "check every night", "failure"]],
  example: "Running example: Meena pays 499 for a kettle",
  blurb: "The parts of a payment, idempotency keys, a double-entry ledger, webhooks and states, reconciliation, and what to do when nobody answers.", lesson: "module-13c",
  covers: "payment system design, payment service provider, tokenization and PCI, idempotency key, double-entry ledger, integer amounts, payment state machine, webhooks with signatures, retries, unknown state after a timeout, reconciliation, refunds, hot accounts and sharding",
  intro: "In most systems a lost like is not a problem. Here every single row is money. The interviewer does not want speed. He wants to hear how nothing is lost and nothing is paid twice.",
  points: ["What you should never store", "Click twice, pay once", "Why bankers write everything twice", "Who tells you that the money came", "The most dangerous answer: no answer"],
  scenes: [
    {
      name: "The plan", h2: "The parts, and what you do not touch",
      simple: "Billu does not build a bank. He asks a company that is allowed to touch cards. He keeps only a note: \"order 81, 499 rupees, paid, their number is X\".",
      tech: "Questions first: only **pay in**, or also payouts to sellers? Which countries and currencies? Refunds? About 1 million payments a day is only **12 per second** on average, so the hard part is **correctness**, not load. Parts: **checkout** (the order), **payment service** (states and rules), a **PSP** such as Razorpay or Stripe, a **ledger** (the books), a **webhook** receiver, and a nightly check. The card number **never** touches your servers: the form of the PSP sends it directly and gives you a **token**. That keeps you out of most of the **PCI DSS** work.",
      say: "I separate order, payment service, provider adapter, ledger and reconciliation. Card data goes straight to the PSP and I only store a token. Throughput is modest, so I optimise for correctness.",
      draw: k => `
        ${k.sym('u', 'phone', -420, -200, 74, 120, 'Meena', 's28')}${[['order', -270, -240, 'lblue'], ['payment', -70, -240, 'focus'], ['PSP', 160, -240, 'lpurple']].map(([n, x, y, c], i) => k.box('b' + i, x, y, 160, 90, k.in(x + 80, y + 55, n, 's32'), k.C[c]) + k.arrow('a' + i, [-372, -104, 96][i], -195, [-278, -78, 152][i], -195)).join('')}${k.box('bk', 370, -240, 90, 90, k.in(415, -185, 'bank', 's27'), k.C.card)}${k.arrow('a3', 326, -195, 362, -195, k.C.ink, 5, 12)}
        ${k.path('c', 'M-410,-268 C-300,-345 120,-345 230,-250', k.C.terra, 6)}${k.t('ct', -90, -282, 'card number: directly', 's27 ct')}
        ${k.box('l', -70, -100, 160, 90, k.in(10, -45, 'ledger', 's32'), k.C.lgreen)}${k.arrow('a4', 10, -144, 10, -108, k.C.green, 6)}${k.t('tk', 245, -100, 'you keep a token', 's28 cg')}
        ${[['1 million a day', '12 per second'], ['speed', 'not the problem'], ['every row', 'is money']].map(([n, d], i) => k.box('k' + i, -460 + i * 310, 30, 296, 110, k.in(-312 + i * 310, 78, n, 's31') + k.in(-312 + i * 310, 120, d, 's28 cd'), k.C.lamber)).join('')}
        ${k.t('q', 0, 195, 'only pay in? refunds? which countries? ask first', 's32 cd')}${k.t('e', 0, 275, 'never let a card number touch your server', 's38 ct')}`,
      anim: a => { a.pop('u', 0.4); a.arr('a0', 0.8, 0.2); a.pop('b0', 1); a.arr('a1', 1.4, 0.2); a.pop('b1', 1.6); a.arr('a2', 2, 0.2); a.pop('b2', 2.2); a.arr('a3', 2.6, 0.2); a.pop('bk', 2.8); a.arr('a4', 3.4, 0.2); a.pop('l', 3.6); a.draw('c', 4.6, 0.7); a.fin('ct', 5); a.fin('tk', 5.6); a.pop('k0', 6.6); a.pop('k1', 7.1); a.pop('k2', 7.6); a.fin('q', 8.4); a.fin('e', 9.4); }
    },
    {
      name: "Only once", h2: "Click twice, pay once",
      simple: "Meena's net is slow, so she presses Pay again. The seller looks at the number on her slip. \"81? I have done this already, here is the same receipt.\"",
      tech: "The client makes an **idempotency key** (a UUID for this attempt) and sends it with every retry. The server writes the key with a **UNIQUE** constraint **before** it does the work. Second request with the same key: do **not** pay, return the **saved answer**. If the first is still running: 409 or wait. Same key but another amount: an error. Keep keys for 24 hours or longer. Send a key to the **PSP** too, because your own call to them can also be repeated. A disabled button is nice, but it is **not** the protection: the network repeats requests as well.",
      say: "The client sends an idempotency key per payment attempt. I insert it under a unique constraint before calling the provider and replay the stored response for duplicates. The same key goes to the PSP.",
      draw: k => `
        ${k.box('c0', -460, -300, 220, 80, k.in(-350, -250, 'Pay', 's36'), k.C.focus, 40)}${k.box('c1', -460, -170, 220, 80, k.in(-350, -120, 'Pay again', 's34'), k.C.focus, 40)}
        ${k.t('k0', -100, -280, 'key 7f3a', 's30 m')}${k.t('k1', -100, -150, 'key 7f3a', 's30 m')}${k.arrow('a0', -230, -258, 30, -258, k.C.green, 6)}${k.arrow('a1', -230, -128, 30, -128, k.C.terra, 6)}
        ${k.box('s', 40, -310, 190, 250, k.in(135, -262, 'keys', 's30 cd'), k.C.card)}${k.pill('s0', 135, -205, '7f3a', k.C.lgreen, 30, true)}${k.t('s1', 135, -130, 'UNIQUE', 's28 m ct ns')}
        ${k.box('p', 300, -310, 160, 100, k.in(380, -250, 'pay 499', 's29'), k.C.lpurple)}${k.arrow('a2', 238, -260, 292, -260, k.C.green, 6)}${k.box('r', 300, -165, 160, 100, k.in(380, -120, 'the same', 's27') + k.in(380, -85, 'receipt', 's27'), k.C.lgreen)}${k.arrow('a3', 238, -115, 292, -115, k.C.terra, 6)}
        ${[['same key, done', 'give the saved answer', 'lgreen'], ['same key, running', 'please wait', 'lamber'], ['same key, other sum', 'error', 'lterra']].map(([n, d, c], i) => k.box('q' + i, -460 + i * 310, -10, 296, 115, k.in(-312 + i * 310, 39, n, 's29') + k.in(-312 + i * 310, 82, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 165, 'write the key first, then call the PSP', 's34')}${k.t('t2', 0, 215, 'a grey button is not enough: the network repeats too', 's30 cd')}${k.t('e', 0, 295, 'one key, one payment', 's40 cg')}`,
      anim: a => { a.pop('c0', 0.4); a.arr('a0', 1, 0.4); a.fin('k0', 1.1); a.pop('s', 1.5); a.pop('s0', 1.8); a.fin('s1', 2.2); a.arr('a2', 2.8, 0.2); a.pop('p', 3); a.pop('c1', 4); a.arr('a1', 4.5, 0.4); a.fin('k1', 4.6); a.flash('s0', 5, 'terra', 3); a.arr('a3', 5.6, 0.2); a.pop('r', 5.8); a.pop('q0', 6.8); a.pop('q1', 7.3); a.pop('q2', 7.8); a.fin('t', 8.6); a.fin('t2', 9.1); a.fin('e', 9.9); }
    },
    {
      name: "The ledger", h2: "The ledger: write everything twice",
      simple: "Money never appears and never disappears. It only moves. So a book keeper writes two lines: here minus 499, there plus 499. If the sum of all lines is not zero, there is a mistake.",
      tech: "**Double entry**: each movement has at least two lines, and their sum is **zero**. Rows are only **added**, never changed. A refund is a **new** pair in the other direction. The **balance** is the sum of the lines, with a cached value beside it. Amounts are **integers** in the smallest unit (49900 paise), and always with a **currency**. No floats. Write all lines of a movement in **one** transaction. For a wallet lock the row of the account or use a version, so that two payments at once cannot spend the same money. A very busy account (the company's own) gets **split** into many sub-accounts.",
      say: "I keep an append-only double-entry ledger where the lines of each transaction sum to zero, with integer minor units. Balances are derived, refunds are new entries, and hot accounts are split into sub-accounts.",
      draw: k => `
        ${k.box('h', -460, -315, 920, 54, ['account', 'minus', 'plus'].map((s, i) => k.in([-250, 60, 320][i], -279, s, 's27 cd')).join(''), k.C.card, 8)}
        ${[['Meena', '49900', '', 'lterra'], ['Billu', '', '48900', 'lgreen'], ['fee', '', '1000', 'lgreen']].map(([n, m, p, c], i) => k.box('r' + i, -460, -250 + i * 74, 920, 64, k.in(-250, -206 + i * 74, n, 's32') + k.in(60, -206 + i * 74, m, 's32 m') + k.in(320, -206 + i * 74, p, 's32 m'), k.C[c], 8)).join('')}
        ${k.t('s', 0, 15, '49900 = 48900 + 1000', 's40 m cg')}
        ${[['refund', 'two new lines, nothing erased', 'lblue'], ['499.00 as a float', 'no: 49900 paise', 'lterra'], ['balance', 'the sum of the lines', 'lgreen']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 55, 296, 115, k.in(-312 + i * 310, 104, n, 's30') + k.in(-312 + i * 310, 148, d, i ? 's27 cd' : 's21 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 225, 'two payments at once? lock the account row', 's32 ct')}${k.t('e', 0, 300, 'money moves, it never appears', 's40 cg')}`,
      anim: a => { a.pop('h', 0.4); a.pop('r0', 1); a.pop('r1', 1.8); a.pop('r2', 2.4); a.fin('s', 3.4); a.flash('r0 r1 r2', 3.6, 'green', 1); a.pop('k0', 5); a.pop('k1', 5.8); a.pop('k2', 6.6); a.fin('t', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Webhooks", h2: "The bank calls you back",
      simple: "You do not stand at the window of the bank all day. They ring you when the money is there. But anybody could ring and say so. So you ask for the secret word.",
      tech: "The browser may close before the answer comes, so do not trust the redirect page. The PSP sends a **webhook** to your server. Rules: check the **signature** (HMAC with a shared secret). Answer **200 quickly**, put the work into a **queue**. The same event can come **twice** and in the **wrong order**, so save the event id and let a **state machine** decide: `created`, `pending`, `succeeded`, `failed`, `refunded`. From `succeeded` there is no way back to `pending`. Did no webhook arrive after some minutes? **Ask** the PSP yourself. Only then give the goods.",
      say: "The webhook is the source of truth, not the browser redirect. I verify the signature, acknowledge fast, deduplicate by event id, and only allow legal state transitions. A poller covers missing webhooks.",
      draw: k => `
        ${k.box('p', -460, -300, 170, 100, k.in(-375, -240, 'PSP', 's36'), k.C.lpurple)}${k.arrow('a0', -282, -250, -190, -250, k.C.green, 6)}${k.box('s', -180, -300, 190, 100, k.in(-85, -254, 'signature', 's28') + k.in(-85, -218, 'right?', 's28 cd'), k.C.lamber)}${k.arrow('a1', 18, -250, 70, -250)}${k.sym('q', 'queue', 145, -250, 130, 70, '')}${k.arrow('a2', 220, -250, 262, -250)}${k.node('w', 320, -250, 'worker', 50, k.C.focus, 24)}${k.t('ok', -85, -170, '200 at once', 's27 cg')}
        ${['created', 'pending', 'succeeded', 'refunded'].map((n, i) => k.box('z' + i, -460 + i * 240, -110, 200, 80, k.in(-360 + i * 240, -60, n, 's30'), [k.C.card, k.C.lamber, k.C.lgreen, k.C.lblue][i], 40) + (i ? k.arrow('y' + i, -254 + (i - 1) * 240, -70, -228 + (i - 1) * 240, -70, k.C.green, 6, 13) : '')).join('')}${k.box('f', -220, 5, 200, 72, k.in(-120, 51, 'failed', 's30'), k.C.lterra, 36)}${k.arrow('yf', -120, -24, -120, -2, k.C.terra, 5, 13)}${k.path('bk', 'M110,-24 C100,40 20,30 -40,-18', k.C.terra, 5)}${k.no('x', 45, 16, 22)}
        ${[['twice', 'known id: skip'], ['wrong order', 'the state decides'], ['never comes', 'ask yourself']].map(([n, d], i) => k.box('k' + i, -460 + i * 310, 110, 296, 105, k.in(-312 + i * 310, 156, n, 's32') + k.in(-312 + i * 310, 196, d, 's27 cd'), k.C.lblue)).join('')}
        ${k.t('e', 0, 290, 'the page in the browser proves nothing', 's38 ct')}`,
      anim: a => { a.pop('p', 0.4); a.arr('a0', 0.9, 0.3); a.pop('s', 1.2); a.arr('a1', 1.8, 0.2); a.pop('q', 2); a.fin('ok', 2.4); a.arr('a2', 2.8, 0.2); a.pop('w', 3); a.pop('z0', 4); a.arr('y1', 4.3, 0.2); a.pop('z1', 4.5); a.arr('y2', 4.8, 0.2); a.pop('z2', 5); a.arr('y3', 5.3, 0.2); a.pop('z3', 5.5); a.arr('yf', 5.9, 0.2); a.pop('f', 6); a.draw('bk', 6.6, 0.4); a.pop('x', 7); a.pop('k0', 7.8); a.pop('k1', 8.2); a.pop('k2', 8.6); a.fin('e', 9.7); }
    },
    {
      name: "Reconcile", h2: "Every night: compare the books",
      simple: "In the evening Billu puts his notebook next to the list of the bank. Line by line. One line is missing? He finds it today, not after a year.",
      tech: "**Reconciliation** is the safety net below everything. The PSP and the bank send a **settlement file** each day. A job compares it with your ledger by the payment id. Three results: **equal**, **missing** on your side (a lost webhook: fix it automatically), **missing** on their side, or a **different amount**: a person must look. Count the differences and set an alarm. The money arrives some days later and minus fees, so book the fee as a line of its own. Good systems also check themselves: is the sum of all ledger lines zero? This is the sentence that shows you have seen a real payment system.",
      say: "Even with idempotency and webhooks things drift, so a daily job reconciles the ledger against the provider's settlement report, auto-fixes known cases and alerts people for the rest.",
      draw: k => `
        ${k.t('h0', -235, -290, 'our book', 's34')}${k.t('h1', 235, -290, 'their list', 's34')}
        ${[['81', '499', '81', '499', 1], ['82', '120', '82', '120', 1], ['', '', '83', '90', 0], ['84', '300', '84', '30', 2]].map(([a, b, c, d, o], i) => (a ? k.box('l' + i, -460, -265 + i * 76, 420, 64, k.in(-350, -221 + i * 76, 'no. ' + a, 's29 m') + k.in(-140, -221 + i * 76, b, 's32 m'), o === 1 ? k.C.lgreen : k.C.lterra, 8) : k.box('l' + i, -460, -265 + i * 76, 420, 64, k.in(-250, -221 + i * 76, 'missing', 's28 ct'), k.C.card, 8)) + k.box('r' + i, 40, -265 + i * 76, 420, 64, k.in(150, -221 + i * 76, 'no. ' + c, 's29 m') + k.in(360, -221 + i * 76, d, 's32 m'), o === 1 ? k.C.lgreen : k.C.lterra, 8) + (o === 1 ? k.ok('o' + i, 0, -233 + i * 76, 24) : k.no('o' + i, 0, -233 + i * 76, 24))).join('')}
        ${[['missing here', 'lost webhook: repair', 'lamber'], ['other amount', 'a person looks', 'lterra'], ['all lines', 'must add up to 0', 'lgreen']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 70, 296, 110, k.in(-312 + i * 310, 118, n, 's32') + k.in(-312 + i * 310, 160, d, 's27 cd'), k.C[c])).join('')}
        ${k.t('t', 0, 230, 'find it today, not after a year', 's32')}${k.t('e', 0, 300, 'trust, but compare every night', 's40 cg')}`,
      anim: a => { a.fin('h0 h1', 0.4); for (let i = 0; i < 4; i++) { a.pop('l' + i, 0.8 + i * 1.2); a.pop('r' + i, 1.1 + i * 1.2); a.pop('o' + i, 1.5 + i * 1.2); } a.pop('k0', 6.4); a.pop('k1', 7); a.pop('k2', 7.6); a.fin('t', 8.4); a.fin('e', 9.2); }
    },
    {
      name: "No answer", h2: "The dangerous case: no answer",
      simple: "You call the bank: \"please send 499\". The line goes dead. Did they hear it? If you say \"failed\", maybe the money is gone. If you simply call again, maybe it goes twice.",
      tech: "A **timeout is not a failure**. It is **unknown**. So the state becomes `pending`, never `failed`. Then ask: \"what happened to key 7f3a?\", or retry with the **same** idempotency key and **exponential backoff** with jitter. After some hours: into the manual queue. If one PSP is down: a **circuit breaker** and a **second provider**, but never send the **same** payment to both while the first one is unknown. Show the user the truth: \"we are checking your payment\". Also say what you would watch: success rate for each provider and bank, age of the oldest pending payment, and differences per day.",
      say: "A timeout means unknown, so I keep the payment pending, query the provider by idempotency key and retry with backoff. I never mark it failed or reroute it to another provider until the state is known.",
      draw: k => `
        ${k.box('a', -460, -300, 180, 100, k.in(-370, -240, 'we', 's38'), k.C.lblue)}${k.box('p', 280, -300, 180, 100, k.in(370, -240, 'PSP', 's38'), k.C.lpurple)}${k.arrow('x', -272, -270, 272, -270, k.C.ink, 6)}${k.t('xt', 0, -290, 'pay 499, key 7f3a', 's29 m')}${k.line('y', 272, -225, 20, -225, k.C.terra, 6, true)}${k.no('n', 0, -225, 28)}
        ${[['"failed"', 'and it was paid', 'lterra'], ['"again"', 'and it is paid twice', 'lterra'], ['"pending"', 'ask with the same key', 'lgreen']].map(([n, d, c], i) => k.box('b' + i, -460 + i * 310, -150, 296, 115, k.in(-312 + i * 310, -102, n, 's36') + k.in(-312 + i * 310, -58, d, 's27 cd'), k.C[c])).join('')}
        ${['1 s', '2 s', '4 s', '8 s', '1 h', 'a person'].map((s, i) => k.pill('t' + i, -385 + i * 148, 20, s, i === 5 ? k.C.lamber : k.C.lblue, 28)).join('')}
        ${k.box('w', -460, 75, 920, 84, k.in(0, 128, 'second provider? only when the first answer is known', 's33'), k.C.focus)}
        ${k.t('m', 0, 210, 'watch: success rate, oldest pending payment', 's30 cd')}${k.t('e', 0, 290, 'no answer is not "no"', 's44 ct')}`,
      anim: a => { a.pop('a p', 0.4, 0.1); a.arr('x', 1, 0.5); a.fin('xt', 1.1); a.show('y', 2); a.pop('n', 2.4); a.pop('b0', 3.4); a.shake('b0', 4); a.pop('b1', 4.6); a.shake('b1', 5.2); a.pop('b2', 5.8); for (let i = 0; i < 6; i++) a.pop('t' + i, 6.6 + i * 0.25); a.pop('w', 8.4); a.fin('m', 9.2); a.fin('e', 10); }
    }
  ],
  qa: [
    ["Do you store the card number?", "No. The PSP takes it directly and gives you a token."],
    ["How do you stop a double payment?", "An idempotency key with a unique constraint, written before the PSP is called."],
    ["What is double entry?", "Each movement has at least two lines, and their sum is zero."],
    ["The PSP does not answer in time. What is the state?", "Pending, because the result is unknown. Ask again with the same key."],
    ["What is reconciliation?", "A regular comparison of your ledger with the list of the provider or bank."]
  ]
});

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
