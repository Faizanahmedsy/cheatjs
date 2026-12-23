BE.chapter({
  n: 5, title: "Memory", lines: ["Memory"],
  topics: [["virtual memory", "paging", "TLB"], ["page fault", "replacement", "thrashing"]],
  example: "Running example: books, a desk and a library",
  blurb: "Virtual memory, paging, the TLB, page faults, page replacement and thrashing.", lesson: "memory-management",
  covers: "virtual memory, paging, page table, TLB, page fault, FIFO, LRU and clock replacement, Belady's anomaly, thrashing",
  intro: "Every program thinks it has the whole memory for itself. This is a useful lie, and the OS tells it with pages. Understand this and most memory questions become easy.",
  points: ["Why addresses are not real", "Pages and frames", "A small cache for addresses", "What a page fault is", "Which page to throw out"],
  scenes: [
    {
      name: "Virtual memory", h2: "Virtual memory: every program has its own map",
      simple: "Every hotel guest says \"room service to my room\". The desk knows which real room that is. Two guests can both say \"my room\" and never meet.",
      tech: "A program uses **virtual addresses**. The hardware (**MMU**) translates each one to a **physical address** in RAM, using a table for that process. This gives **isolation** (one process cannot see another), an address space that can be **bigger than RAM**, **sharing** of libraries, and simple loading. **32-bit** programs can address 4 GB. 64-bit CPUs usually use 48 bits, which is 256 TB.",
      say: "Virtual memory gives each process its own address space. The MMU maps virtual to physical addresses, which gives isolation and lets programs be larger than RAM.",
      draw: k => `
        ${k.t('h1', -330, -300, 'program A', 's32')}${k.t('h2', 330, -300, 'program B', 's32')}${k.t('h3', 0, -300, 'real memory', 's32')}
        ${k.cells('a', ['100'], -400, -270, 140, { h: 90, fs: 38, fill: k.C.lblue })}${k.cells('b', ['100'], 260, -270, 140, { h: 90, fs: 38, fill: k.C.lgreen })}
        ${['', '7100', '', '3100', ''].map((v, i) => k.box('m' + i, -100, -275 + i * 78, 200, 72, k.in(0, -226 + i * 78, v, 's34 m'), k.C.card, 8)).join('')}
        ${k.arrow('x', -255, -225, -112, -165, k.C.blue, 7)}${k.arrow('y', 255, -225, 112, -10, k.C.green, 7)}
        ${k.t('n', -330, -140, 'both say 100', 's30 ca')}${k.t('n2', 330, -140, 'two real places', 's30 ca')}
        ${k.pill('p1', -300, 190, 'safe from each other', k.C.lgreen, 26)}${k.pill('p2', 20, 190, 'bigger than RAM', k.C.lamber, 26)}${k.pill('p3', 305, 190, 'can share code', k.C.lblue, 26)}
        ${k.t('e', 0, 285, 'the MMU translates every address', 's36 cg')}`,
      anim: a => { a.fin('h1 h2 h3', 0.4); a.pop('a_0 b_0', 0.8, 0.1); a.pop('m0 m1 m2 m3 m4', 1.3, 0.05); a.fin('n', 2.4); a.arr('x', 3.2, 0.6); a.fill('m1', 3.7, 'lblue'); a.arr('y', 4.4, 0.6); a.fill('m3', 4.9, 'lgreen'); a.fin('n2', 5.2); a.pop('p1', 6.2); a.pop('p2', 6.8); a.pop('p3', 7.4); a.fin('e', 8.4); }
    },
    {
      name: "Paging", h2: "Paging: cut memory into equal pieces",
      simple: "Cut a long book into pages and put them in any free slots. A list says which page is in which slot. You never need one long empty shelf.",
      tech: "Virtual memory is cut into **pages**, usually **4 KB**, and RAM into **frames** of the same size. The **page table** maps page number to frame number. An address is **page number + offset**, and the offset never changes. With 4 KB pages the offset is 12 bits. Equal pieces remove **external fragmentation** (small useless holes), but the last page may be half empty: **internal fragmentation**. **Segmentation** uses pieces with a meaning and different sizes, and brings external fragmentation back. Big page tables are stored in **several levels**.",
      say: "Paging maps fixed-size pages to frames, so there is no external fragmentation, only a little internal fragmentation in the last page.",
      draw: k => `
        ${k.t('h1', -350, -300, 'pages', 's30')}${k.t('h2', 0, -300, 'page table', 's30')}${k.t('h3', 350, -300, 'frames', 's30')}
        ${[0, 1, 2, 3].map(i => k.box('p' + i, -430, -275 + i * 82, 160, 74, k.in(-350, -225 + i * 82, 'page ' + i, 's30'), [k.C.lblue, k.C.lgreen, k.C.lamber, k.C.lpurple][i], 8)).join('')}
        ${[5, 1, 3, 0].map((f, i) => k.box('t' + i, -100, -275 + i * 82, 200, 74, k.in(0, -225 + i * 82, i + ' → ' + f, 's34 m'), k.C.card, 8)).join('')}
        ${[0, 1, 2, 3, 4, 5].map(i => k.box('f' + i, 270, -275 + i * 56, 160, 50, k.in(350, -240 + i * 56, 'frame ' + i, 's24'), k.C.card, 8)).join('')}
        ${k.box('ad', -330, 90, 660, 90, k.in(-150, 147, 'page number', 's34') + k.in(190, 147, 'offset', 's34') + `<line x1="60" y1="90" x2="60" y2="180" stroke="${k.C.ink}" stroke-width="4"/>`, k.C.focus)}
        ${k.t('o1', -135, 218, 'is translated', 's28 ca')}${k.t('o2', 195, 218, 'stays the same', 's28 cg')}
        ${k.t('e', 0, 300, 'pages can go in any free frame', 's36 cg')}`,
      anim: a => { a.fin('h1 h3', 0.4); a.pop('p0 p1 p2 p3', 0.7, 0.05); a.pop('f0 f1 f2 f3 f4 f5', 1.2, 0.04); a.fin('h2', 2); const F = [5, 1, 3, 0], c = ['lblue', 'lgreen', 'lamber', 'lpurple']; for (let i = 0; i < 4; i++) { a.pop('t' + i, 2.4 + i * 0.8); a.fill('f' + F[i], 2.8 + i * 0.8, c[i]); a.bump('f' + F[i], 2.9 + i * 0.8, 1.1); } a.pop('ad', 6.4); a.fin('o1', 7.2); a.fin('o2', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "TLB", h2: "TLB: remember the last addresses",
      simple: "Looking in the hotel list every time is slow. So the porter keeps a small card with the rooms he visited just now. Most of the time the answer is on the card.",
      tech: "Without help, each memory access needs **extra** accesses to read the page table. The **TLB** (translation lookaside buffer) is a small, very fast cache of recent translations inside the CPU. A **hit** is almost free. A **miss** walks the page table. It works because programs reuse nearby addresses: **locality**. Example: TLB 1 ns, memory 100 ns, hit rate 90%, one-level table. Average = 0.9 × 101 + 0.1 × 201 = **111 ns**. A process switch may clear the TLB.",
      say: "The TLB caches recent page-to-frame translations. Thanks to locality most lookups hit, so paging costs little.",
      draw: k => `
        ${k.pill('c', -350, -200, 'CPU', k.C.focus, 40)}${k.box('t', -180, -280, 240, 160, k.in(-60, -215, 'TLB', 's40') + k.in(-60, -165, 'small and fast', 's26 cd'), k.C.lgreen)}${k.box('p', -180, -20, 240, 130, k.in(-60, 35, 'page table', 's32') + k.in(-60, 78, 'in RAM: slow', 's26 cd'), k.C.lterra)}${k.sym('m', 'server', 330, -160, 110, 154, 'memory', 's28')}
        ${k.arrow('a1', -285, -200, -192, -200)}${k.arrow('a2', 72, -200, 262, -190, k.C.green, 7)}${k.arrow('a3', -60, -112, -60, -32, k.C.terra, 7)}${k.arrow('a4', 72, 25, 262, -95, k.C.terra, 7)}
        ${k.t('h', 165, -225, 'hit', 's34 cg')}${k.t('x', 0, -60, 'miss', 's34 ct')}
        ${k.dot('d', -350, -260, k.C.amber, 18)}
        ${k.pill('n1', -235, 190, 'hit: 1 + 100 = 101 ns', k.C.lgreen, 25)}${k.pill('n2', 195, 190, 'miss: 1 + 100 + 100 = 201 ns', k.C.lterra, 25)}
        ${k.t('e', 0, 285, '90% hits → 111 ns on average', 's38 cg')}`,
      anim: a => { a.pop('c', 0.4); a.pop('t', 0.8); a.pop('p', 1.2); a.pop('m', 1.6); a.arr('a1', 2.1, 0.4); a.arr('a2', 2.8, 0.5); a.fin('h', 3); a.fly('d', [[-350, -260], [-60, -200], [330, -160]], 3.5, 0.5); a.pop('n1', 4.7); a.arr('a3', 5.5, 0.4); a.fin('x', 5.6); a.arr('a4', 6, 0.5); a.fly('d', [[-350, -260], [-60, -200], [-60, 40], [330, -140]], 6.6, 0.5); a.pop('n2', 8.4); a.fin('e', 9.4); }
    },
    {
      name: "Page fault", h2: "Page fault: the page is not on the desk",
      simple: "You need a book that is not on your desk. You stop, walk to the library, bring it, and go on reading at the same line.",
      tech: "Pages are loaded only when they are needed: **demand paging**. If a page is not in RAM, the MMU raises a **page fault**. The OS checks that the address is valid (if not: **segmentation fault**), finds a free frame, reads the page from disk, updates the table and **runs the same instruction again**. Disk is thousands of times slower than RAM, so even a few faults hurt. A **minor** fault needs no disk, because the page is already in memory. `fork` uses **copy-on-write**: pages are shared until someone writes.",
      say: "A page fault is a trap for a page that is not in memory. The OS loads it, updates the page table and restarts the instruction. It is not always an error.",
      draw: k => `
        ${k.box('r', -430, -310, 330, 190, k.in(-265, -265, 'desk (RAM)', 's30'), k.C.lgreen)}${k.box('d', 100, -310, 330, 190, k.in(265, -265, 'library (disk)', 's30'), k.C.lamber)}
        ${k.cells('p', ['A', 'B'], -405, -235, 85, { h: 90, fs: 38 })}${k.box('c', 222, -235, 85, 90, k.in(264, -177, 'C', 's38'), k.C.focus, 10)}
        ${['need page C: not here', 'the OS stops the program', 'find a free place', 'read it from disk (slow)', 'update the table, run again'].map((s, i) => k.pill('s' + i, 0, -75 + i * 66, (i + 1) + '. ' + s, i === 3 ? k.C.lterra : k.C.card, 30)).join('')}
        ${k.t('e', 0, 285, 'a normal event, but a slow one', 's36 cg')}`,
      anim: a => { a.pop('r d', 0.4, 0.1); a.pop('p_0 p_1', 1, 0.1); a.pop('c', 1.4); a.pop('s0', 2.3); a.pop('s1', 3.3); a.pop('s2', 4.2); a.pop('s3', 5.1); a.mv('c', 5.6, -455, 0, 1.6); a.pop('s4', 7.5); a.fill('c', 7.6, 'lgreen'); a.fin('e', 8.8); }
    },
    {
      name: "Which page out", h2: "The desk is full: which page goes out?",
      simple: "Your desk holds three books and you need a fourth. Put back the one you have not touched for the longest time. You will probably not need it soon.",
      tech: "**FIFO** removes the oldest page. It is simple, but more frames can cause **more** faults (**Belady's anomaly**). **Optimal** removes the page used furthest in the future: impossible in real life, but good for comparison. **LRU** removes the least recently used page. It needs exact tracking on each access, so systems use the **clock** (second chance) algorithm with a **reference bit**. If the page was changed (**dirty**), it must be written to disk first.",
      say: "LRU works well because of locality, but exact LRU is expensive, so kernels approximate it with a reference bit, as in the clock algorithm.",
      draw: k => { const R = [1, 2, 3, 1, 4]; return `
        ${k.t('h', 0, -315, 'asked for, in this order', 's30')}
        ${k.cells('q', R, -300, -290, 112, { h: 95, fs: 42, gap: 10 })}
        ${k.t('d', -390, -80, 'desk', 's34')}${[0, 1, 2].map(i => k.box('f' + i, -300 + i * 205, -150, 190, 120, '', k.C.card)).join('')}
        ${[1, 2, 3].map((v, i) => k.t('v' + i, -205 + i * 205, -68, v, 'big')).join('')}${k.t('v4', 0, -68, '4', 'big')}
        ${k.t('l', 0, 20, 'page 2 was used the longest ago', 's34 ct')}
        ${[['FIFO', 'oldest out'], ['LRU', 'least used lately'], ['clock', 'cheap LRU']].map(([n, x], i) => k.box('a' + i, -430 + i * 293, 60, 274, 125, k.in(-293 + i * 293, 112, n, 's36') + k.in(-293 + i * 293, 155, x, 's26 cd'), [k.C.lterra, k.C.lgreen, k.C.lblue][i])).join('')}
        ${k.t('e', 0, 275, 'recently used pages are likely to be used again', 's34 cg')}`; },
      anim: a => { a.fin('h', 0.4); a.pop('q_*', 0.6, 0.06); a.fin('d', 1.2); a.pop('f0 f1 f2', 1.3, 0.05); for (let i = 0; i < 3; i++) { a.fill('q_' + i, 2 + i * 0.6, 'focus'); a.fin('v' + i, 2.2 + i * 0.6); } a.fill('q_3', 4.1, 'lgreen'); a.fill('f0', 4.2, 'lgreen'); a.bump('f0', 4.3, 1.08); a.fill('q_4', 5.3, 'lterra'); a.fin('l', 5.7); a.fill('f1', 5.8, 'lterra'); a.out('v1', 6.4); a.fin('v4', 6.8); a.fill('f1', 6.9, 'focus'); a.pop('a0', 7.8); a.pop('a1', 8.4); a.pop('a2', 9); a.fin('e', 10); }
    },
    {
      name: "Thrashing", h2: "Thrashing: only walking, no reading",
      simple: "Your desk holds two books, but your homework needs five. You walk to the library all day and read nothing.",
      tech: "If each process has fewer frames than its **working set** (the pages it uses now), it faults all the time. The CPU waits for the disk, usage drops, and a simple OS may start **even more** processes, which makes it worse. This is **thrashing**. Fixes: run fewer processes, give each one its working set, add RAM, or stop a process. On Linux the **OOM killer** ends a process when memory runs out. On servers people often limit swap, because a slow server can be worse than a dead one.",
      say: "Thrashing is when the system spends its time paging, not working. The fix is fewer processes or more memory, so that each working set fits.",
      draw: k => `
        ${k.line('ax', -400, 90, 400, 90, k.C.ink, 6)}${k.line('ay', -400, 90, -400, -290, k.C.ink, 6)}
        ${k.path('c', 'M-400,80 C-260,-120 -120,-250 60,-265 C130,-270 170,-200 200,-60 C220,20 260,60 380,75', k.C.terra, 10)}
        ${k.t('y', -385, -300, 'CPU doing work', 's28 st')}${k.t('x', 160, 135, 'number of programs', 's28')}
        ${k.pill('g', -180, -60, 'more work gets done', k.C.lgreen, 28)}${k.pill('b', 300, -170, 'thrashing', k.C.lterra, 32)}
        ${k.dot('d', -400, 80, k.C.amber, 20)}
        ${['fewer programs', 'more RAM', 'stop one'].map((s, i) => k.pill('f' + i, -290 + i * 285, 205, s, k.C.lblue, 30)).join('')}
        ${k.t('e', 0, 300, 'the pages in use must fit in memory', 's36 cg')}`,
      anim: a => { a.draw('ax ay', 0.4, 0.6); a.fin('y x', 0.9); a.draw('c', 1.6, 3); a.pop('g', 2.4); a.pop('b', 4.6); a.shake('b', 5); a.fly('d', [[-400, 80], [-260, -110], [60, -265], [200, -60], [380, 75]], 5.6, 0.5, true); a.pop('f0', 8); a.pop('f1', 8.5); a.pop('f2', 9); a.fin('e', 9.9); }
    }
  ],
  qa: [
    ["What does the MMU do?", "It translates virtual addresses to physical addresses."],
    ["Internal or external fragmentation in paging?", "Internal: the last page may be partly empty. External fragmentation is gone."],
    ["What is the TLB?", "A small, fast cache of recent page-to-frame translations."],
    ["Is a page fault an error?", "Not usually. The page is loaded and the instruction runs again. An invalid address is an error."],
    ["What is Belady's anomaly?", "With FIFO, more frames can cause more page faults."]
  ]
});
