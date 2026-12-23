BE.chapter({
  n: 2, title: "Processes and threads", lines: ["Processes", "and threads"],
  topics: [["process", "thread", "context switch"], ["states", "system calls", "talking"]],
  example: "Running example: a restaurant kitchen",
  blurb: "What a process owns, what threads share, states, context switches, system calls and IPC.", lesson: "processes-and-threads",
  covers: "process and thread, PCB, process states, context switch, system calls, IPC, zombie and orphan",
  intro: "An operating system lets many programs share one computer safely. The first question in most OS rounds is about processes and threads, so we start in a kitchen.",
  points: ["What a process owns", "What threads share", "The life of a process", "What a context switch costs", "How a program asks the OS for help"],
  scenes: [
    {
      name: "Process", h2: "A process is a program that is running",
      simple: "A recipe book on the shelf does nothing. When a cook opens it, gets a kitchen and starts, that is a process. Two cooks can use the same recipe in two separate kitchens.",
      tech: "A **program** is a file on disk. A **process** is that program running, with its own **address space**: **code**, **data** (global variables), **heap** (memory you ask for) and **stack** (function calls). The OS keeps a **process control block (PCB)** for each one: process ID, state, saved registers, memory information and open files. One process cannot read the memory of another by default.",
      say: "A process is a running program with its own address space. The OS tracks it in a process control block with its state, registers, memory map and open files.",
      draw: k => `
        ${k.sym('f', 'doc', -360, -130, 120, 150, 'program (file)', 's28')}${k.arrow('a', -275, -130, -170, -130)}
        ${[['stack', 'function calls', k.C.lblue], ['heap', 'memory you ask for', k.C.lamber], ['data', 'global variables', k.C.lgreen], ['code', 'the instructions', k.C.card]].map(([n, d, c], i) => k.box('b' + i, -150, -300 + i * 88, 330, 80, k.in(15, -263 + i * 88, n, 's32') + k.in(15, -234 + i * 88, d, 's22 cd'), c, 10)).join('')}
        ${k.box('p', 220, -300, 220, 344, k.in(330, -250, 'PCB', 's40') + ['process ID', 'state', 'registers', 'memory map', 'open files'].map((s, i) => k.in(330, -190 + i * 48, s, 's26')).join(''), k.C.focus)}
        ${k.t('t', 15, 95, 'a process: its own memory', 's32')}
        ${k.t('e', 0, 250, 'same program twice = two processes, two memories', 's34 cg')}`,
      anim: a => { a.pop('f', 0.4); a.arr('a', 1, 0.5); a.pop('b3', 1.6); a.pop('b2', 2.3); a.pop('b1', 3); a.pop('b0', 3.7); a.fin('t', 4.4); a.pop('p', 5.4); a.bump('p', 6.4, 1.06); a.fin('e', 7.4); }
    },
    {
      name: "Threads", h2: "Threads share one kitchen",
      simple: "Two cooks in one kitchen share the fridge and the stove, so they are quick to pass things. But each keeps a separate note of the step they are on. If one starts a fire, both must leave.",
      tech: "A **thread** is one path of work inside a process. Threads of a process **share** code, data, heap and open files. Each thread has its **own stack, registers and program counter**. Creating and switching threads is cheaper than processes, and sharing data is easy. The price: a bug in one thread can break the whole process, and shared data needs **locks**. Browsers put sites in separate processes for safety, and use threads inside each.",
      say: "Threads share the heap, code and files of their process but have their own stack and registers. They are cheaper than processes but give no isolation.",
      draw: k => `
        ${k.box('p', -430, -320, 860, 380, k.in(0, -275, 'one process', 's34'), k.C.card)}
        ${k.box('s', -400, -245, 800, 100, k.in(0, -183, 'shared: code · data · heap · files', 's34'), k.C.lgreen)}
        ${[0, 1, 2].map(i => k.box('t' + i, -400 + i * 275, -125, 250, 160, k.in(-275 + i * 275, -80, 'thread ' + (i + 1), 's32') + k.in(-275 + i * 275, -38, 'own stack', 's26 cd') + k.in(-275 + i * 275, -4, 'own registers', 's26 cd'), k.C.lblue)).join('')}
        ${k.pill('g', -215, 130, 'cheap, easy to share', k.C.lgreen, 30)}${k.pill('b', 220, 130, 'one crash ends all', k.C.lterra, 30)}
        ${k.no('x', 400, -125, 30)}
        ${k.t('e', 0, 250, 'share the heap, keep your own stack', 's38 cg')}`,
      anim: a => { a.pop('p', 0.4); a.pop('s', 1.1); a.pop('t0 t1 t2', 2, 0.1); a.pop('g', 3.8); a.shake('t2', 5); a.pop('x', 5.3); a.fill('t2', 5.3, 'lterra'); a.fill('t0 t1 s', 5.9, 'lterra'); a.pop('b', 6.3); a.fin('e', 7.6); }
    },
    {
      name: "States", h2: "The life of a process",
      simple: "A dish order arrives (new), waits for a cook (ready), is being cooked (running), sits in the oven while the cook does something else (waiting), and is served (finished).",
      tech: "**New → Ready → Running → Terminated**, with a side trip to **Waiting** (blocked). Ready means it only needs a CPU. Running goes back to ready when its time is over (**preemption**). Running goes to waiting when it needs input or output, such as a disk or the network. When that is done it goes to **ready**, not straight to running. A **zombie** has finished but its parent has not read its exit status. An **orphan** has lost its parent and is adopted by another process, usually init.",
      say: "A blocked process goes back to ready, not running, because it still has to be picked by the scheduler.",
      draw: k => `
        ${[['new', -350, -240, k.C.card], ['ready', -110, -240, k.C.lamber], ['running', 190, -240, k.C.lgreen], ['done', 400, -100, k.C.card], ['waiting', 40, 20, k.C.lblue]].map(([n, x, y, c]) => k.pill(n, x, y, n, c, 36)).join('')}
        ${k.arrow('a1', -295, -240, -185, -240)}${k.arrow('a2', -35, -256, 90, -256)}${k.arrow('a3', 90, -222, -35, -222, k.C.terra)}
        ${k.arrow('a4', 190, -200, 95, -20)}${k.arrow('a5', -20, -15, -100, -200)}${k.arrow('a6', 280, -205, 372, -138)}
        ${k.t('t2', 28, -285, 'picked', 's24 cd')}${k.t('t3', 28, -188, 'time is over', 's24 ct')}${k.t('t4', 165, -95, 'needs disk', 's26 st')}${k.t('t5', -80, -95, 'disk is ready', 's26 en')}
        ${k.dot('d', -350, -240, k.C.terra, 16)}
        ${k.pill('z', -220, 150, 'zombie: finished, not collected', k.C.lterra, 26)}${k.pill('o', 235, 150, 'orphan: parent is gone', k.C.lamber, 26)}
        ${k.t('e', 0, 260, 'waiting goes back to ready, never straight to running', 's32 cg')}`,
      anim: a => { a.pop('new ready running waiting done', 0.4, 0.1); a.arr('a1 a2 a3 a4 a5 a6', 1.6, 0.4); a.fin('t2 t3 t4 t5', 2.6, 1, 0.1); a.fly('d', [[-350, -280], [-110, -280]], 4, 0.6, true); a.fly('d', [[-110, -280], [190, -280]], 4.8, 0.6, true); a.fly('d', [[190, -280], [40, 62]], 5.8, 0.7, true); a.fly('d', [[40, 62], [-110, -280]], 7, 0.7, true); a.fly('d', [[-110, -280], [190, -280]], 8, 0.6, true); a.fly('d', [[190, -280], [400, -58]], 8.9, 0.6, true); a.pop('z', 9.8); a.pop('o', 10.3); a.fin('e', 11); }
    },
    {
      name: "Context switch", h2: "Context switch: changing the cook's task",
      simple: "To change from cake to soup, the cook writes down where he stopped, clears the table and reads the soup notes. No food is made during the change.",
      tech: "To switch, the OS **saves** the registers and program counter of the current task in its PCB and **loads** those of the next. This is pure **overhead**. Switching between **processes** also changes the address space, so cached address translations (the **TLB**) may be lost and the CPU caches go cold. Switching between **threads of one process** keeps the address space, so it is cheaper. Too many switches means the CPU is busy but little work is done.",
      say: "A context switch saves one task's registers and loads another's. A process switch costs more than a thread switch because the address space changes and the TLB and caches go cold.",
      draw: k => `
        ${k.t('h', 0, -315, 'one CPU, two tasks', 's36')}
        ${k.box('a1', -430, -260, 230, 90, k.in(-315, -203, 'task A', 's34'), k.C.lblue)}${k.box('s1', -190, -260, 80, 90, k.in(-150, -203, 'save', 's24'), k.C.lterra)}${k.box('l1', -100, -260, 80, 90, k.in(-60, -203, 'load', 's24'), k.C.lterra)}${k.box('b1', -10, -260, 230, 90, k.in(105, -203, 'task B', 's34'), k.C.lgreen)}${k.box('s2', 230, -260, 80, 90, k.in(270, -203, 'save', 's24'), k.C.lterra)}${k.box('l2', 320, -260, 80, 90, k.in(360, -203, 'load', 's24'), k.C.lterra)}
        ${k.t('w', -105, -130, 'no useful work here', 's28 ct')}
        ${k.box('p', -430, -70, 410, 200, k.in(-225, -20, 'process switch', 's34') + k.in(-225, 30, 'new address space', 's28 cd') + k.in(-225, 68, 'TLB and caches go cold', 's28 cd') + k.in(-225, 108, 'costs more', 's28 ct'), k.C.card)}
        ${k.box('t', 20, -70, 410, 200, k.in(225, -20, 'thread switch', 's34') + k.in(225, 30, 'same address space', 's28 cd') + k.in(225, 68, 'only stack and registers', 's28 cd') + k.in(225, 108, 'costs less', 's28 cg'), k.C.card)}
        ${k.t('e', 0, 240, 'too many switches: busy CPU, little work', 's36 cg')}`,
      anim: a => { a.fin('h', 0.4); a.pop('a1', 0.9); a.pop('s1', 1.9); a.pop('l1', 2.4); a.fin('w', 2.9); a.pop('b1', 3.4); a.pop('s2', 4.2); a.pop('l2', 4.6); a.pop('p', 5.8); a.pop('t', 6.8); a.fin('e', 8.2); }
    },
    {
      name: "System calls", h2: "System calls: asking at the counter",
      simple: "Guests cannot walk into the store room. They ask at the counter, and staff bring what they need. This stops anyone from breaking or stealing things.",
      tech: "The CPU has two modes. Your program runs in **user mode** and cannot touch hardware. The **kernel** runs in **kernel mode** and can. To read a file or send data, a program makes a **system call** (`read`, `write`, `fork`, `mmap`). The CPU switches to kernel mode, the kernel checks permissions, does the work and returns. That mode change is not free, so libraries **buffer** many small writes into one call. A mode change is not always a full context switch.",
      say: "User code runs without hardware access. A system call switches to kernel mode, where the kernel checks and does the work. That is why buffering small writes is faster.",
      draw: k => `
        ${k.box('u', -430, -310, 860, 130, k.in(-290, -232, 'user mode', 's36'), k.C.lblue)}${k.box('k', -430, -120, 860, 130, k.in(-275, -42, 'kernel mode', 's36'), k.C.lamber)}
        ${k.line('l', -430, -150, 430, -150, k.C.terra, 6, true)}
        ${k.pill('app', 60, -245, 'your program', k.C.card, 30)}${k.pill('ker', 60, -55, 'the kernel', k.C.card, 30)}${k.arrow('d1', 30, -210, 30, -92)}${k.arrow('d2', 95, -92, 95, -210, k.C.green)}
        ${k.t('r', 200, -235, 'calls read( )', 's30 st')}
        ${k.sym('db', 'db', -150, 115, 100, 110, '')}${k.sym('net', 'edge', 60, 115, 100, 100, '')}${k.sym('mem', 'server', 260, 115, 76, 106, '')}
        ${k.arrow('h1', 60, 14, 60, 55)}${k.t('hw', -380, 125, 'hardware', 's30 st')}
        ${k.t('e', 0, 260, 'you ask, the kernel checks and does it', 's36 cg')}`,
      anim: a => { a.pop('u', 0.4); a.pop('k', 0.8); a.draw('l', 1.3, 0.5); a.pop('app', 1.8); a.pop('ker', 2.2); a.pop('db net mem', 2.7, 0.08); a.fin('hw', 3); a.arr('d1', 4, 0.6); a.fin('r', 4.2); a.arr('h1', 5.2, 0.4); a.bump('db net mem', 5.7, 1.1); a.arr('d2', 6.6, 0.6); a.fin('e', 7.8); }
    },
    {
      name: "Talking", h2: "How processes talk to each other",
      simple: "Two houses can talk through a tube, put notes in a shared letterbox, use one shared whiteboard, or make a phone call. Each way has a price.",
      tech: "Processes do not share memory, so they need **inter-process communication (IPC)**. A **pipe** sends bytes one way, usually from parent to child (`ls | grep`). A **message queue** keeps whole messages. **Shared memory** is the fastest, because nothing is copied through the kernel, but you must add your own **synchronization**. A **socket** also works between two machines. A **signal** is a small notice, such as SIGTERM, which asks a process to stop.",
      say: "Shared memory is the fastest IPC but needs a lock or semaphore. Pipes are simple, and sockets also work across machines.",
      draw: k => `
        ${[['pipe', 'one way, simple', k.C.lblue], ['message queue', 'whole messages', k.C.lamber], ['shared memory', 'fastest, needs a lock', k.C.lgreen], ['socket', 'also between machines', k.C.lpurple]].map(([n, d, c], i) => k.box('b' + i, -430, -320 + i * 125, 860, 108, k.in(-235, -253 + i * 125, n, 's36') + k.in(235, -254 + i * 125, d, 's30 cd'), c)).join('')}
        ${k.t('e', 0, 245, 'no shared memory? you need IPC', 's38 cg')}`,
      anim: a => { for (let i = 0; i < 4; i++) a.pop('b' + i, 0.5 + i * 1.5); a.bump('b2', 7, 1.04); a.fin('e', 7.8); }
    }
  ],
  qa: [
    ["What do threads of one process share?", "Code, global data, heap and open files. Each has its own stack and registers."],
    ["Why is a process switch slower than a thread switch?", "The address space changes, so the TLB and caches go cold."],
    ["Where does a blocked process go when its data arrives?", "To the ready state. The scheduler picks it later."],
    ["What is a zombie process?", "It has finished, but its parent has not read its exit status yet."],
    ["Which IPC is the fastest, and what does it need?", "Shared memory. It needs synchronization, such as a semaphore."]
  ]
});
