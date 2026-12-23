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
