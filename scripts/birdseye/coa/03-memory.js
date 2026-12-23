BE.chapter({
  n: 3, title: "Caches and speed", lines: ["Caches", "and speed"],
  topics: [["memory pyramid", "locality", "cache lines"], ["hits and misses", "many cores", "devices"]],
  example: "Running example: adding up a big table of numbers",
  blurb: "The memory pyramid with real times, cache lines and locality, hit rate, write-back and coherence, false sharing, and how a CPU talks to a disk.",
  covers: "memory hierarchy, registers, L1, L2 and L3 cache, RAM, SSD and network latency, cache lines, spatial and temporal locality, row and column loops, direct mapped and set associative caches, average memory access time, write-through and write-back, cache coherence and MESI, false sharing, polling, interrupts and DMA",
  intro: "Two loops add the same numbers. One is ten times faster. The Big O is the same. The reason is the memory, and this question tells an interviewer how deep you know your machine.",
  points: ["How long one memory read takes", "Why the order of two loops matters", "What a cache line is", "Why two threads can slow each other down", "What happens when a disk is ready"],
  scenes: [
    {
      name: "The pyramid", h2: "Small and fast, or big and slow",
      simple: "A spoon in your hand, a drawer next to you, the cupboard in the next room, the shop in town. The further away, the more fits in, and the longer it takes.",
      tech: "Rough times: **register** under 1 ns, **L1** cache 1 ns (tens of KB), **L2** about 4 ns (around 1 MB), **L3** 10 to 40 ns (tens of MB, shared), **RAM** about **100 ns**, **SSD** about **100 µs**, same data center **0.5 ms**, hard disk 5 to 10 ms, other side of the world **150 ms**. If one L1 read took one second, RAM would take almost **two minutes**, and an SSD more than **one day**. So the way data lies in memory often matters more than the number of calculations.",
      say: "L1 is about a nanosecond, RAM about 100, an SSD about 100 microseconds, and a data center round trip about half a millisecond. Each level is bigger and slower.",
      draw: k => `
        ${[['register, L1', '1 ns', '1 second', 'lgreen'], ['L2', '4 ns', '4 seconds', 'lgreen'], ['L3', '20 ns', '20 seconds', 'lamber'], ['RAM', '100 ns', '100 seconds', 'lamber'], ['SSD', '100 µs', '1 day', 'lterra'], ['other continent', '150 ms', '5 years', 'lterra']].map(([n, t, h, c], i) => k.box('b' + i, -120 - (120 + i * 32), -310 + i * 78, 240 + i * 64, 66, k.in(-120, -267 + i * 78, n, 's30'), k.C[c], 10) + k.t('t' + i, 260, -267 + i * 78, t, 's30 m') + k.t('h' + i, 405, -267 + i * 78, h, 's27 ca')).join('')}
        ${k.t('r', 260, -325, 'real', 's25 cd')}${k.t('s', 405, -325, 'if L1 = 1 s', 's25 cd')}
        ${k.t('e', 0, 235, 'each step down: bigger, and much slower', 's38 cg')}`,
      anim: a => { a.fin('r s', 0.4); for (let i = 0; i < 6; i++) { a.pop('b' + i, 0.6 + i * 1.2); a.fin('t' + i, 0.9 + i * 1.2); a.fin('h' + i, 1.2 + i * 1.2); } a.fin('e', 8.4); }
    },
    {
      name: "Locality", h2: "Row by row, or column by column?",
      simple: "You read a book line by line, not the first letter of every page. When you take one page from the shelf, you use everything on it before you take the next.",
      tech: "Memory is never read byte by byte. One **cache line** of usually **64 bytes** comes at once: 16 `int` values. **Spatial locality**: the neighbour will be needed soon. **Temporal locality**: the same value will be needed again. A C or Java 2D array lies **row by row**. A loop over the rows uses all 16 numbers of each line. A loop down the columns of a big table loads a new line for almost **every number**: often 5 to 10 times slower, with the same O(n²). For the same reason an array beats a **linked list** in practice.",
      say: "Memory comes in 64-byte cache lines. Row-major traversal uses the whole line, column traversal misses on almost every access. The Big O is the same but the constant is very different.",
      draw: k => {
        const cell = (p, x, y, c) => Array.from({ length: 24 }, (_, i) => k.box(p + i, x + (i % 6) * 66, y + ((i / 6) | 0) * 52, 60, 44, '', c, 6)).join('');
        return k.t('h0', -250, -290, 'row by row', 's34') + cell('a', -445, -265, k.C.card) + k.t('h1', 250, -290, 'column by column', 's34') + cell('b', 55, -265, k.C.card) +
          k.t('r0', -250, 5, 'one load, six numbers', 's30 cg') + k.t('r1', 250, 5, 'one load, one number', 's30 ct') +
          k.box('l', -455, 45, 910, 90, k.in(-330, 101, '64 bytes', 's34 m') + [3, 8, 1, 9, 4, 7, 2, 5].map((v, i) => k.in(-180 + i * 75, 101, v, 's32 m')).join('') + k.in(430, 101, '...', 's30'), k.C.lblue) + k.t('l1', 0, 180, 'one cache line always comes complete', 's30 cd') +
          k.t('e', 0, 270, 'the same O(n²), often 5 to 10 times faster', 's38 cg');
      },
      anim: a => { const all = p => Array.from({ length: 24 }, (_, i) => p + i).join(' '); a.fin('h0 h1', 0.4); a.pop(all('a'), 0.6, 0.01); a.pop(all('b'), 0.8, 0.01); for (let r = 0; r < 4; r++) a.fill([0, 1, 2, 3, 4, 5].map(i => 'a' + (r * 6 + i)).join(' '), 1.8 + r * 0.5, 'lgreen'); a.fin('r0', 3.8); for (let r = 0; r < 4; r++) a.fill('b' + r * 6, 4.6 + r * 0.5, 'lterra'); for (let r = 0; r < 4; r++) a.fill('b' + (r * 6 + 1), 6.6 + r * 0.35, 'lterra'); a.fin('r1', 7.8); a.pop('l', 8.4); a.fin('l1', 8.9); a.fin('e', 9.8); }
    },
    {
      name: "Hit or miss", h2: "Hit or miss, and where does it go?",
      simple: "A small shelf at your desk with ten numbered places. File 23 goes to place 3, because it ends with 3. File 43 wants the same place, so 23 must leave.",
      tech: "**Direct mapped**: each address has exactly one place, quick, but two hot addresses can push each other out. **Fully associative**: any place, but expensive to search. Real caches are **set associative**: 8 or 16 places per set. **Average time** = hit time + miss rate × miss penalty. With 1 ns, 5 % and 100 ns that is **6 ns**. A better hit rate of 99 % gives 2 ns. When a set is full, something like **LRU** decides who leaves. The three kinds of misses: **compulsory** (first time), **capacity** (too small), **conflict** (same place).",
      say: "Average access time is hit time plus miss rate times miss penalty. Real caches are set associative with an LRU-like policy, and misses are compulsory, capacity or conflict misses.",
      draw: k => `
        ${k.cells('c', ['', '', '', '23', '', '', '', '', '', ''], -400, -290, 80, { h: 72, fs: 32, idx: true })}${k.pill('n', 330, -140, 'file 43', k.C.lamber, 32)}${k.arrow('a', 250, -150, -110, -192, k.C.terra, 5)}${k.t('nt', -120, -90, '43 ends with 3 too: 23 must leave', 's30 ct')}
        ${[['one place', 'direct mapped', 'lterra'], ['8 or 16 places', 'set associative', 'lgreen'], ['any place', 'fully associative', 'lamber']].map(([a, b, c], i) => k.box('k' + i, -460 + i * 310, -45, 296, 110, k.in(-312 + i * 310, 2, a, 's32') + k.in(-312 + i * 310, 45, b, 's27 cd'), k.C[c])).join('')}
        ${k.t('f', 0, 130, 'hit time + miss rate x penalty', 's36')}
        ${k.box('v0', -460, 160, 450, 80, k.in(-235, 212, '1 + 5 % x 100 = 6 ns', 's34 m'), k.C.lterra, 12)}${k.box('v1', 10, 160, 450, 80, k.in(235, 212, '1 + 1 % x 100 = 2 ns', 's34 m'), k.C.lgreen, 12)}
        ${k.t('e', 0, 305, 'misses from 5 % to 1 %: three times faster', 's36 cg')}`,
      anim: a => { a.pop('c_0 c_1 c_2 c_3 c_4 c_5 c_6 c_7 c_8 c_9', 0.4, 0.05); a.pop('n', 1.6); a.arr('a', 2.1, 0.5); a.shake('c_3', 2.7); a.fill('c_3', 2.9, 'lamber'); a.fin('nt', 3); a.pop('k0', 4.2); a.pop('k2', 4.9); a.pop('k1', 5.6); a.flash('k1', 6, 'green', 3); a.fin('f', 6.8); a.pop('v0', 7.5); a.pop('v1', 8.3); a.fin('e', 9.3); }
    },
    {
      name: "Many cores", h2: "Many cores, many copies",
      simple: "Two people have a copy of the shopping list. One adds milk to his copy. The other one must hear \"your copy is old\", or he comes home without milk.",
      tech: "Each core has its own L1 and L2, so one value can have several copies. **Write-through** writes to the next level at once, **write-back** only when the line leaves (faster, the usual choice). The hardware keeps copies equal: **cache coherence**, for example with **MESI**: a line is Modified, Exclusive, Shared or Invalid. If one core writes, the copies of the others become **invalid**. **False sharing**: two threads change two **different** counters in the **same cache line**, and the line jumps between the cores all the time. Fix: keep them 64 bytes apart (**padding**).",
      say: "MESI keeps caches coherent by invalidating other copies on a write. False sharing happens when independent variables share a cache line, and I fix it with padding or per-thread counters.",
      draw: k => `
        ${[-235, 235].map((x, i) => k.box('k' + i, x - 180, -310, 360, 100, k.in(x, -248, 'core ' + (i + 1), 's36'), k.C.focus) + k.box('c' + i, x - 180, -190, 360, 100, k.in(x, -150, 'its cache', 's26 cd'), k.C.lgreen) + k.seq('v' + i, x, -108, i ? ['x = 5', 'invalid', 'x = 6'] : ['x = 5', 'x = 6', 'x = 6'], 's32 m')).join('')}
        ${k.box('m', -300, -45, 600, 76, k.in(0, 6, 'memory', 's32'), k.C.card)}${k.arrow('w', -45, -140, 45, -140, k.C.terra, 6)}
        ${k.t('h', 0, 90, 'false sharing: two counters, one line', 's34')}
        ${k.box('l', -330, 115, 660, 84, '', k.C.lblue)}${k.box('p0', -310, 127, 150, 60, k.in(-235, 168, 'a++', 's32 m'), k.C.lamber, 8)}${k.box('p1', -140, 127, 150, 60, k.in(-65, 168, 'b++', 's32 m'), k.C.lpurple, 8)}${k.t('lt', 170, 168, '64 bytes', 's28 ns cd')}
        ${k.t('q', 0, 245, 'every write throws away the copy of the other core', 's30 ct')}${k.t('e', 0, 305, 'fix: one counter per thread, add them at the end', 's34 cg')}`,
      anim: a => { a.pop('k0 k1', 0.4, 0.1); a.pop('c0 c1', 0.8, 0.1); a.seq('v0', 0, 1.2); a.seq('v1', 0, 1.2); a.pop('m', 1.5); a.seq('v0', 1, 2.8); a.bump('c0', 2.8); a.arr('w', 3.1, 0.3); a.seq('v1', 1, 3.5); a.fill('c1', 3.5, 'lterra'); a.seq('v1', 2, 4.9); a.fill('c1', 4.9, 'lgreen'); a.fin('h', 5.8); a.pop('l', 6.2); a.pop('p0 p1', 6.5, 0.1); a.fin('lt', 6.8); a.flash('p0', 7.2, 'terra', 1); a.flash('p1', 7.7, 'terra', 1); a.flash('p0', 8.2, 'terra', 1); a.fin('q', 8.4); a.fin('e', 9.4); }
    },
    {
      name: "Devices", h2: "Polling, interrupts and DMA",
      simple: "You wait for a parcel. Polling: you open the door every minute. Interrupt: the bell rings. DMA: the postman even puts the things into your cupboard, and rings only at the end.",
      tech: "**Polling**: the CPU asks again and again. Wasteful, but the fastest answer when data comes all the time (very fast network cards). **Interrupt**: the device sends a signal, the CPU saves its work, runs a small **handler** and continues. **DMA** (direct memory access): a helper copies the data between device and RAM **without the CPU**, and sends one interrupt at the end. So while a file loads, your program can sleep and others run. This is what makes `async` I/O in Node.js possible: nobody stands at the door and waits.",
      say: "With interrupts the device notifies the CPU, and with DMA the data moves to memory without using the CPU. Polling only makes sense at very high event rates.",
      draw: k => `
        ${[['polling', 'ready? ready? ready?', 'lterra'], ['interrupt', 'the bell rings', 'lamber'], ['DMA', 'copied for you, then a bell', 'lgreen']].map(([n, d, c], i) => k.box('b' + i, -460 + i * 310, -315, 296, 130, k.in(-312 + i * 310, -262, n, 's36') + k.in(-312 + i * 310, -212, d, i > 1 ? 's24' : 's27'), k.C[c])).join('')}
        ${k.box('cpu', -460, -130, 200, 110, k.in(-360, -62, 'CPU', 's38'), k.C.focus)}${k.box('ram', 260, -130, 200, 110, k.in(360, -62, 'RAM', 's38'), k.C.lblue)}${k.box('dma', -90, -60, 180, 80, k.in(0, -8, 'DMA', 's34'), k.C.lgreen)}${k.sym('d', 'db', 0, 120, 90, 96, 'SSD', 's28')}
        ${k.arrow('a0', 0, 68, 0, 28, k.C.green, 7)}${k.arrow('a1', 96, -30, 252, -62, k.C.green, 7)}${k.arrow('a2', -96, -30, -252, -62, k.C.terra, 5)}${k.sym('bell', 'bell', -170, -100, 44, 48, '')}
        ${k.dot('x', 0, 100, k.C.green, 18)}${k.t('w', -360, 25, 'does other work', 's28 cg')}
        ${k.t('e', 0, 260, 'this is why one Node.js process can serve thousands', 's36 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('b1', 1.4); a.pop('b2', 2.4); a.pop('cpu ram dma d', 3.6, 0.1); a.fin('w', 4.6); a.arr('a0', 5, 0.3); a.arr('a1', 5.4, 0.4); a.fly('x', [[0, 100], [0, -20], [360, -75]], 5.9, 0.7); a.arr('a2', 7.5, 0.4); a.pop('bell', 7.9); a.shake('bell', 8.3); a.fin('e', 9.2); }
    },
    {
      name: "Make it fast", h2: "How to make a program faster",
      simple: "Do not polish the door of a slow car. First find out what is slow: the engine, the tyres, or the traffic. Then fix that one thing.",
      tech: "Step 1: **measure** with a profiler, because guesses are usually wrong. Step 2: a better **algorithm**: O(n²) to O(n log n) beats every trick. Step 3: do **less I/O**: batch it, cache it. One network trip costs as much as thousands of RAM reads. Step 4: **memory layout**: arrays instead of pointers, smaller objects, fewer copies. Step 5: **parallel**: more threads, SIMD, a GPU. Then measure again. This order also is a good answer to \"your API is slow, what do you do?\".",
      say: "I measure first, then fix the algorithm, then reduce I/O with batching and caching, then the memory layout, and use parallelism last. After every change I measure again.",
      draw: k => [['1. measure', 'profiler, not guessing', 'focus'], ['2. algorithm', 'O(n²) to O(n log n)', 'lgreen'], ['3. less I/O', 'batch, cache', 'lgreen'], ['4. memory layout', 'arrays, fewer copies', 'lamber'], ['5. parallel', 'threads, SIMD, GPU', 'lpurple']].map(([a, b, c], i) => k.box('s' + i, -460 + i * 60, -315 + i * 100, 680, 84, k.in(-300 + i * 60, -262 + i * 100, a, 's34') + k.in(20 + i * 60, -262 + i * 100, b, 's29 cd'), k.C[c])).join('') + k.path('l', 'M470,120 C500,-60 420,-230 250,-272', k.C.terra, 6) + k.t('lt', 380, -300, 'measure again', 's28 ct') + k.t('e', 0, 280, 'one network trip = thousands of RAM reads', 's36 cg'),
      anim: a => { for (let i = 0; i < 5; i++) a.pop('s' + i, 0.5 + i * 1.3); a.draw('l', 7, 0.8); a.fin('lt', 7.8); a.fin('e', 8.8); }
    }
  ],
  qa: [
    ["How long does one RAM read take, about?", "Around 100 nanoseconds, about 100 times longer than L1."],
    ["Why is a loop over columns slow in C?", "The array lies row by row, so almost every step needs a new cache line."],
    ["Hit time 1 ns, miss rate 5 %, penalty 100 ns. Average?", "1 + 0.05 x 100 = 6 ns."],
    ["What is false sharing?", "Two threads write different variables in the same cache line, so the line jumps between the cores."],
    ["What does DMA do?", "It copies data between a device and memory without the CPU, and sends one interrupt at the end."]
  ]
});
