BE.chapter({
  n: 7, title: "Files and disks", lines: ["Files", "and disks"],
  topics: [["HDD and SSD", "disk scheduling", "inodes"], ["links", "journal", "RAID"]],
  example: "Running example: a library with shelves and a card box",
  blurb: "HDD and SSD, the elevator algorithm, inodes, hard and soft links, the page cache, journaling and RAID.", lesson: "files-and-disks",
  covers: "hard disks and SSDs, seek time, sequential and random access, disk scheduling with FCFS, SSTF, SCAN and C-SCAN, inodes, directories, hard links and symbolic links, page cache, fsync, journaling, RAID 0, 1, 5 and 10",
  intro: "Memory forgets everything when the power goes off. Files stay. Between a file name and the bits on a disk there are a few simple ideas, and they are asked in OS rounds and in database rounds.",
  points: ["Why random reads are slow on a hard disk", "The elevator algorithm", "What a file name really is", "Hard link and soft link", "How data survives a power cut"],
  scenes: [
    {
      name: "HDD and SSD", h2: "Hard disk and SSD",
      simple: "A hard disk is like a record player: an arm moves to the right line, then waits for the disc to turn. An SSD is a wall of small boxes, and every box opens at once.",
      tech: "On an **HDD** a random read needs **seek time** (move the arm) plus **rotational delay** (wait for the disc), about **5 to 10 ms** together. Reading the next blocks in a row is quick, so **sequential** access is much faster than **random**. An **SSD** has no moving parts, and a read takes about **0.1 ms** or less. It cannot overwrite in place: it writes to a free page and later **erases** whole blocks. Cells wear out, so the drive spreads the writes: **wear leveling**. Both work in **blocks**, often 4 KB.",
      say: "An HDD pays seek and rotation for each random read, so sequential access matters a lot. An SSD has no moving parts, but it erases in blocks and wears out slowly.",
      draw: k => `
        <g id="s${k.i}_d" class="pp" opacity="0"><circle cx="-240" cy="-150" r="140" fill="${k.C.card}" stroke="${k.C.ink}" stroke-width="5"/>${[105, 75, 45].map(r => `<circle cx="-240" cy="-150" r="${r}" fill="none" stroke="${k.C.depth}" stroke-width="3"/>`).join('')}<circle cx="-240" cy="-150" r="14" fill="${k.C.ink}"/></g>
        <g id="s${k.i}_arm" opacity="0"><path d="M-80,-20 L-160,-120" stroke="${k.C.terra}" stroke-width="12" stroke-linecap="round"/><circle cx="-80" cy="-20" r="16" fill="${k.C.terra}" stroke="${k.C.ink}" stroke-width="4"/></g>
        ${k.t('h1', -240, -310, 'hard disk', 's34')}${k.t('h2', 240, -310, 'SSD', 's34')}
        ${[0, 1, 2].map(r => k.cells('c' + r, ['', '', '', ''], 80, -285 + r * 92, 80, { h: 80, fill: k.C.lblue })).join('')}
        ${k.t('t1', -240, 40, 'move the arm + wait for the turn', 's28 cd')}${k.t('t2', 240, 40, 'open any box', 's28 cd')}
        ${k.pill('p1', -240, 110, 'random read: 5 to 10 ms', k.C.lterra, 30)}${k.pill('p2', 240, 110, 'random read: 0.1 ms', k.C.lgreen, 30)}
        ${k.pill('p3', -240, 190, 'in a row: much faster', k.C.lgreen, 30)}${k.pill('p4', 240, 190, 'erase whole blocks', k.C.lamber, 30)}
        ${k.t('e', 0, 295, 'this is why databases write logs in a row', 's34 cg')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('d', 0.5); a.fin('arm', 1); a.mv('arm', 1.6, -35, -8, 0.6); a.mv('arm', 2.4, 12, 6, 0.6); a.fin('t1', 2.2); a.pop('p1', 3); a.fin('h2', 4); a.pop('c0_* c1_* c2_*', 4.2, 0.04); a.fill('c1_2', 5.2, 'green'); a.fill('c0_0', 5.5, 'green'); a.fill('c2_3', 5.8, 'green'); a.fin('t2', 5.4); a.pop('p2', 6.2); a.pop('p3', 7.2); a.pop('p4', 7.9); a.fin('e', 8.9); }
    },
    {
      name: "Scheduling", h2: "Disk scheduling: the lift",
      simple: "People on many floors call the lift. If it jumps to each caller in order, it goes up and down all day. A clever lift goes up, stops at each floor on the way, and then comes down.",
      tech: "Many requests wait for one arm. **FCFS** is fair but the arm runs around. **SSTF** takes the **nearest** request first: quick, but far ones may starve. **SCAN**, the **elevator** algorithm, moves in one direction, serves all on the way, and turns at the end. **C-SCAN** serves only on the way up and jumps back, so the waiting time is more even. **LOOK** turns at the last request and not at the edge. On an **SSD** the order hardly matters, so simple schedulers are used.",
      say: "FCFS is fair but slow, SSTF can starve far requests, SCAN works like a lift, and C-SCAN gives more even waiting times. For SSDs this matters much less.",
      draw: k => {
        const X = v => -330 + v * 4, line = (id, y, seq, col) => k.path(id, 'M' + seq.map((v, i) => X(v) + ',' + (y + i * 17)).join(' L'), k.C[col], 6);
        return k.t('q', 0, -310, 'arm at 53, waiting: 98, 183, 37, 122, 14', 's32') + k.line('ax', X(0), -262, X(200), -262, k.C.ink, 5) + [14, 37, 53, 98, 122, 183].map((v, i) => k.dot('d' + i, X(v), -262, v === 53 ? k.C.terra : k.C.amber, 13) + k.t('n' + i, X(v), -222, v, 's26 ' + (v === 53 ? 'ct' : ''))).join('') +
          k.t('a0', -455, -150, 'FCFS', 's32 st') + line('p0', -175, [53, 98, 183, 37, 122, 14], 'terra') + k.t('r0', -455, -108, 'moves 469', 's28 st ct') +
          k.t('a1', -455, 0, 'SSTF', 's32 st') + line('p1', -30, [53, 37, 14, 98, 122, 183], 'amber') + k.t('r1', -455, 42, 'moves 208', 's28 st ca') +
          k.t('a2', -455, 150, 'LOOK', 's32 st') + line('p2', 115, [53, 98, 122, 183, 37, 14], 'green') + k.t('r2', -455, 192, 'moves 299', 's28 st cg') + k.t('e', 0, 280, 'SSTF is short here, but a far request can wait for ever', 's32');
      },
      anim: a => { a.fin('q', 0.4); a.draw('ax', 0.7, 0.5); a.fin('d0 d1 d2 d3 d4 d5', 1, 1); a.fin('n0 n1 n2 n3 n4 n5', 1.1); a.fin('a0', 2); a.draw('p0', 2.2, 1.6); a.fin('r0', 3.8); a.fin('a1', 4.6); a.draw('p1', 4.8, 1.2); a.fin('r1', 6); a.fin('a2', 6.8); a.draw('p2', 7, 1.2); a.fin('r2', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "Inode", h2: "A file name is only a label",
      simple: "In a library, a card box says \"Billu's book: number 42\". Card 42 tells the owner, the size and on which shelves the pages are. The name is not on card 42.",
      tech: "On Linux each file has an **inode**. It holds the size, owner, permissions, times and the list of **data blocks**, but **not the name**. A **directory** is a special file: a table from **name** to **inode number**. To open `/home/billu/a.txt` the kernel walks from directory to directory. Small files use **direct** block pointers, and big ones use **indirect** pointers or **extents**. You can run **out of inodes** with millions of tiny files, although the disk still has free space.",
      say: "An inode stores the metadata and block locations of a file. The name lives in the directory, which maps names to inode numbers.",
      draw: k => `
        ${k.box('d', -460, -290, 270, 200, k.in(-325, -245, 'directory', 's32') + k.in(-325, -190, 'a.txt = 42', 's30 m') + k.in(-325, -140, 'cat.png = 77', 's30 m'), k.C.lamber)}
        ${k.box('i', -110, -290, 260, 290, k.in(20, -245, 'inode 42', 's32') + k.in(20, -192, 'owner: billu', 's28') + k.in(20, -152, 'size: 9 KB', 's28') + k.in(20, -112, 'rw-r--r--', 's28 m') + k.in(20, -62, 'blocks:', 's28') + k.in(20, -22, '5, 9, 12', 's30 m'), k.C.lblue)}
        ${k.arrow('a', -185, -200, -118, -200, k.C.ink, 6)}
        ${[4, 5, 6, 7, 8, 9, 10, 11, 12].map((v, i) => `<g id="s${k.i}_b${v}" class="pp" opacity="0"><rect class="bx" x="${230 + (i % 3) * 78}" y="${-290 + Math.floor(i / 3) * 78}" width="70" height="70" rx="10" fill="${k.C.card}" stroke="${k.C.ink}" stroke-width="4"/>${k.in(265 + (i % 3) * 78, -245 + Math.floor(i / 3) * 78, v, 's28 m')}</g>`).join('')}
        ${[[5, 0], [9, 1], [12, 2]].map(([v, r]) => k.path('l' + v, `M155,-30 C190,-30 190,${-255 + r * 78} 222,${-255 + r * 78}`, k.C.green, 5)).join('')}
        ${k.t('dt', 340, -15, 'disk blocks', 's28 cd')}
        ${k.pill('p1', 0, 80, '/home/billu/a.txt', k.C.card, 32, true)}${k.t('t1', 0, 150, 'open: walk from folder to folder, then read the inode', 's30')}
        ${k.t('e', 0, 250, 'the inode does not know its name', 's38 cg')}`,
      anim: a => { a.pop('d', 0.4); a.pop('i', 1.4); a.arr('a', 1.9, 0.4); a.pop('b4 b5 b6 b7 b8 b9 b10 b11 b12', 2.8, 0.05); a.fin('dt', 3.3); a.draw('l5', 3.9, 0.4); a.fill('b5', 4.2, 'lgreen'); a.draw('l9', 4.5, 0.4); a.fill('b9', 4.8, 'lgreen'); a.draw('l12', 5.1, 0.4); a.fill('b12', 5.4, 'lgreen'); a.pop('p1', 6.3); a.fin('t1', 7); a.fin('e', 8.2); }
    },
    {
      name: "Links", h2: "Hard link and soft link",
      simple: "A hard link is a second card with the same number 42. Throw one card away, and the book is still there. A soft link is a note: \"look under a.txt\". If a.txt goes, the note is useless.",
      tech: "A **hard link** is another directory entry for the **same inode**. The inode counts its links, and the data is deleted only when the **link count** is zero and no process has the file open. It works only inside **one file system**, and usually not for directories. A **symbolic link** is its own small file that contains a **path**. It can point to another disk or a folder, and it can be **broken**. This also explains a classic question: you delete a huge log file, but the disk is still full, because a process **keeps it open**.",
      say: "A hard link is a second name for the same inode. A symlink is a file that stores a path. Data is freed when the link count is zero and nobody has the file open.",
      draw: k => `
        ${k.pill('n1', -330, -260, 'a.txt', k.C.lamber, 34, true)}${k.pill('n2', -330, -150, 'b.txt', k.C.lamber, 34, true)}${k.pill('n3', -330, -20, 'link.txt', k.C.lpurple, 34, true)}
        ${k.box('i', -70, -280, 230, 160, k.in(45, -225, 'inode 42', 's34'), k.C.lblue)}${k.seq('c', 45, -160, ['links: 1', 'links: 2', 'links: 1'], 's32 ns')}
        ${k.box('d', 260, -260, 180, 120, k.in(350, -188, 'data', 's36'), k.C.lgreen)}
        ${k.arrow('a1', -255, -258, -78, -232, k.C.green, 7)}${k.arrow('a2', -255, -152, -78, -170, k.C.green, 7)}${k.arrow('a3', 165, -200, 252, -200, k.C.ink, 7)}
        ${k.t('t2', -90, -72, 'hard link: same inode', 's28 st cg')}${k.t('t3', -200, -10, 'soft link: only the path "a.txt"', 's28 st')}
        ${k.no('x', -330, -262, 30)}
        ${k.t('r1', 0, 95, 'delete a.txt', 's36 ct')}${k.pill('r2', -230, 170, 'b.txt still opens', k.C.lgreen, 30)}${k.pill('r3', 230, 170, 'link.txt is broken', k.C.lterra, 30)}
        ${k.t('e', 0, 285, 'big log deleted, disk still full? a process has it open', 's31')}`,
      anim: a => { a.pop('n1', 0.4); a.arr('a1', 0.8, 0.4); a.pop('i', 1.1); a.seq('c', 0, 1.3); a.arr('a3', 1.6, 0.3); a.pop('d', 1.8); a.pop('n2', 2.8); a.arr('a2', 3.1, 0.4); a.seq('c', 1, 3.6); a.fin('t2', 3.7); a.pop('n3', 4.7); a.fin('t3', 5.4); a.fin('r1', 6.4); a.pop('x', 6.6); a.dim('n1 a1', 6.8, 0.25); a.seq('c', 2, 7); a.pop('r2', 7.6); a.shake('n3', 8.2); a.pop('r3', 8.4); a.fin('e', 9.4); }
    },
    {
      name: "Journal", h2: "How a file survives a power cut",
      simple: "Before the librarian moves books, he writes the plan in a notebook. If the lights go out in the middle, he reads the notebook in the morning and finishes the job.",
      tech: "`write()` is fast because it only copies data into the **page cache** in RAM. The kernel writes it to disk later. If the power fails before that, the data is gone. **`fsync()`** waits until it is really on the disk, and databases call it at **commit**. Changing one file touches several blocks, so a crash in the middle could leave the file system broken. A **journaling** file system, such as ext4 or NTFS, writes the change to a **journal** first and then to its place. After a crash it replays the journal.",
      say: "write() goes to the page cache, and fsync forces it to disk. Journaling writes the intended change to a log first, so after a crash the file system can replay it.",
      draw: k => `
        ${k.pill('a', -370, -240, 'write()', k.C.card, 34, true)}${k.box('c', -190, -310, 270, 140, k.in(-55, -262, 'page cache', 's32') + k.in(-55, -222, 'in RAM, very fast', 's26 cd'), k.C.lamber)}${k.sym('d', 'db', 330, -240, 130, 145, 'disk', 's30')}
        ${k.arrow('a1', -285, -240, -198, -240)}${k.arrow('a2', 88, -240, 250, -240, k.C.ink, 6)}${k.seq('l', 168, -262, ['later...', 'fsync()'], 's28')}
        ${k.dot('m', -370, -240, k.C.green, 18)}
        ${k.t('w', -55, -120, 'power cut here: data is lost', 's30 ct')}
        ${k.box('j', -440, -60, 420, 150, k.in(-230, -10, '1. journal', 's34') + k.in(-230, 40, 'plan: change blocks 5, 9', 's26 m') + k.in(-230, 76, 'done', 's28 m cg'), k.C.lblue)}${k.box('p', 60, -60, 380, 150, k.in(250, -10, '2. real place', 's34') + k.in(250, 50, 'blocks 5 and 9', 's28 m'), k.C.lgreen)}${k.arrow('jp', -14, 15, 52, 15, k.C.ink, 7)}
        ${k.no('x', 250, 100, 30)}${k.t('t', 0, 180, 'crash in step 2? read the journal and do it again', 's32')}
        ${k.t('e', 0, 275, 'write the plan first, then do the work', 's38 cg')}`,
      anim: a => { a.pop('a', 0.4); a.arr('a1', 0.8, 0.3); a.pop('c', 1); a.fly('m', [[-370, -240], [-150, -195]], 1.5, 0.5, true); a.pop('d', 2.2); a.arr('a2', 2.5, 0.4); a.seq('l', 0, 2.7); a.fin('w', 3.4); a.seq('l', 1, 4.6); a.fly('m', [[-150, -195], [330, -215]], 4.8, 0.8); a.pop('j', 6); a.arr('jp', 6.8, 0.3); a.pop('p', 7); a.pop('x', 7.8); a.shake('p', 7.9); a.fin('t', 8.4); a.out('x', 9.2); a.fin('e', 9.4); }
    },
    {
      name: "RAID", h2: "RAID: many disks as one",
      simple: "You have two notebooks. Write half in each, and you finish twice as fast, but lose one and all is lost. Or write everything in both: slower to buy, but safe.",
      tech: "**RAID 0** (striping) splits data over disks: fast and full size, but if **one** disk fails, everything is lost. **RAID 1** (mirroring) keeps two copies: you can use **half** of the space. **RAID 5** spreads data and **parity** over at least **three** disks. It survives one failure, and any lost block can be calculated from the others with XOR, but small writes are slower. **RAID 6** survives two failures. **RAID 10** mirrors first and then stripes: fast and safe, but half of the space. RAID is **not a backup**: it copies your mistakes too.",
      say: "RAID 0 is speed without safety, RAID 1 is a mirror, RAID 5 adds parity and survives one disk, RAID 10 is a stripe of mirrors. None of them replaces a backup.",
      draw: k => {
        const disk = (id, x, y, vals, col) => `<g id="s${k.i}_${id}" class="pp" opacity="0"><rect class="bx" x="${x}" y="${y}" width="92" height="${vals.length * 52 + 16}" rx="14" fill="${k.C.card}" stroke="${k.C.ink}" stroke-width="4"/>${vals.map((v, i) => `<rect x="${x + 10}" y="${y + 10 + i * 52}" width="72" height="44" rx="8" fill="${k.C[v[0] === 'P' ? 'focus' : col]}" stroke="${k.C.ink}" stroke-width="3"/>` + k.in(x + 46, y + 42 + i * 52, v, 's26 m')).join('')}</g>`;
        return k.t('h0', -330, -300, 'RAID 0', 's34') + disk('a0', -430, -275, ['A1', 'A3'], 'lblue') + disk('a1', -325, -275, ['A2', 'A4'], 'lblue') + k.t('t0', -330, -110, 'fast, not safe', 's27 ct') +
          k.t('h1', 0, -300, 'RAID 1', 's34') + disk('b0', -100, -275, ['A1', 'A2'], 'lgreen') + disk('b1', 5, -275, ['A1', 'A2'], 'lgreen') + k.t('t1', 0, -110, 'a mirror, half the space', 's27 cg') +
          k.t('h5', 330, -300, 'RAID 5', 's34') + disk('c0', 175, -275, ['A1', 'B1', 'P'], 'lpurple') + disk('c1', 283, -275, ['A2', 'P', 'C1'], 'lpurple') + disk('c2', 391, -275, ['P', 'B2', 'C2'], 'lpurple') + k.t('t5', 330, -62, 'one disk may die', 's27 cg') +
          k.no('x', 329, -190, 36) + k.box('m', -430, -30, 500, 130, k.in(-180, 20, 'parity: P = A1 xor A2', 's30 m') + k.in(-180, 70, 'lost A2? A2 = A1 xor P', 's30 m'), k.C.focus) + k.t('r', 330, 40, 'calculated again', 's30 cg') +
          k.pill('p', 0, 180, 'RAID 10: mirror, then split', k.C.lamber, 32) + k.t('e', 0, 285, 'RAID is not a backup: a deleted file is gone on all disks', 's31 ct');
      },
      anim: a => { a.fin('h0', 0.4); a.pop('a0 a1', 0.6, 0.15); a.fin('t0', 1.4); a.fin('h1', 2.3); a.pop('b0 b1', 2.5, 0.15); a.fin('t1', 3.2); a.fin('h5', 4.2); a.pop('c0 c1 c2', 4.4, 0.15); a.fin('t5', 5.2); a.pop('m', 6); a.pop('x', 6.8); a.dim('c1', 6.9, 0.3); a.out('x', 7.8); a.fin('c1', 7.9); a.fin('r', 8); a.pop('p', 8.8); a.fin('e', 9.7); }
    }
  ],
  qa: [
    ["Where is the name of a file stored?", "In the directory, not in the inode. The directory maps names to inode numbers."],
    ["What happens to a soft link when the file is deleted?", "It is broken, because it only stores the path. A hard link still works."],
    ["Why can data be lost after write() returned?", "It may still be only in the page cache. fsync() makes sure it is on the disk."],
    ["What is the weak point of SSTF?", "Requests far from the arm can starve, because nearer ones keep coming."],
    ["How many disks can fail in RAID 5?", "One. The lost blocks are calculated from the other disks and the parity."]
  ]
});
