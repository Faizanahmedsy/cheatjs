BE.chapter({
  n: 4, title: "Locks and deadlocks", lines: ["Locks and", "deadlocks"],
  topics: [["race condition", "mutex", "semaphore"], ["producer-consumer", "deadlock", "the fix"]],
  example: "Running example: one bank account, two phones",
  blurb: "Race conditions, mutex, semaphore, producer and consumer, the four deadlock conditions and the fix.", lesson: "synchronization",
  covers: "race condition, critical section, mutex, semaphore, producer-consumer, deadlock conditions, lock ordering, Banker's algorithm",
  intro: "When two threads touch the same data at the same time, strange bugs appear. They happen once in a thousand runs, so you must find them by thinking, not by testing.",
  points: ["How money disappears", "A lock with one key", "A semaphore with many keys", "Waiting without wasting time", "Four conditions of deadlock"],
  scenes: [
    {
      name: "Race condition", h2: "Race condition: the lost money",
      simple: "Two people read the same balance, 100. Each adds 50 and writes 150. Two deposits, but the account shows 150 and not 200.",
      tech: "`balance = balance + 50` is three steps: **read, add, write**. If two threads mix their steps, one update is lost. A **race condition** means the result depends on timing. The code that touches shared data is the **critical section**. A good solution gives **mutual exclusion** (one at a time), **progress** (a free section can be entered) and **bounded waiting** (nobody waits for ever).",
      say: "An increment is read, modify and write, so two threads can overwrite each other. The critical section needs mutual exclusion, progress and bounded waiting.",
      draw: k => `
        ${k.box('b', -120, -310, 240, 110, k.in(0, -272, 'balance', 's26 cd'), k.C.focus)}${k.seq('v', 0, -222, ['100', '150', '150'], 's46')}
        ${k.t('n1', -290, -160, 'thread 1', 's32')}${k.t('n2', 290, -160, 'thread 2', 's32')}
        ${[['read 100', 0], ['add 50', 1], ['write 150', 2]].map(([s, i]) => k.pill('l' + i, -290, -100 + i * 85, s, k.C.lblue, 32) + k.pill('r' + i, 290, -100 + i * 85, s, k.C.lgreen, 32)).join('')}
        ${k.no('x', 0, 65, 36)}
        ${k.t('w', 0, 170, 'two deposits of 50, but only 150', 's38 ct')}
        ${k.t('e', 0, 260, 'the result depends on timing: a race condition', 's34')}`,
      anim: a => { a.pop('b', 0.4); a.seq('v', 0, 0.8); a.fin('n1 n2', 1); a.pop('l0', 1.8); a.pop('r0', 2.6); a.pop('l1', 3.5); a.pop('r1', 4.1); a.pop('l2', 5); a.seq('v', 1, 5.4); a.pop('r2', 6.1); a.seq('v', 2, 6.5); a.bump('b', 6.6, 1.1); a.pop('x', 7.3); a.fin('w', 7.7); a.fin('e', 8.8); }
    },
    {
      name: "Mutex", h2: "Mutex: one key for one room",
      simple: "A small shop has one toilet key. You take it, use the room and give it back. The next person waits. Only the person who has the key can return it.",
      tech: "A **mutex** (mutual exclusion lock) lets **one** thread in. The thread that locks it must unlock it: this is **ownership**. Others **sleep** until it is free. A **spinlock** keeps checking in a loop instead. That wastes CPU, but it is quicker when the wait is very short on many cores. Keep the locked part **small**, never do slow network calls inside it, and always unlock in a `finally` block.",
      say: "A mutex lets one owner into the critical section, and waiting threads sleep. I keep the section short and release the lock in a finally block.",
      draw: k => `
        ${k.sym('g', 'gate', 0, -150, 230, 240, '')}${k.t('gt', 0, 10, 'critical section', 's30')}
        ${k.dot('a', -330, -120, k.C.blue, 30)}${k.dot('b', -400, -120, k.C.green, 30)}${k.sym('key', 'key', 0, -300, 120, 60, '')}
        ${k.seq('s', 280, -170, ['locked by blue', 'free again', 'locked by green'], 's32')}
        ${k.t('z', -400, -60, 'sleeps', 's26 cd')}
        ${k.code('c', -330, 60, ['lock();', 'try { balance = balance + 50; }', 'finally { unlock(); }'], 660, 28)}
        ${k.t('e', 0, 290, 'one at a time: now the total is 200', 's36 cg')}`,
      anim: a => { a.pop('g', 0.4); a.fin('gt', 0.7); a.pop('key', 0.9); a.fly('a', [[-330, -120], [-190, -120]], 1.4, 0.5, true); a.pop('c', 1.9); a.fly('b', [[-440, -120], [-400, -120]], 2.2, 0.4, true); a.seq('s', 0, 3); a.hl('c', 0, 3, 28); a.fly('a', [[-190, -120], [0, -110]], 3.1, 0.6, true); a.dim('key', 3.2, 0.2); a.fin('z', 3.8); a.hl('c', 1, 4.4, 28); a.hl('c', 2, 5.6, 28); a.fly('a', [[0, -110], [190, -60]], 5.8, 0.6); a.fin('key', 6.3); a.seq('s', 1, 6.3); a.out('z', 6.6); a.fly('b', [[-400, -120], [0, -110]], 7.1, 0.7, true); a.dim('key', 7.4, 0.2); a.seq('s', 2, 7.6); a.fin('e', 8.8); }
    },
    {
      name: "Semaphore", h2: "Semaphore: a counter of free places",
      simple: "A car park has three places and a sign with the number of free ones. Each car makes it smaller by one. At zero, the next car waits at the gate.",
      tech: "A **semaphore** is a counter with two atomic actions. **wait (P)** makes it smaller, and blocks when it is zero. **signal (V)** makes it bigger and wakes a waiting thread. A **counting** semaphore limits access to **N** things, such as 10 database connections. A **binary** semaphore is 0 or 1. It is **not the same as a mutex**: a semaphore has **no owner**, so another thread may signal it. That makes it good for telling a thread \"it is ready\".",
      say: "A mutex is a lock with an owner. A semaphore is a counter without an owner, used to limit N resources or to signal between threads.",
      draw: k => `
        ${k.t('h', -430, -305, 'free places', 's30 st')}${k.seq('n', -350, -140, ['3', '2', '1', '0', '1', '0'], 'huge')}
        ${[0, 1, 2].map(i => k.box('p' + i, -90 + i * 175, -290, 155, 150, '', k.C.card)).join('')}
        ${[0, 1, 2].map(i => k.dot('c' + i, -440, -70, [k.C.blue, k.C.green, k.C.amber][i], 38)).join('')}${k.dot('c3', -440, -70, k.C.terra, 38)}
        ${k.t('w', 0, -30, 'zero: the next one waits', 's32 ct')}
        ${k.box('m', -430, 20, 410, 150, k.in(-225, 72, 'mutex', 's36') + k.in(-225, 112, '1 key, has an owner', 's28 cd') + k.in(-225, 148, 'protects data', 's28 cd'), k.C.lblue)}${k.box('s', 20, 20, 410, 150, k.in(225, 72, 'semaphore', 's36') + k.in(225, 112, 'N places, no owner', 's28 cd') + k.in(225, 148, 'limits or signals', 's28 cd'), k.C.lgreen)}
        ${k.t('e', 0, 265, 'pool of 10 connections? a semaphore of 10', 's34 cg')}`,
      anim: a => { a.fin('h', 0.4); a.seq('n', 0, 0.6); a.pop('p0 p1 p2', 0.8, 0.1); for (let i = 0; i < 3; i++) { a.fly('c' + i, [[-440, -70], [-12 + i * 175, -215]], 2 + i * 0.8, 0.6, true); a.seq('n', i + 1, 2.5 + i * 0.8); } a.fly('c3', [[-440, -70], [-200, -70]], 4.6, 0.5, true); a.fin('w', 5); a.fly('c0', [[-12, -215], [-12, -380]], 6, 0.5); a.seq('n', 4, 6.4); a.fly('c3', [[-200, -70], [-12, -215]], 6.9, 0.6, true); a.out('w', 6.9); a.seq('n', 5, 7.4); a.pop('m', 8.2); a.pop('s', 8.9); a.fin('e', 10); }
    },
    {
      name: "Producer consumer", h2: "Producer and consumer: a shelf in the middle",
      simple: "The baker puts bread on a shelf with four places, and the seller takes it. If the shelf is full, the baker rests. If it is empty, the seller rests. Nobody keeps asking.",
      tech: "Use a **bounded buffer** with three tools: a semaphore `empty = N`, a semaphore `full = 0`, and a **mutex** for the buffer. The producer waits on `empty`, then locks. The consumer waits on `full`, then locks. If you **lock first and then wait**, you can sleep while holding the lock, and everything stops. The other way is a **condition variable**: check in a `while` loop, not an `if`, because a thread can wake without a reason (**spurious wakeup**).",
      say: "I use two semaphores, empty and full, plus a mutex. The order matters: wait on the semaphore first, then take the mutex, or it can deadlock.",
      draw: k => `
        ${k.t('p', -350, -250, 'baker', 's34')}${k.sym('pu', 'user', -350, -180, 90, 108, '')}${k.t('c', 350, -250, 'seller', 's34')}${k.sym('cu', 'user', 350, -180, 90, 108, '')}
        ${k.cells('s', ['', '', '', ''], -230, -235, 115, { h: 110, fill: k.C.card })}
        ${[0, 1, 2, 3].map(i => k.dot('b' + i, -350, -180, k.C.amber, 34)).join('')}
        ${k.seq('m', 0, -70, ['shelf is empty: seller rests', 'baker puts bread', 'shelf is full: baker rests', 'seller takes bread'], 's36')}
        ${k.code('x', -430, -20, ['wait(empty);', 'lock(); add(item); unlock();', 'signal(full);'], 420, 23)}${k.code('y', 10, -20, ['wait(full);', 'lock(); take(); unlock();', 'signal(empty);'], 420, 23)}
        ${k.t('t', 0, 185, 'wait first, then lock', 's38 cg')}
        ${k.t('e', 0, 260, 'lock first, then wait: everybody stops', 's32 ct')}`,
      anim: a => { a.fin('p c', 0.4); a.pop('pu cu', 0.5, 0.1); a.pop('s_*', 1, 0.06); a.seq('m', 0, 1.6); a.dim('cu', 1.8, 0.3); a.seq('m', 1, 3); a.fin('cu', 3.6); for (let i = 0; i < 4; i++) a.fly('b' + i, [[-350, -180], [-172 + (3 - i) * 115, -180]], 3 + i * 0.5, 0.45, true); a.seq('m', 2, 5.3); a.dim('pu', 5.4, 0.3); a.seq('m', 3, 6.6); a.fly('b0', [[173, -180], [350, -180]], 6.6, 0.5); a.fin('pu', 7); a.pop('x', 7.6); a.pop('y', 8.2); a.fin('t', 9.2); a.fin('e', 10); }
    },
    {
      name: "Deadlock", h2: "Deadlock: nobody can move",
      simple: "Two people eat with one spoon and one fork. One holds the spoon and waits for the fork. The other holds the fork and waits for the spoon. Both wait for ever.",
      tech: "A deadlock needs **all four** conditions. **Mutual exclusion**: only one can use a thing. **Hold and wait**: keep one, ask for another. **No preemption**: nobody can take it away. **Circular wait**: A waits for B, and B waits for A. In a **resource graph** this is a cycle. With one copy of each resource, a cycle always means deadlock. With several copies, it only means it is possible.",
      say: "Deadlock needs mutual exclusion, hold and wait, no preemption and circular wait. If I break any one of them, deadlock cannot happen.",
      draw: k => `
        ${k.node('a', -200, -190, 'T1', 62, k.C.lblue, 40)}${k.node('b', 200, -190, 'T2', 62, k.C.lgreen, 40)}
        ${k.pill('x', 0, -300, 'lock X', k.C.focus, 32)}${k.pill('y', 0, -80, 'lock Y', k.C.focus, 32)}
        ${k.arrow('h1', -72, -290, -155, -240, k.C.green, 7)}${k.arrow('w1', -150, -145, -76, -95, k.C.terra, 7)}${k.arrow('h2', 72, -90, 155, -140, k.C.green, 7)}${k.arrow('w2', 150, -235, 76, -285, k.C.terra, 7)}
        ${k.t('l1', -360, -220, 'has X', 's28 cg')}${k.t('l2', -360, -165, 'wants Y', 's28 ct')}${k.t('l3', 360, -220, 'has Y', 's28 cg')}${k.t('l4', 360, -165, 'wants X', 's28 ct')}
        ${['only one can use it', 'hold one, wait for another', 'nobody can take it away', 'they wait in a circle'].map((s, i) => k.pill('c' + i, i % 2 ? 215 : -215, 30 + (i >> 1) * 80, s, k.C.lterra, 28)).join('')}
        ${k.t('e', 0, 235, 'all four at once = deadlock', 's38')}`,
      anim: a => { a.pop('a b', 0.4, 0.1); a.pop('x y', 1, 0.1); a.arr('h1', 1.8, 0.4); a.fin('l1', 1.9); a.arr('h2', 2.5, 0.4); a.fin('l3', 2.6); a.arr('w1', 3.4, 0.4); a.fin('l2', 3.5); a.arr('w2', 4.1, 0.4); a.fin('l4', 4.2); a.shake('a b', 5); for (let i = 0; i < 4; i++) a.pop('c' + i, 6 + i * 0.7); a.fin('e', 9.2); }
    },
    {
      name: "The fix", h2: "How to stop deadlocks",
      simple: "Make one rule: everybody takes the spoon first, then the fork. Now nobody can hold the fork and wait for the spoon.",
      tech: "**Prevention**: break one condition. The usual way is **lock ordering**: always take locks in the same order, such as by account ID, so there is no circle. **Avoidance**: give a resource only if the system stays in a **safe state** (**Banker's algorithm**), which needs the maximum needs in advance, so it is rare in practice. **Detection and recovery**: databases find the cycle and roll back one **victim**. **Timeouts** with `tryLock` also help. Most operating systems just ignore the problem for user programs (the **ostrich** approach).",
      say: "In code I use a global lock order and short transactions. Databases detect the cycle and abort one transaction, so the app must retry it.",
      draw: k => `
        ${k.t('h', 0, -310, 'transfer between account 7 and account 3', 's32')}
        ${k.box('b', -430, -275, 410, 180, k.in(-225, -225, 'bad', 's34 ct') + k.in(-225, -175, 'T1: lock 7, then 3', 's30') + k.in(-225, -128, 'T2: lock 3, then 7', 's30'), k.C.lterra)}
        ${k.box('g', 20, -275, 410, 180, k.in(225, -225, 'good: small one first', 's28 cg') + k.in(225, -175, 'T1: lock 3, then 7', 's30') + k.in(225, -128, 'T2: lock 3, then 7', 's30'), k.C.lgreen)}
        ${k.no('x', -40, -270, 30)}${k.ok('o', 410, -270, 30)}
        ${[['prevent', 'same lock order'], ['avoid', 'give only if safe'], ['detect', 'stop one, try again']].map(([n, d], i) => k.box('w' + i, -430 + i * 293, -50, 274, 150, k.in(-293 + i * 293, 10, n, 's36') + k.in(-293 + i * 293, 60, d, 's26 cd'), [k.C.lamber, k.C.lblue, k.C.lpurple][i])).join('')}
        ${k.t('e', 0, 205, 'in code: one fixed order for all locks', 's38 cg')}`,
      anim: a => { a.fin('h', 0.4); a.pop('b', 0.9); a.pop('x', 1.9); a.shake('b', 2.1); a.pop('g', 3.1); a.pop('o', 4.1); a.pop('w0', 5.2); a.pop('w1', 6); a.pop('w2', 6.8); a.fin('e', 8.2); }
    }
  ],
  qa: [
    ["Why is balance = balance + 50 not safe?", "It is read, add and write. Two threads can mix these steps and lose one update."],
    ["Mutex or semaphore for 10 connections?", "A counting semaphore set to 10. A mutex lets in only one."],
    ["What are the four conditions of deadlock?", "Mutual exclusion, hold and wait, no preemption, circular wait."],
    ["What is the easiest way to prevent deadlock in code?", "Always take locks in the same order."],
    ["Why check a condition in a while loop, not an if?", "A thread can wake without a reason, or another one may take the item first."]
  ]
});
