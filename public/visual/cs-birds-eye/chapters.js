BE.chapter({
  n: 1, title: "Processes and threads", lines: ["Processes", "and threads"],
  topics: [["process", "thread", "context switch"], ["states", "system calls", "talking"]],
  example: "Running example: a restaurant kitchen",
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

BE.chapter({
  n: 2, title: "CPU scheduling", lines: ["CPU", "scheduling"],
  topics: [["FCFS", "SJF", "round robin"], ["priority", "aging", "feedback queues"]],
  example: "Running example: one counter at a bank",
  intro: "Many tasks want the CPU and there are only a few cores. The scheduler decides who goes next. Interviewers like this topic because you can work out the numbers on paper.",
  points: ["Turnaround, waiting and response time", "Why one long job hurts everyone", "Shortest job first", "Round robin and the time slice", "Priority, starvation and aging"],
  scenes: [
    {
      name: "FCFS", h2: "First come, first served",
      simple: "One counter, one line. If the first person has a bag of coins to count, everyone behind with a quick question waits.",
      tech: "**Turnaround time** = finish − arrival. **Waiting time** = turnaround − burst (the CPU time it needs). **Response time** = first run − arrival. **FCFS** is a simple queue and is **non-preemptive**: a running task is not stopped. With bursts 24, 3 and 3 all arriving at 0, the waits are 0, 24 and 27, so the average is **17**. If the short ones go first, it is **3**. This is the **convoy effect**.",
      say: "FCFS is simple but suffers from the convoy effect: short jobs wait behind a long one, so average waiting time is poor.",
      draw: k => `
        ${k.t('h1', -430, -290, 'long job first', 's30 st')}
        ${k.box('a', -430, -265, 640, 95, k.in(-110, -204, 'A: 24', 's36'), k.C.lterra, 10)}${k.box('b', 216, -265, 80, 95, k.in(256, -204, 'B: 3', 's26'), k.C.lblue, 10)}${k.box('c', 302, -265, 80, 95, k.in(342, -204, 'C: 3', 's26'), k.C.lgreen, 10)}
        ${k.t('w1', 0, -115, 'waits: 0, 24, 27 → average 17', 's34 ct')}
        ${k.t('h2', -430, -30, 'short jobs first', 's30 st')}
        ${k.box('b2', -430, -5, 80, 95, k.in(-390, 56, 'B: 3', 's26'), k.C.lblue, 10)}${k.box('c2', -344, -5, 80, 95, k.in(-304, 56, 'C: 3', 's26'), k.C.lgreen, 10)}${k.box('a2', -258, -5, 640, 95, k.in(62, 56, 'A: 24', 's36'), k.C.lterra, 10)}
        ${k.t('w2', 0, 145, 'waits: 0, 3, 6 → average 3', 's34 cg')}
        ${k.t('e', 0, 255, 'one slow job holds up the line: the convoy effect', 's34')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('a', 0.8); a.pop('b', 1.8); a.pop('c', 2.2); a.fin('w1', 3.2); a.fin('h2', 4.6); a.pop('b2', 5); a.pop('c2', 5.4); a.pop('a2', 5.8); a.fin('w2', 6.8); a.fin('e', 8); }
    },
    {
      name: "Shortest first", h2: "Shortest job first",
      simple: "At a photocopier, let the person with one page go before the person with 200. The total waiting is smaller. But if small jobs keep coming, the 200 pages may never start.",
      tech: "**SJF** picks the task with the smallest burst. If all tasks are there at the start, it gives the **lowest possible average waiting time**. The preemptive version is **SRTF** (shortest remaining time first): a new, shorter task can interrupt. Two problems: you do not know the burst in advance, so the OS **estimates** it from past bursts, and long tasks can **starve**.",
      say: "SJF minimises average waiting time, but burst times must be estimated and long jobs can starve.",
      draw: k => `
        ${[['6', 0], ['8', 1], ['7', 2], ['3', 3]].map(([v, i]) => k.box('j' + i, -410 + i * 210, -300, 190, 100, k.in(-315 + i * 210, -236, 'P' + (i + 1) + ': ' + v, 's36'), [k.C.lblue, k.C.lterra, k.C.lamber, k.C.lgreen][i])).join('')}
        ${k.t('o', 0, -140, 'order: P4, P1, P3, P2', 's36')}
        ${[['P4', 3, 0, k.C.lgreen], ['P1', 6, 3, k.C.lblue], ['P3', 7, 9, k.C.lamber], ['P2', 8, 16, k.C.lterra]].map(([n, w, s, c], i) => k.box('g' + i, -420 + s * 35, -95, w * 35 - 6, 95, k.in(-420 + s * 35 + w * 17.5 - 3, -34, n, 's32'), c, 10) + k.t('n' + i, -420 + s * 35, 40, s, 's26 cd')).join('')}
        ${k.t('w', 0, 105, 'waits: 0, 3, 9, 16 → average 7', 's36 cg')}
        ${k.pill('p1', -215, 185, 'best average wait', k.C.lgreen, 30)}${k.pill('p2', 215, 185, 'long jobs may starve', k.C.lterra, 30)}
        ${k.t('e', 0, 280, 'real systems must guess the length', 's32 cd')}`,
      anim: a => { a.pop('j0 j1 j2 j3', 0.4, 0.08); a.fin('o', 1.8); for (let i = 0; i < 4; i++) { a.fill('j' + [3, 0, 2, 1][i], 2.6 + i * 0.9, 'focus'); a.pop('g' + i, 2.8 + i * 0.9); a.fin('n' + i, 3 + i * 0.9); } a.fin('w', 6.8); a.pop('p1', 7.8); a.pop('p2', 8.4); a.fin('e', 9.2); }
    },
    {
      name: "Round robin", h2: "Round robin: everyone gets a turn",
      simple: "Children share one bicycle. Each rides for four minutes and then goes to the end of the line. Nobody waits for long to get a first ride.",
      tech: "**Round robin** gives each task a **time quantum**, then moves it to the back of the queue. It is **preemptive** and has good **response time**, so it suits interactive systems. The quantum matters. **Too big**: it behaves like FCFS. **Too small**: most time goes to context switches. A common guide is that about 80% of bursts should finish within one quantum. Average turnaround is often worse than SJF.",
      say: "Round robin gives fair response time. The quantum must be much larger than the context switch cost, but not so large that it becomes FCFS.",
      draw: k => `
        ${k.t('h', 0, -310, 'A needs 5, B needs 3, C needs 1 · turn = 2', 's32')}
        ${['A', 'B', 'C', 'A', 'B', 'A'].map((n, i) => { const w = [2, 2, 1, 2, 1, 1], s = [0, 2, 4, 5, 7, 8]; return k.box('g' + i, -420 + s[i] * 94, -265, w[i] * 94 - 6, 100, k.in(-420 + s[i] * 94 + w[i] * 47 - 3, -200, n, 's40'), { A: k.C.lterra, B: k.C.lblue, C: k.C.lgreen }[n], 10) + k.t('n' + i, -420 + s[i] * 94, -128, s[i], 's26 cd'); }).join('')}
        ${k.t('r', 0, -60, 'first turns start at 0, 2 and 4', 's34 cg')}
        ${k.box('q1', -430, -10, 410, 150, k.in(-225, 45, 'turn too long', 's34') + k.in(-225, 95, 'same as first come first served', 's24 cd'), k.C.lamber)}
        ${k.box('q2', 20, -10, 410, 150, k.in(225, 45, 'turn too short', 's34') + k.in(225, 95, 'only switching, little work', 's26 cd'), k.C.lterra)}
        ${k.t('e', 0, 245, 'good for screens and typing: a quick first answer', 's34 cg')}`,
      anim: a => { a.fin('h', 0.4); for (let i = 0; i < 6; i++) { a.pop('g' + i, 1.2 + i * 0.75); a.fin('n' + i, 1.3 + i * 0.75); } a.fin('r', 6.2); a.pop('q1', 7.2); a.pop('q2', 8); a.fin('e', 9.2); }
    },
    {
      name: "Priority", h2: "Priority, starvation and aging",
      simple: "In a hospital, serious patients go first. But a person with a small cut should not wait for ever. So the longer you wait, the more important you become.",
      tech: "With **priority scheduling** the most important ready task runs. A low-priority task may never run: that is **starvation**. The fix is **aging**: raise the priority of waiting tasks slowly. Another trap is **priority inversion**: a high task waits for a lock held by a low task, while a medium task keeps the low one from running. The fix is **priority inheritance**: the lock holder gets the high priority for a while. This really happened on the Mars Pathfinder in 1997.",
      say: "Priority scheduling can starve low-priority tasks, and aging fixes that. Priority inversion is fixed with priority inheritance.",
      draw: k => `
        ${k.t('h', -430, -300, 'the line', 's30 st')}
        ${k.box('l', -430, -270, 200, 90, k.in(-330, -212, 'low', 's36'), k.C.lblue)}
        ${[0, 1, 2].map(i => k.box('u' + i, -210 + i * 215, -270, 200, 90, k.in(-110 + i * 215, -212, 'high', 's36'), k.C.lterra)).join('')}
        ${k.seq('p', -330, -130, ['priority 1', 'priority 3', 'priority 6', 'priority 9'], 's34 ca')}
        ${k.t('s', 130, -130, 'more high tasks keep coming', 's30 ct')}
        ${k.pill('ag', 0, -50, 'aging: waiting makes you more important', k.C.lgreen, 32)}
        ${k.box('i', -430, 20, 860, 165, k.in(0, 70, 'priority inversion', 's34') + k.in(0, 115, 'high waits for a lock that low holds, and medium keeps running', 's26 cd') + k.in(0, 158, 'fix: low borrows the high priority until it lets go', 's28 cg'), k.C.lamber)}
        ${k.t('e', 0, 275, 'starvation → aging · inversion → inheritance', 's34 cg')}`,
      anim: a => { a.fin('h', 0.4); a.pop('l', 0.7); a.seq('p', 0, 1); a.pop('u0 u1 u2', 1.4, 0.1); a.fin('s', 2.6); a.shake('l', 3.2); a.pop('ag', 4); for (let i = 1; i < 4; i++) a.seq('p', i, 4.4 + i * 0.6); a.fill('l', 6.4, 'lgreen'); a.bump('l', 6.5, 1.1); a.pop('i', 7.6); a.fin('e', 9.4); }
    },
    {
      name: "Real systems", h2: "What real systems do",
      simple: "A clever shop has three lines. New customers start in the fast line. If you take too long, you move to a slower line, so quick questions stay quick.",
      tech: "A **multilevel feedback queue (MLFQ)** starts tasks in a high-priority queue with a short quantum. Tasks that use all their time move **down**. Tasks that wait for input stay **up**, so typing feels fast. Everyone is moved up again from time to time, so nobody starves. Linux uses a **fair scheduler** for normal tasks: for many years **CFS**, which runs the task with the least **virtual runtime**, and since version 6.6 **EEVDF**, which adds deadlines.",
      say: "An MLFQ favours short, interactive tasks without knowing burst times. Linux used CFS, which picks the task with the least virtual runtime, and newer kernels use EEVDF.",
      draw: k => `
        ${[['fast line', 'turn 8', k.C.lgreen], ['middle line', 'turn 16', k.C.lamber], ['slow line', 'long turns', k.C.lterra]].map(([n, d, c], i) => k.box('q' + i, -430 + i * 40, -310 + i * 130, 660, 108, k.in(-300 + i * 40, -245 + i * 130, n, 's32') + k.in(130 + i * 40, -245 + i * 130, d, 's28 cd'), c, 54)).join('')}
        ${k.dot('d', -120, -256, k.C.terra, 24)}${k.dot('m', -60, -256, k.C.blue, 24)}
        ${k.t('t1', 260, -255, 'typing stays here', 's28 st')}${k.t('t2', 338, 10, 'video export', 's26 st')}
        ${k.box('l', -430, 95, 860, 110, k.in(0, 140, 'Linux: run the task that got the least time so far', 's32') + k.in(0, 183, 'CFS for many years, EEVDF since 6.6', 's26 cd'), k.C.lblue)}
        ${k.t('e', 0, 290, 'short tasks feel fast, long tasks still finish', 's34 cg')}`,
      anim: a => { a.pop('q0', 0.4); a.pop('q1', 0.9); a.pop('q2', 1.4); a.fly('m', [[-450, -256], [-60, -256]], 2.2, 0.6, true); a.fin('t1', 2.9); a.fly('d', [[-450, -256], [-120, -256]], 3.6, 0.6, true); a.fly('d', [[-120, -256], [-80, -126]], 5, 0.7, true); a.fly('d', [[-80, -126], [-40, 4]], 6.3, 0.7, true); a.fin('t2', 7.1); a.pop('l', 8); a.fin('e', 9.2); }
    }
  ],
  qa: [
    ["How do you get waiting time?", "Turnaround time minus burst time. Turnaround is finish minus arrival."],
    ["What is the convoy effect?", "Many short tasks wait behind one long task, as in first come, first served."],
    ["Why not always use shortest job first?", "The length is not known in advance, and long jobs can starve."],
    ["What happens if the round robin quantum is tiny?", "Most of the time goes to context switches."],
    ["How do you stop starvation?", "Aging: raise the priority of tasks that have waited for a long time."]
  ]
});

BE.chapter({
  n: 3, title: "Locks and deadlocks", lines: ["Locks and", "deadlocks"],
  topics: [["race condition", "mutex", "semaphore"], ["producer-consumer", "deadlock", "the fix"]],
  example: "Running example: one bank account, two phones",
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

BE.chapter({
  n: 4, title: "Memory", lines: ["Memory"],
  topics: [["virtual memory", "paging", "TLB"], ["page fault", "replacement", "thrashing"]],
  example: "Running example: books, a desk and a library",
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

BE.chapter({
  n: 5, title: "Networks: layers and addresses", lines: ["Layers and", "addresses"],
  topics: [["layers", "IP and MAC", "subnets"], ["switch, router", "NAT, DHCP", "DNS"]],
  example: "Running example: sending a parcel",
  intro: "The internet works like the post: envelopes inside envelopes, addresses, and offices that pass parcels on. Each layer has one job and does not care about the others.",
  points: ["OSI and TCP/IP layers", "Why there are two addresses", "Reading a subnet such as /26", "Switch against router", "How your home shares one address"],
  scenes: [
    {
      name: "Layers", h2: "Layers: envelopes inside envelopes",
      simple: "You put a letter in an envelope and write a name. The post puts it in a bag with a city. The truck adds a road number. At the end, each one opens only its own envelope.",
      tech: "The **OSI** model has 7 layers: Physical, Data Link, Network, Transport, Session, Presentation, Application. The real internet uses **TCP/IP** with 4: Link, Internet, Transport, Application. Going down, each layer adds a **header**: this is **encapsulation**. Names: **segment** (TCP), **packet** (IP), **frame** (link). Addresses: **port** at transport, **IP** at network, **MAC** at data link. Switches work at layer 2, routers at layer 3.",
      say: "Each layer adds its own header and serves the layer above. TCP gives segments with ports, IP gives packets with IP addresses, and the link layer gives frames with MAC addresses.",
      draw: k => `
        ${[['application', 'your message', k.C.lgreen], ['transport', 'adds ports', k.C.lblue], ['network', 'adds IP addresses', k.C.lamber], ['link', 'adds MAC addresses', k.C.lpurple]].map(([n, d, c], i) => k.box('l' + i, -430, -310 + i * 96, 330, 84, k.in(-265, -272 + i * 96, n, 's32') + k.in(-265, -242 + i * 96, d, 's24 cd'), c, 12)).join('')}
        ${k.box('w3', -60, -22, 490, 84, k.in(-15, 32, 'MAC', 's26'), k.C.lpurple, 10)}${k.box('w2', 35, -118, 395, 84, k.in(75, -64, 'IP', 's30'), k.C.lamber, 10)}${k.box('w1', 120, -214, 310, 84, k.in(165, -160, 'TCP', 's28'), k.C.lblue, 10)}${k.box('w0', 215, -310, 215, 84, k.in(322, -256, 'hello', 's34'), k.C.lgreen, 10)}
        ${k.t('n1', 322, -160, 'segment', 's28 cd')}${k.t('n2', 280, -64, 'packet', 's28 cd')}${k.t('n3', 240, 32, 'frame', 's28 cd')}
        ${k.box('o', -430, 110, 860, 95, k.in(0, 170, 'OSI has 7 layers, the real internet uses 4', 's34'), k.C.card)}
        ${k.t('e', 0, 280, 'each layer adds one envelope', 's38 cg')}`,
      anim: a => { for (let i = 0; i < 4; i++) { a.pop('l' + i, 0.5 + i * 1.3); a.pop('w' + i, 1 + i * 1.3); if (i) a.fin('n' + i, 1.3 + i * 1.3); } a.pop('o', 6.6); a.fin('e', 7.8); }
    },
    {
      name: "Two addresses", h2: "IP and MAC: why two addresses?",
      simple: "The IP address is the address on the parcel: it stays the same from start to end. The MAC address is the name of the next driver: it changes at each stop.",
      tech: "An **IP address** is logical and shows **where** a device is. IPv4 has 32 bits, IPv6 has 128. A **MAC address** has 48 bits and belongs to the network card; it is used only inside one local network. **ARP** asks \"who has this IP?\" with a broadcast, and the owner replies with its MAC. For another network, the packet goes to the MAC of the **default gateway**. On the way the **IP addresses stay the same** (without NAT), and the MAC addresses change at every hop.",
      say: "IP gets the packet to the right network from end to end. MAC gets the frame to the next hop. ARP finds the MAC for an IP in the local network.",
      draw: k => `
        ${k.sym('a', 'laptop', -370, -190, 150, 100, '')}${k.sym('r1', 'lb', -110, -190, 120, 70, 'router')}${k.sym('r2', 'lb', 140, -190, 120, 70, 'router')}${k.sym('b', 'server', 380, -190, 86, 120, '')}
        ${k.arrow('h0', -285, -190, -182, -190)}${k.arrow('h1', -40, -190, 70, -190)}${k.arrow('h2', 210, -190, 325, -190)}
        ${k.t('i', -430, -40, 'IP', 's40 st')}${k.box('ip', -300, -85, 700, 72, k.in(50, -37, 'from A to B: the same all the way', 's32'), k.C.lgreen, 36)}
        ${k.t('m', -430, 55, 'MAC', 's40 st')}${['next: router 1', 'next: router 2', 'next: B'].map((s, i) => k.box('m' + i, -300 + i * 240, 10, 220, 72, k.in(-190 + i * 240, 56, s, 's28'), [k.C.lblue, k.C.lamber, k.C.lpurple][i], 36)).join('')}
        ${k.box('q', -430, 125, 860, 90, k.in(0, 182, 'ARP: "who has 192.168.1.1? Tell me your MAC."', 's30'), k.C.card)}
        ${k.t('e', 0, 290, 'IP: final address · MAC: next stop', 's38 cg')}`,
      anim: a => { a.pop('a r1 r2 b', 0.4, 0.08); a.fin('i', 1.5); a.pop('ip', 1.6); a.fin('m', 2.6); for (let i = 0; i < 3; i++) { a.arr('h' + i, 3 + i * 1.1, 0.5); a.pop('m' + i, 3.2 + i * 1.1); } a.pop('q', 6.8); a.fin('e', 8.2); }
    },
    {
      name: "Subnets", h2: "Subnets: reading 192.168.1.0/26",
      simple: "A phone number has a city part and a person part. The number after the slash says how long the city part is. The rest is for people.",
      tech: "An IPv4 address has **32 bits**. `/26` means 26 **network** bits, so 6 **host** bits: 2⁶ = **64 addresses**. Two are special: the first is the **network address** and the last is the **broadcast address**, so **62** hosts. The mask is 255.255.255.**192**. Blocks start at 0, 64, 128 and 192. So 192.168.1.70/26 is in the block 64 to 127. Private ranges: 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.",
      say: "A /26 leaves 6 host bits, so 64 addresses and 62 usable hosts. Blocks go up in steps of 64, so .70 is in the .64 network with broadcast .127.",
      draw: k => `
        ${k.box('n', -430, -300, 700, 100, k.in(-80, -236, '26 network bits', 's38'), k.C.lblue, 12)}${k.box('h', 276, -300, 154, 100, k.in(353, -250, '6 host', 's30') + k.in(353, -218, 'bits', 's26'), k.C.focus, 12)}
        ${k.t('c', 0, -140, '2⁶ = 64 addresses, 62 for devices', 's38')}
        ${['0–63', '64–127', '128–191', '192–255'].map((s, i) => k.box('b' + i, -430 + i * 218, -95, 206, 95, k.in(-327 + i * 218, -35, s, 's36'), k.C.card, 12)).join('')}
        ${k.ptr('p', -109, 32, '.70 lives here', false, k.C.terra)}
        ${k.pill('f', -220, 145, '.64 = the network', k.C.lamber, 30)}${k.pill('l', 220, 145, '.127 = broadcast', k.C.lamber, 30)}
        ${k.t('t', 0, 225, '/24 → 256 · /25 → 128 · /26 → 64 · /27 → 32', 's32 cd')}
        ${k.t('e', 0, 300, 'one more bit = half the size', 's36 cg')}`,
      anim: a => { a.pop('n', 0.4); a.pop('h', 1); a.fin('c', 2.2); a.pop('b0 b1 b2 b3', 3.4, 0.12); a.fill('b1', 5, 'lgreen'); a.fin('p', 5.1); a.pop('f', 6.2); a.pop('l', 6.7); a.fin('t', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Switch, router", h2: "Hub, switch, router",
      simple: "A hub shouts to everyone in the room. A switch knows who sits where and speaks to one person. A router is the door to other rooms.",
      tech: "A **hub** (layer 1) repeats the signal to all ports. A **switch** (layer 2) learns which **MAC** is on which port and sends the frame only there. A **router** (layer 3) connects different networks and chooses the path by **IP**, using a **routing table** and the **longest prefix match**. Inside a company, routers often use **OSPF** (link state). Between companies on the internet they use **BGP** (path vector). A **broadcast** stays inside its network: routers do not pass it on.",
      say: "A switch forwards frames by MAC inside one network. A router forwards packets by IP between networks, using the longest matching prefix.",
      draw: k => `
        ${[['hub', 'shouts to all'], ['switch', 'knows the MAC'], ['router', 'knows the way']].map(([n, d], i) => { const X = -290 + i * 290; return k.pill('h' + i, X, -230, n, [k.C.lterra, k.C.lblue, k.C.lgreen][i], 38) + [-85, 0, 85].map((dx, j) => k.sym('u' + i + j, i === 2 ? 'cloud' : 'laptop', X + dx, -45, i === 2 ? 90 : 72, i === 2 ? 56 : 48, '') + k.line('l' + i + j, X + dx * 0.4, -195, X + dx, -80, k.C.depth, 5, false)).join('') + k.t('d' + i, X, 45, d, 's30'); }).join('')}
        ${[0, 1, 2, 3, 4].map(i => k.dot('o' + i, 0, -230, k.C.terra, 15)).join('')}
        ${k.box('r', -430, 95, 860, 110, k.in(0, 140, 'inside a company: OSPF', 's32') + k.in(0, 182, 'between companies on the internet: BGP', 's30'), k.C.lamber)}
        ${k.t('e', 0, 280, 'switch: same network · router: other networks', 's34 cg')}`,
      anim: a => { for (let i = 0; i < 3; i++) { const t = 0.4 + i * 2.1; a.pop('h' + i, t); a.draw('l' + i + '0 l' + i + '1 l' + i + '2', t + 0.3, 0.3); a.pop('u' + i + '0 u' + i + '1 u' + i + '2', t + 0.5, 0.05); a.fin('d' + i, t + 0.8); const X = -290 + i * 290; if (i === 0) for (let j = 0; j < 3; j++) a.fly('o' + j, [[X, -230], [X - 85 + j * 85, -60]], t + 1.1, 0.5); else a.fly('o' + (i + 2), [[X, -230], [X + 85 * (i === 1 ? 1 : -1), -60]], t + 1.1, 0.5); } a.pop('r', 7); a.fin('e', 8.4); }
    },
    {
      name: "NAT and DHCP", h2: "NAT and DHCP: your home network",
      simple: "A big office has one public phone number. The front desk knows which desk each call is for. And on the first day, someone gives you your desk number.",
      tech: "**DHCP** gives a new device its IP, mask, gateway and DNS server, in four steps: **Discover, Offer, Request, Acknowledge (DORA)**. **NAT** lets many private addresses share **one public IP**. The router changes the source address and **port**, and remembers this in a table, so replies find the right device. Outside cannot start a connection unless you add **port forwarding**. NAT saves IPv4 addresses, and **IPv6** does not need it for that.",
      say: "DHCP gives each device its address with Discover, Offer, Request, Ack. NAT maps many private address and port pairs to one public address with different ports.",
      draw: k => `
        ${[0, 1].map(i => k.sym('d' + i, 'phone', -380, -220 + i * 150, 70, 120, '') + k.t('i' + i, -330, -225 + i * 150, '192.168.1.' + (5 + i), 's26 m st')).join('')}
        ${k.box('r', -80, -270, 280, 250, k.in(60, -225, 'router table', 's28') + k.in(60, -160, '.5:3000 → 40001', 's24 m') + k.in(60, -110, '.6:3000 → 40002', 's24 m') + k.in(60, -50, 'one public IP', 's26 cd'), k.C.focus)}
        ${k.sym('w', 'cloud', 360, -145, 170, 100, 'internet', 's28')}
        ${k.arrow('a', 205, -145, 268, -145)}
        ${k.dot('x', -380, -220, k.C.blue, 17)}${k.dot('y', -380, -70, k.C.green, 17)}
        ${k.t('h', -430, 65, 'DHCP', 's34 st')}${['Discover', 'Offer', 'Request', 'Ack'].map((s, i) => k.pill('p' + i, [-225, -45, 135, 315][i], 54, s, i % 2 ? k.C.lgreen : k.C.lblue, 28)).join('')}
        ${k.t('q', 0, 140, '"any address for me?"  "take .5"  "yes please"  "it is yours"', 's26 cd')}
        ${k.t('e', 0, 235, 'many devices, one public address', 's38 cg')}`,
      anim: a => { a.pop('d0 d1', 0.4, 0.1); a.fin('h', 1); for (let i = 0; i < 4; i++) a.pop('p' + i, 1.2 + i * 0.6); a.fin('q', 3.6); a.fin('i0 i1', 4); a.pop('r', 5); a.arr('a', 5.6, 0.4); a.pop('w', 5.8); a.fly('x', [[-380, -220], [60, -165], [360, -145]], 6.6, 0.6); a.fly('y', [[-380, -70], [60, -115], [360, -145]], 7.4, 0.6); a.fin('e', 9); }
    },
    {
      name: "DNS", h2: "DNS: from a name to a number",
      simple: "You do not know the number of the shop, so you ask. One person says who knows about \".in\" shops, the next says who knows this shop, and he gives you the number.",
      tech: "Your device asks a **resolver** (your provider, or 8.8.8.8). That is a **recursive** query: \"give me the final answer\". If it is not in the cache, the resolver asks the **root**, then the **TLD** server (.in), then the **authoritative** server of the domain. These are **iterative** queries. Answers are cached for their **TTL**. Records: **A** (IPv4), **AAAA** (IPv6), **CNAME** (another name), **MX** (mail), **NS**, **TXT**. DNS uses UDP port 53, and TCP for big answers.",
      say: "The resolver asks root, TLD and authoritative servers in turn, and caches the answer for the TTL. The client query is recursive, and the resolver's queries are iterative.",
      draw: k => `
        ${k.sym('u', 'laptop', -370, -180, 150, 100, 'you', 's28')}${k.box('r', -200, -250, 230, 130, k.in(-85, -190, 'resolver', 's36') + k.in(-85, -150, 'has a cache', 's24 cd'), k.C.focus)}
        ${[['root', 'who knows .in?'], ['.in server', 'who knows ustadbillu?'], ['ustadbillu.in', 'what is the IP?']].map(([n, q], i) => k.box('s' + i, 180, -310 + i * 120, 250, 96, k.in(305, -268 + i * 120, n, 's30') + k.in(305, -236 + i * 120, q, 's20 cd'), [k.C.lblue, k.C.lamber, k.C.lgreen][i]) + k.arrow('a' + i, 35, -200 + i * 14, 170, -262 + i * 120)).join('')}
        ${k.arrow('q', -290, -185, -212, -185)}
        ${k.t('ip', -85, -70, '76.76.21.21', 's34 m cg')}
        ${['A: a number', 'CNAME: another name', 'MX: mail'].map((s, i) => k.pill('p' + i, [-315, 0, 310][i], 120, s, k.C.card, 28)).join('')}
        ${k.t('t', 0, 195, 'TTL: how long to remember the answer', 's32 ca')}
        ${k.t('e', 0, 275, 'root → .in → the domain', 's38 cg')}`,
      anim: a => { a.pop('u', 0.4); a.pop('r', 0.8); a.arr('q', 1.3, 0.4); for (let i = 0; i < 3; i++) { a.pop('s' + i, 2.2 + i * 1.3); a.arr('a' + i, 2.5 + i * 1.3, 0.5); } a.fin('ip', 6.2); a.bump('u', 6.8, 1.1); a.pop('p0 p1 p2', 7.4, 0.08); a.fin('t', 8.6); a.fin('e', 9.6); }
    }
  ],
  qa: [
    ["Which address changes at every hop?", "The MAC address. The IP address stays the same, unless NAT changes it."],
    ["How many devices fit in a /26?", "62: 64 addresses minus the network and broadcast addresses."],
    ["What is the job of ARP?", "It finds the MAC address for an IP in the local network."],
    ["Switch or router: which uses IP addresses?", "The router (layer 3). A switch uses MAC addresses (layer 2)."],
    ["What are the four steps of DHCP?", "Discover, Offer, Request, Acknowledge."]
  ]
});

BE.chapter({
  n: 6, title: "Networks: TCP and the web", lines: ["TCP and", "the web"],
  topics: [["TCP or UDP", "handshake", "loss"], ["flow control", "congestion", "HTTP, TLS"]],
  example: "Running example: a phone call and a postcard",
  intro: "IP can lose packets, repeat them or mix the order. TCP repairs all of that. How it does this is one of the most asked topics in network rounds.",
  points: ["When to use TCP or UDP", "Why three messages to start", "What happens when a packet is lost", "Two ways to slow down", "From HTTP/1.1 to HTTP/3"],
  scenes: [
    {
      name: "TCP or UDP", h2: "TCP or UDP: call or postcard?",
      simple: "TCP is a phone call: you check that the other person hears you, and you repeat lost words. UDP is a postcard: quick and cheap, but it may not arrive.",
      tech: "**TCP**: connection, **ordered**, **reliable**, with flow and congestion control. The header is **at least 20 bytes**. Used by web pages, email, files and databases. **UDP**: no connection, no order, no repeat, header **8 bytes**. Used by DNS, live calls, games and as the base of **QUIC** (HTTP/3). UDP is not \"bad\": an app that needs something special can add its own rules on top. In a live call, a late packet is useless, so repeating it does not help.",
      say: "I use TCP when every byte must arrive in order. I use UDP when low delay matters more than a lost packet, as in live video, or when the app adds its own reliability, as QUIC does.",
      draw: k => `
        ${k.box('t', -430, -310, 410, 360, k.in(-225, -255, 'TCP', 's46') + ['connection first', 'in order', 'repeats lost data', '20 byte header'].map((s, i) => k.in(-225, -190 + i * 48, s, 's30')).join('') + k.in(-225, 20, 'web, email, files', 's28 cg'), k.C.lblue)}
        ${k.box('u', 20, -310, 410, 360, k.in(225, -255, 'UDP', 's46') + ['just send', 'no order', 'lost is lost', '8 byte header'].map((s, i) => k.in(225, -190 + i * 48, s, 's30')).join('') + k.in(225, 20, 'live calls, games, DNS', 's28 cg'), k.C.lamber)}
        ${k.box('q', -430, 85, 860, 100, k.in(0, 146, 'late data is useless? → UDP', 's36'), k.C.card)}
        ${k.t('e', 0, 270, 'HTTP/3 uses UDP and adds its own safety', 's34 cg')}`,
      anim: a => { a.pop('t', 0.5); a.pop('u', 2.5); a.pop('q', 4.8); a.fin('e', 6.4); }
    },
    {
      name: "Handshake", h2: "Three messages to say hello",
      simple: "\"Can you hear me?\" \"Yes. Can you hear me?\" \"Yes.\" After three messages, both sides know that both directions work.",
      tech: "**SYN** (my start number is x), **SYN-ACK** (I got x, mine is y), **ACK** (I got y). It checks both directions and agrees on the **sequence numbers**. With **two** messages, the server would not know if its number arrived, and an old late SYN could open a false connection. Closing usually needs **four** messages (FIN, ACK, FIN, ACK), because each side closes its own direction. The side that closes first waits in **TIME_WAIT**. A **SYN flood** attack sends many SYNs and never finishes; **SYN cookies** help.",
      say: "SYN, SYN-ACK, ACK. Both sides exchange and confirm start sequence numbers. Closing takes four messages because each direction is closed separately.",
      draw: k => `
        ${k.t('c', -330, -310, 'client', 's34')}${k.t('s', 330, -310, 'server', 's34')}${k.line('lc', -330, -285, -330, 85, k.C.ink, 6)}${k.line('ls', 330, -285, 330, 85, k.C.ink, 6)}
        ${k.arrow('a1', -320, -250, 318, -190, k.C.blue, 7)}${k.arrow('a2', 320, -150, -318, -90, k.C.green, 7)}${k.arrow('a3', -320, -50, 318, 10, k.C.blue, 7)}
        ${k.pill('p1', 0, -222, 'SYN: my number is 100', k.C.lblue, 28)}${k.pill('p2', 0, -122, 'SYN-ACK: got it, mine is 700', k.C.lgreen, 28)}${k.pill('p3', 0, -22, 'ACK: got 700', k.C.lblue, 28)}
        ${k.t('o', 0, 70, 'connected', 's40 cg')}
        ${k.box('f', -430, 115, 860, 95, k.in(0, 174, 'goodbye: FIN, ACK, FIN, ACK (each side closes)', 's32'), k.C.lamber)}
        ${k.t('e', 0, 285, 'two messages are not enough: is my answer heard?', 's32')}`,
      anim: a => { a.fin('c s', 0.4); a.draw('lc ls', 0.6, 0.6); a.arr('a1', 1.5, 0.7); a.pop('p1', 1.8); a.arr('a2', 3, 0.7); a.pop('p2', 3.3); a.arr('a3', 4.5, 0.7); a.pop('p3', 4.8); a.fin('o', 5.8); a.pop('f', 7); a.fin('e', 8.4); }
    },
    {
      name: "Loss", h2: "A packet is lost: what now?",
      simple: "You send numbered pages. Your friend says \"I am waiting for page 2\" again and again. So you send only page 2 again.",
      tech: "The receiver sends **ACKs** with the number of the **next byte it needs** (cumulative). If a segment is lost, later ones cause **duplicate ACKs**. After **three** duplicates the sender does a **fast retransmit**, without waiting. If no ACK comes at all, a **timeout** (based on the measured round-trip time) triggers a resend. **Selective ACK (SACK)** tells exactly which parts arrived. A **sliding window** lets the sender have many segments on the way, not only one.",
      say: "TCP numbers bytes and uses cumulative ACKs. Three duplicate ACKs trigger a fast retransmit, and a timeout is the backup.",
      draw: k => `
        ${k.cells('p', [1, 2, 3, 4, 5], -400, -290, 100, { h: 90, fs: 40, gap: 12, fill: k.C.lblue })}${k.t('s', 290, -232, 'sent', 's32')}
        ${k.no('x', -238, -170, 28)}${k.t('xl', -238, -112, 'lost', 's28 ct')}
        ${k.cells('r', [1, '', 3, 4, 5], -400, -75, 100, { h: 90, fs: 40, gap: 12, fill: k.C.lgreen })}${k.t('rt', 290, -17, 'received', 's32')}
        ${k.dot('d', -238, -245, k.C.amber, 20)}
        ${['need 2', 'need 2', 'need 2'].map((s, i) => k.pill('n' + i, -250 + i * 250, 85, s, k.C.lterra, 32)).join('')}
        ${k.t('f', 0, 165, 'said three times → send 2 again at once', 's34')}
        ${k.pill('g', 0, 235, 'the window: many packets on the way', k.C.lamber, 30)}
        ${k.t('e', 0, 315, 'no answer at all? wait, then send again', 's30 cd')}`,
      anim: a => { a.pop('p_*', 0.4, 0.12); a.fin('s', 1); a.pop('r_0', 1.8); a.fin('rt', 1.9); a.pop('x', 2.5); a.fin('xl', 2.6); a.pop('r_1', 2.8); a.fill('r_1', 2.9, 'card'); for (let i = 0; i < 3; i++) { a.pop('r_' + (i + 2), 3.6 + i * 0.7); a.pop('n' + i, 3.9 + i * 0.7); } a.fin('f', 6.2); a.fly('d', [[-238, -245], [-238, -30]], 7, 0.7); a.fill('r_1', 7.7, 'focus'); a.bump('r_1', 7.8, 1.15); a.pop('g', 8.8); a.fin('e', 9.6); }
    },
    {
      name: "Slow down", h2: "Two reasons to slow down",
      simple: "Pour water slowly if the cup is small. That protects your friend. Also drive slowly if the road is full. That protects everyone.",
      tech: "**Flow control** protects the **receiver**: it sends its free buffer size, the **receive window (rwnd)**. **Congestion control** protects the **network**: the sender keeps a **congestion window (cwnd)**. The limit is the smaller of the two. **Slow start** doubles cwnd each round trip until a threshold. Then it grows by one segment each round trip (**congestion avoidance**). On three duplicate ACKs, cwnd is cut in half. On a timeout it goes back to the start. Linux uses **CUBIC** by default, and **BBR** measures the speed of the path.",
      say: "Flow control protects the receiver with rwnd. Congestion control protects the network with cwnd: slow start, then linear growth, then cut on loss.",
      draw: k => `
        ${k.line('ax', -400, 60, 400, 60, k.C.ink, 6)}${k.line('ay', -400, 60, -400, -290, k.C.ink, 6)}${k.t('y', -385, -300, 'speed', 's28 st')}${k.t('x', 340, 100, 'time', 's28')}
        ${k.path('g1', 'M-395,52 C-330,45 -290,20 -260,-110', k.C.green, 9)}${k.path('g2', 'M-260,-110 L-20,-240', k.C.blue, 9)}${k.path('g3', 'M-20,-240 L-20,-100', k.C.terra, 9)}${k.path('g4', 'M-20,-100 L220,-230', k.C.blue, 9)}${k.path('g5', 'M220,-230 L220,50', k.C.terra, 9)}${k.path('g6', 'M220,50 C290,40 330,10 355,-90', k.C.green, 9)}
        ${k.t('t1', -230, 30, 'slow start: doubles', 's26 st cg')}${k.t('t2', -170, -225, '+1 each time', 's26')}${k.t('t3', 30, -45, 'loss: cut in half', 's26 ct')}${k.t('t4', 330, -245, 'timeout: from zero', 's24 ct')}
        ${k.box('f', -430, 125, 410, 110, k.in(-225, 172, 'flow control', 's34') + k.in(-225, 212, 'the receiver is full', 's26 cd'), k.C.lgreen)}${k.box('c', 20, 125, 410, 110, k.in(225, 172, 'congestion control', 's34') + k.in(225, 212, 'the road is full', 's26 cd'), k.C.lamber)}
        ${k.t('e', 0, 300, 'the smaller limit wins', 's36 cg')}`,
      anim: a => { a.draw('ax ay', 0.4, 0.5); a.fin('x y', 0.8); a.draw('g1', 1.4, 0.9); a.fin('t1', 1.8); a.draw('g2', 2.6, 1); a.fin('t2', 3); a.draw('g3', 3.9, 0.3); a.fin('t3', 4.1); a.draw('g4', 4.8, 1); a.draw('g5', 6, 0.4); a.fin('t4', 6.2); a.draw('g6', 6.9, 0.9); a.pop('f', 8); a.pop('c', 8.7); a.fin('e', 9.8); }
    },
    {
      name: "TLS", h2: "TLS: the secret in public",
      simple: "Two people in a crowd want a shared secret. Each mixes a secret colour with a public one and shows only the mix. Both can make the same final colour, and nobody else can.",
      tech: "HTTPS is HTTP inside **TLS**. It gives **privacy**, **integrity** (nobody changed it) and **identity**. The server sends a **certificate** signed by a **certificate authority**, so you know who it is. Both sides make a shared key with **Diffie-Hellman**. Then data uses a fast **symmetric** key (AES), because **asymmetric** maths is slow. **TLS 1.3** needs one round trip, TLS 1.2 needs two. New keys for each session give **forward secrecy**: stealing the server key later does not open old traffic.",
      say: "Asymmetric cryptography proves identity and agrees on a key, and then a symmetric key encrypts the data because it is fast. TLS 1.3 does it in one round trip.",
      draw: k => `
        ${k.t('c', -330, -310, 'browser', 's34')}${k.t('s', 330, -310, 'server', 's34')}
        ${k.dot('c1', -330, -230, k.C.blue, 42)}${k.dot('s1', 330, -230, k.C.terra, 42)}
        ${k.arrow('a1', -270, -250, 268, -250, k.C.blue, 6)}${k.arrow('a2', 270, -195, -268, -195, k.C.terra, 6)}${k.t('m1', 0, -265, 'my mix', 's28')}${k.t('m2', 0, -155, 'my mix + certificate', 's28')}
        ${k.dot('k1', -330, -75, k.C.purple, 42)}${k.dot('k2', 330, -75, k.C.purple, 42)}${k.t('kt', 0, -65, 'the same key on both sides', 's34 cg')}
        ${k.sym('l', 'lock', 0, 5, 60, 80, '')}
        ${['private', 'not changed', 'really the server'].map((s, i) => k.pill('p' + i, [-315, -65, 245][i], 110, s, k.C.lgreen, 30)).join('')}
        ${k.box('b', -430, 160, 860, 80, k.in(0, 212, 'slow maths to agree on a key, fast maths for the data', 's30'), k.C.lamber)}
        ${k.t('e', 0, 310, 'HTTPS = HTTP inside TLS', 's36')}`,
      anim: a => { a.fin('c s', 0.4); a.fin('c1 s1', 0.8); a.arr('a1', 1.6, 0.7); a.fin('m1', 1.8); a.arr('a2', 2.8, 0.7); a.fin('m2', 3); a.fin('k1 k2', 4.2); a.fin('kt', 4.6); a.pop('l', 5.4); a.pop('p0 p1 p2', 6.2, 0.1); a.pop('b', 7.8); a.fin('e', 9); }
    },
    {
      name: "HTTP versions", h2: "HTTP/1.1, 2 and 3",
      simple: "One checkout with one line. Then one checkout that serves many people at once, but a fall blocks all. Then separate lanes: one fall blocks only its own lane.",
      tech: "**HTTP/1.1** keeps the connection open, but answers come one after another, so browsers open about 6 connections. **HTTP/2** sends many streams on **one** TCP connection (**multiplexing**) in binary, with compressed headers. But one lost TCP packet holds up **all** streams: **head-of-line blocking**. **HTTP/3** runs on **QUIC** over UDP: each stream recovers alone, TLS 1.3 is built in, setup is faster, and the connection survives a change from Wi-Fi to mobile data.",
      say: "HTTP/2 multiplexes over one TCP connection but still has head-of-line blocking in TCP. HTTP/3 uses QUIC over UDP, so a lost packet delays only its own stream.",
      draw: k => `
        ${[['HTTP/1.1', 'one after another'], ['HTTP/2', 'many on one TCP road'], ['HTTP/3', 'many separate lanes']].map(([n, d], i) => k.t('n' + i, -430, -285 + i * 175, n, 's34 st') + k.t('d' + i, 430, -285 + i * 175, d, 's26 en cd') + k.box('r' + i, -430, -265 + i * 175, 860, 105, i === 2 ? `<line x1="-425" y1="${-230 + i * 175}" x2="425" y2="${-230 + i * 175}" stroke="${k.C.ink}" stroke-width="3" stroke-dasharray="14 10"/><line x1="-425" y1="${-195 + i * 175}" x2="425" y2="${-195 + i * 175}" stroke="${k.C.ink}" stroke-width="3" stroke-dasharray="14 10"/>` : '', [k.C.lterra, k.C.lamber, k.C.lgreen][i], 12)).join('')}
        ${[0, 1, 2].map(i => k.dot('a' + i, -400, -212, [k.C.blue, k.C.green, k.C.purple][i], 15) + k.dot('b' + i, -400, -72 + i * 35, [k.C.blue, k.C.green, k.C.purple][i], 14) + k.dot('c' + i, -400, 103 + i * 35, [k.C.blue, k.C.green, k.C.purple][i], 14)).join('')}
        ${k.no('x2', 60, -37, 26)}${k.no('x3', 60, 103, 20)}
        ${k.t('e', 0, 270, 'HTTP/3: a lost packet stops only its own lane', 's34 cg')}`,
      anim: a => { for (let i = 0; i < 3; i++) { a.fin('n' + i + ' d' + i, 0.4 + i * 3); a.pop('r' + i, 0.5 + i * 3); } for (let i = 0; i < 3; i++) { a.fly('a' + i, [[-400, -212], [400, -212]], 1.2 + i * 0.6, 0.6); a.fly('b' + i, [[-400, -72 + i * 35], [20, -72 + i * 35]], 4.2, 0.7, true); } a.pop('x2', 5); a.shake('r1', 5.2); for (let i = 0; i < 3; i++) a.fly('c' + i, i ? [[-400, 103 + i * 35], [400, 103 + i * 35]] : [[-400, 103], [30, 103]], 7.2, i ? 1 : 0.6, true); a.pop('x3', 7.9); a.fin('e', 9); }
    }
  ],
  qa: [
    ["Why three messages and not two?", "With two, the server does not know that its own sequence number arrived."],
    ["What do three duplicate ACKs mean?", "A segment was probably lost. The sender repeats it at once."],
    ["Flow control or congestion control: which protects the receiver?", "Flow control, with the receive window."],
    ["Why does TLS use two kinds of encryption?", "Asymmetric to prove identity and agree on a key, symmetric for the data because it is fast."],
    ["What problem does HTTP/3 solve?", "Head-of-line blocking in TCP: one lost packet no longer stops all streams."]
  ]
});

BE.chapter({
  n: 7, title: "DBMS: how databases work inside", lines: ["Databases,", "inside"],
  topics: [["normalization", "B+ trees", "joins"], ["ACID and the log", "isolation", "MVCC"]],
  example: "Running example: a school with students and courses",
  intro: "You can use a database for years and never look inside. Product companies ask how it works: why an index is fast, and what happens when two people write at the same time.",
  points: ["Splitting tables without losing data", "Why databases like B+ trees", "Three ways to join", "How data survives a power cut", "What two users can see at once"],
  scenes: [
    {
      name: "Normal forms", h2: "Normalization: say each fact once",
      simple: "If the teacher's phone number is written next to every student, one change means 200 edits, and you will miss one. Write it once, in the teacher list.",
      tech: "Repeating facts causes **update, insert and delete anomalies**. **1NF**: one value per cell. **2NF**: no column depends on only **part** of a composite key. **3NF**: no non-key column depends on another **non-key** column. **BCNF**: every determinant is a candidate key. An easy memory line: each column depends on \"the key, the whole key, and nothing but the key\". A good split is **lossless**: joining gives the same rows back. For heavy reads, teams sometimes **denormalize** on purpose.",
      say: "Normalization removes repeated facts, so one change happens in one place. I normally go to 3NF and denormalize only for a measured read problem.",
      draw: k => `
        ${k.box('b', -430, -310, 860, 170, ['student', 'course', 'teacher', 'teacher phone'].map((s, i) => k.in(-330 + i * 215, -272, s, 's26 ca')).join('') + [['Asha', 'OS', 'Mr Rao', '98…11'], ['Ravi', 'OS', 'Mr Rao', '98…11']].map((r, y) => r.map((v, i) => k.in(-330 + i * 215, -225 + y * 48, v, 's28')).join('')).join(''), k.C.lterra, 12)}
        ${k.t('w', 0, -98, 'the phone is written twice', 's30 ct')}
        ${[['student_course', 'student, course'], ['course', 'course, teacher'], ['teacher', 'teacher, phone']].map(([n, c], i) => k.box('t' + i, -430 + i * 293, -60, 274, 120, k.in(-293 + i * 293, -12, n, 's30') + k.in(-293 + i * 293, 32, c, 's24 cd'), k.C.lgreen, 12)).join('')}
        ${[['1NF', 'one value per cell'], ['2NF', 'the whole key'], ['3NF', 'nothing but the key']].map(([n, d], i) => k.box('n' + i, -430 + i * 293, 95, 274, 105, k.in(-293 + i * 293, 138, n, 's34') + k.in(-293 + i * 293, 178, d, 's24 cd'), k.C.lamber)).join('')}
        ${k.t('e', 0, 275, 'one fact, one place', 's40 cg')}`,
      anim: a => { a.pop('b', 0.4); a.fin('w', 2); a.shake('b', 2.2); a.pop('t0', 3.4); a.pop('t1', 4); a.pop('t2', 4.6); a.pop('n0', 5.8); a.pop('n1', 6.6); a.pop('n2', 7.4); a.fin('e', 8.6); }
    },
    {
      name: "B+ tree", h2: "B+ tree: a very wide tree",
      simple: "In a big library, the first sign says which floor, the next which shelf, and there you find the book. Three looks, not a million.",
      tech: "A **B+ tree** node is one disk **page** (such as 8 or 16 KB) with hundreds of keys, so the tree is **wide and low**. With about 300 children per node, three levels reach 27 million rows. All data pointers are in the **leaves**, and the leaves are **linked**, so range queries just walk along. A binary tree would be about 25 levels deep, which could mean 25 disk reads. A **hash index** is good for `=` only, not for ranges. A **clustered** index stores the rows themselves in key order.",
      say: "Databases use B+ trees because each node is a disk page with hundreds of keys, so a lookup needs three or four reads, and linked leaves make range scans fast.",
      draw: k => `
        ${k.box('r', -160, -315, 320, 80, k.in(0, -262, '100 · 200', 's36 m'), k.C.focus, 10)}
        ${['20 · 60', '120 · 160', '220 · 260'].map((s, i) => k.box('m' + i, -430 + i * 300, -165, 260, 76, k.in(-300 + i * 300, -114, s, 's32 m'), k.C.lamber, 10) + k.arrow('a' + i, -80 + i * 80, -232, -300 + i * 300, -172)).join('')}
        ${['100…119', '120…159', '160…199'].map((s, i) => k.box('l' + i, -330 + i * 245, -10, 215, 76, k.in(-222 + i * 245, 38, s, 's28 m'), k.C.lgreen, 10) + k.arrow('b' + i, -60 + i * 60, -86, -222 + i * 245, -18)).join('')}
        ${k.arrow('c0', -113, 28, -90, 28, k.C.green, 7)}${k.arrow('c1', 132, 28, 155, 28, k.C.green, 7)}
        ${k.dot('d', 0, -345, k.C.terra, 17)}${k.t('q', 330, -262, 'find 130', 's34 ct')}
        ${k.pill('p1', -220, 140, '3 levels → 27 million rows', k.C.lblue, 26)}${k.pill('p2', 220, 140, 'leaves are linked: ranges', k.C.lgreen, 26)}
        ${k.t('e', 0, 235, 'wide and low, so only a few disk reads', 's36 cg')}`,
      anim: a => { a.pop('r', 0.4); a.arr('a0 a1 a2', 1, 0.4); a.pop('m0 m1 m2', 1.4, 0.08); a.arr('b0 b1 b2', 2.3, 0.4); a.pop('l0 l1 l2', 2.8, 0.08); a.fin('q', 3.9); a.fly('d', [[0, -345], [0, -275], [0, -127], [23, -22]], 4.4, 0.8, true); a.fill('m1', 6, 'focus'); a.fill('l1', 6.8, 'focus'); a.arr('c0 c1', 7.6, 0.3); a.pop('p2', 7.9); a.pop('p1', 8.7); a.fin('e', 9.6); }
    },
    {
      name: "Joins", h2: "Three ways to join two tables",
      simple: "Match coats to people. Check every coat for every person. Or put all coats on numbered hooks first. Or sort both lists by name and walk along them together.",
      tech: "**Nested loop**: for each row of A look in B. Good when A is small and B has an **index**. Without an index it is O(n × m). **Hash join**: build a hash table from the smaller table, then check each row of the bigger one. About O(n + m), but only for `=`. **Merge join**: both sides sorted on the key, then one walk. Good for big sorted inputs and ranges. The **query planner** chooses with table **statistics**. Use `EXPLAIN` to see it. Old statistics lead to bad plans.",
      say: "Nested loop with an index for small inputs, hash join for large equality joins, merge join when both sides are sorted. The planner chooses by estimated cost.",
      draw: k => `
        ${[['nested loop', 'check one by one', 'small + index', k.C.lblue], ['hash join', 'hooks with numbers', 'big tables, only =', k.C.lgreen], ['merge join', 'both are sorted', 'one walk along both', k.C.lamber]].map(([n, d, u, c], i) => k.box('j' + i, -430, -315 + i * 145, 860, 128, k.in(-265, -240 + i * 145, n, 's38') + k.in(60, -265 + i * 145, d, 's28 cd') + k.in(60, -220 + i * 145, u, 's30 cg') + [0, 1, 2].map(b => `<rect x="${280 + b * 42}" y="${-285 + i * 145 + (i === 2 ? (2 - b) * 14 : (b * 23) % 30)}" width="30" height="60" rx="5" fill="${[k.C.blue, k.C.green, k.C.amber][b]}" stroke="${k.C.ink}" stroke-width="3"/>`).join(''), c)).join('')}
        ${k.box('x', -330, 135, 660, 80, k.in(0, 187, 'EXPLAIN shows which one is used', 's34'), k.C.card)}
        ${k.t('e', 0, 285, 'the planner picks the cheapest one', 's36 cg')}`,
      anim: a => { a.pop('j0', 0.4); a.pop('j1', 2.3); a.pop('j2', 4.2); a.pop('x', 6.2); a.fin('e', 7.6); }
    },
    {
      name: "The log", h2: "ACID and the log: surviving a power cut",
      simple: "Before a shopkeeper moves any goods, he writes it in a notebook. If the lights go out, he reads the notebook and finishes or cancels each job.",
      tech: "**Atomicity**: all or nothing. **Consistency**: the rules stay true. **Isolation**: transactions do not disturb each other. **Durability**: after commit, it stays. With **write-ahead logging (WAL)** the change is written to a log on disk **before** the data pages. Commit only needs the log to be on disk. After a crash: **redo** committed work that is missing in the data files, and **undo** unfinished work (some databases, such as PostgreSQL, just ignore the unfinished versions). A **checkpoint** limits how much log must be read.",
      say: "Durability and atomicity come from write-ahead logging: log first, data later. After a crash the database redoes committed changes and removes unfinished ones.",
      draw: k => `
        ${k.box('l', -430, -300, 380, 270, k.in(-240, -258, 'log (first)', 's30 cg') + ['T1: A 100 → 50', 'T1: B 20 → 70', 'T1: commit', 'T2: C 9 → 4'].map((s, i) => k.in(-240, -205 + i * 48, s, 's28 m')).join(''), k.C.lgreen)}
        ${k.sym('d', 'db', 280, -190, 170, 180, '')}${k.t('dt', 280, -65, 'data files (later)', 's30')}${k.arrow('a', -40, -180, 170, -180)}
        ${k.box('z', -430, 0, 860, 84, k.in(0, 55, 'power cut!', 's42 ct'), k.C.lterra)}
        ${k.pill('r', -220, 135, 'T1 committed: do it again', k.C.lgreen, 25)}${k.pill('u', 220, 135, 'T2 did not: forget it', k.C.lterra, 25)}
        ${k.t('ac', 0, 215, 'all or nothing · rules · alone · stays', 's32 cd')}
        ${k.t('e', 0, 290, 'write the log first, then the data', 's38 cg')}`,
      anim: a => { a.pop('l', 0.4); a.bump('l', 1.6, 1.05); a.pop('d', 2.4); a.fin('dt', 2.6); a.arr('a', 3, 0.6); a.pop('z', 4.3); a.shake('d l', 4.6); a.pop('r', 5.8); a.pop('u', 6.7); a.fin('ac', 7.8); a.fin('e', 8.8); }
    },
    {
      name: "Isolation", h2: "Isolation: what can you see?",
      simple: "You count the money while a friend is putting some in. Do you see the half-finished work? Do you get the same number if you count again?",
      tech: "**Dirty read**: you see data that is not committed. **Non-repeatable read**: the same row changes between two reads. **Phantom**: new rows appear in the same query. Levels in the SQL standard: **Read uncommitted** (allows all), **Read committed** (no dirty reads), **Repeatable read** (also no non-repeatable reads), **Serializable** (as if one after another). PostgreSQL uses read committed by default and MySQL InnoDB uses repeatable read. Real databases differ a little from the standard.",
      say: "Higher isolation removes dirty reads, then non-repeatable reads, then phantoms, but costs concurrency. I keep the default and use row locks or serializable for critical updates.",
      draw: k => `
        ${['dirty', 'changed row', 'new rows'].map((s, i) => k.t('h' + i, 40 + i * 165, -290, s, 's24')).join('')}
        ${[['read uncommitted', '111'], ['read committed', '011'], ['repeatable read', '001'], ['serializable', '000']].map(([n, m], y) => k.box('r' + y, -430, -262 + y * 92, 860, 80, k.in(-245, -210 + y * 92, n, 's32'), [k.C.lterra, k.C.lamber, k.C.lblue, k.C.lgreen][y], 12) + [0, 1, 2].map(i => (m[i] === '1' ? k.no : k.ok)('c' + y + i, 40 + i * 165, -222 + y * 92, 24)).join('')).join('')}
        ${k.arrow('a', -300, 145, 300, 145, k.C.ink, 6)}${k.t('a1', -300, 195, 'faster', 's30')}${k.t('a2', 300, 195, 'safer', 's30')}
        ${k.t('e', 0, 280, 'each level removes one more surprise', 's36 cg')}`,
      anim: a => { a.fin('h0 h1 h2', 0.4, 1, 0.1); for (let y = 0; y < 4; y++) { a.pop('r' + y, 1.2 + y * 1.4); a.pop('c' + y + '0 c' + y + '1 c' + y + '2', 1.6 + y * 1.4, 0.08); } a.arr('a', 7.2, 0.6); a.fin('a1 a2', 7.4); a.fin('e', 8.6); }
    },
    {
      name: "Locks and MVCC", h2: "Locks and MVCC: many people at once",
      simple: "A lock is a \"please wait\" sign on a page. MVCC is a photocopy: readers read the old copy while a writer makes the new one. So nobody waits.",
      tech: "**Shared lock**: many readers. **Exclusive lock**: one writer. **Two-phase locking (2PL)**: first only take locks, then only release them. This gives a serializable result, but deadlocks are possible. **MVCC** keeps several **versions** of a row, so **readers do not block writers** and writers do not block readers. Two writers of one row still wait. **Pessimistic** locking: `SELECT ... FOR UPDATE`. **Optimistic**: a **version** column and a check on update. Good when conflicts are rare.",
      say: "MVCC gives each transaction a snapshot, so readers and writers do not block each other. For write conflicts I use SELECT FOR UPDATE or an optimistic version check.",
      draw: k => `
        ${k.t('h', -430, -300, 'price of chai', 's32 st')}
        ${k.box('v1', -430, -270, 300, 110, k.in(-280, -225, 'version 1', 's28 cd') + k.in(-280, -183, '₹10', 's40'), k.C.lblue)}${k.box('v2', -100, -270, 300, 110, k.in(50, -225, 'version 2', 's28 cd') + k.in(50, -183, '₹12', 's40'), k.C.lgreen)}
        ${k.sym('r', 'user', -330, -70, 80, 96, 'reader', 's28')}${k.sym('w', 'user', 50, -70, 80, 96, 'writer', 's28')}
        ${k.arrow('a1', -330, -120, -330, -152, k.C.blue, 7)}${k.arrow('a2', 50, -120, 50, -152, k.C.green, 7)}
        ${k.t('n', 325, -200, 'nobody', 's36 cg')}${k.t('n2', 325, -155, 'waits', 's36 cg')}
        ${k.box('p', -430, 50, 410, 130, k.in(-225, 100, 'lock first', 's34') + k.in(-225, 145, 'many conflicts', 's28 cd'), k.C.lterra)}${k.box('o', 20, 50, 410, 130, k.in(225, 100, 'check the version', 's34') + k.in(225, 145, 'few conflicts', 's28 cd'), k.C.lamber)}
        ${k.t('e', 0, 265, 'two writers on one row still have to wait', 's34')}`,
      anim: a => { a.fin('h', 0.4); a.pop('v1', 0.8); a.pop('r', 1.4); a.arr('a1', 1.9, 0.3); a.pop('w', 2.8); a.arr('a2', 3.3, 0.3); a.pop('v2', 3.7); a.fin('n n2', 5); a.pop('p', 6.2); a.pop('o', 7); a.fin('e', 8.4); }
    }
  ],
  qa: [
    ["What does 3NF forbid?", "A non-key column that depends on another non-key column."],
    ["Why a B+ tree and not a binary tree?", "Each node holds hundreds of keys in one disk page, so there are only a few levels."],
    ["What is written first, the log or the data?", "The log. This is write-ahead logging."],
    ["What is a phantom read?", "The same query returns new rows, because another transaction added them."],
    ["Do readers block writers with MVCC?", "No. Readers see an older version of the row."]
  ]
});

BE.chapter({
  n: 8, title: "OOP and good design", lines: ["OOP and", "good design"],
  topics: [["four ideas", "overload, override", "interface"], ["composition", "SOLID", "patterns"]],
  example: "Running example: a payment system for Billu's shop",
  intro: "Object-oriented questions are asked in almost every first round. Later, in the low-level design round, you use the same ideas to design a parking lot or a payment system.",
  points: ["Class and object", "The four ideas with one example", "Overloading and overriding", "Why composition is often better", "SOLID and common patterns"],
  scenes: [
    {
      name: "Class and object", h2: "A class is a plan, an object is the thing",
      simple: "A house plan is only paper. From one plan you can build ten houses. Each has its own colour and its own people inside.",
      tech: "A **class** describes **fields** (state) and **methods** (behaviour). An **object** is an instance, with its own values, usually on the **heap**. A **constructor** sets the first valid state. `static` members belong to the class, not to an object. In Java, `==` on objects compares **references** and `equals` compares **content** if the class defines it. If you override `equals`, override `hashCode` too, or the object gets lost in a HashMap.",
      say: "A class is a blueprint with state and behaviour. An object is an instance with its own state. Static members are shared by all.",
      draw: k => `
        ${k.box('c', -430, -290, 360, 300, k.in(-250, -240, 'class Payment', 's34') + `<line x1="-425" y1="-215" x2="-75" y2="-215" stroke="${k.C.ink}" stroke-width="4"/>` + k.in(-250, -170, 'amount', 's30 m') + k.in(-250, -125, 'status', 's30 m') + `<line x1="-425" y1="-100" x2="-75" y2="-100" stroke="${k.C.ink}" stroke-width="4"/>` + k.in(-250, -55, 'pay( )', 's30 m') + k.in(-250, -10, 'refund( )', 's30 m'), k.C.lblue)}
        ${[['₹50', 'paid'], ['₹200', 'waiting'], ['₹10', 'refunded']].map(([m, s], i) => k.box('o' + i, 130, -290 + i * 105, 300, 90, k.in(205, -233 + i * 105, m, 's34') + k.in(335, -234 + i * 105, s, 's28 cd'), [k.C.lgreen, k.C.lamber, k.C.lterra][i]) + k.arrow('a' + i, -65, -140, 120, -245 + i * 105)).join('')}
        ${k.t('l', -250, 60, 'the plan', 's32 ca')}${k.t('r', 280, 60, 'the objects', 's32 ca')}
        ${k.box('n', -430, 100, 860, 90, k.in(0, 157, 'fields = what it knows · methods = what it does', 's32'), k.C.card)}
        ${k.t('e', 0, 270, 'one class, many objects', 's38 cg')}`,
      anim: a => { a.pop('c', 0.4); a.fin('l', 1); for (let i = 0; i < 3; i++) { a.arr('a' + i, 2 + i * 0.9, 0.4); a.pop('o' + i, 2.3 + i * 0.9); } a.fin('r', 4.8); a.pop('n', 6); a.fin('e', 7.4); }
    },
    {
      name: "Four ideas", h2: "The four ideas of OOP",
      simple: "A car. You use the pedal and do not see the engine. You do not touch the fuel pipes. An electric car is still a car. And \"go\" works in every car, each in its own way.",
      tech: "**Encapsulation**: keep data private and change it only through methods, so the object is always valid. **Abstraction**: show **what** it does and hide **how**. **Inheritance**: a class gets the fields and methods of another (**is-a**). **Polymorphism**: the same call does different things for different objects. People mix up the first two: abstraction is about a simple **view**, encapsulation is about **protecting** the inside.",
      say: "Encapsulation protects state, abstraction hides complexity, inheritance reuses through is-a, and polymorphism lets one interface have many behaviours.",
      draw: k => [['encapsulation', 'balance is private', 'protect the inside', k.C.lblue], ['abstraction', 'just call pay( )', 'hide how it works', k.C.lamber], ['inheritance', 'CardPayment is a Payment', 'take from the parent', k.C.lgreen], ['polymorphism', 'one pay( ), many ways', 'same call, own action', k.C.lpurple]].map(([n, x, d, c], i) => k.box('b' + i, i % 2 ? 15 : -435, -310 + (i >> 1) * 235, 420, 215, k.in(i % 2 ? 225 : -225, -250 + (i >> 1) * 235, n, 's40') + k.in(i % 2 ? 225 : -225, -190 + (i >> 1) * 235, x, 's28 cd') + k.in(i % 2 ? 225 : -225, -135 + (i >> 1) * 235, d, 's30 cg'), c)).join('') + k.t('e', 0, 235, 'protect · hide · reuse · vary', 's40'),
      anim: a => { for (let i = 0; i < 4; i++) a.pop('b' + i, 0.5 + i * 1.6); a.fin('e', 7.6); }
    },
    {
      name: "Polymorphism", h2: "Overloading and overriding",
      simple: "\"Open\" works for a door, a tin and an app: you choose by what you hold. That is overloading. A child who cooks grandma's dish in a new way is overriding.",
      tech: "**Overloading**: same name, **different parameters**, in one class. The **compiler** chooses: **static binding**. A different return type alone is not enough. **Overriding**: a child class writes its own version with the **same signature**. The choice is made at **run time** by the real object: **dynamic binding**, often with a **vtable**. In Java, static, private and final methods cannot be overridden. In C++ you need `virtual`, and a base class used through pointers needs a **virtual destructor**.",
      say: "Overloading is resolved at compile time by parameters. Overriding is resolved at run time by the actual object type, usually through a vtable.",
      draw: k => `
        ${k.box('l', -430, -310, 410, 270, k.in(-225, -262, 'overloading', 's36') + ['add(int, int)', 'add(int, int, int)', 'add(text, text)'].map((s, i) => k.in(-225, -200 + i * 45, s, 's28 m')).join('') + k.in(-225, -60, 'chosen when compiled', 's26 cd'), k.C.lblue)}
        ${k.box('r', 20, -310, 410, 270, k.in(225, -262, 'overriding', 's36') + k.in(225, -200, 'Payment.pay( )', 's28 m') + k.in(225, -155, 'Card.pay( )', 's28 m') + k.in(225, -110, 'Upi.pay( )', 's28 m') + k.in(225, -60, 'chosen when it runs', 's26 cd'), k.C.lgreen)}
        ${k.code('c', -330, -5, ['Payment p = new Upi();', 'p.pay();   // runs Upi.pay'], 660, 32)}
        ${k.t('t', 0, 195, 'the real object decides, not the variable type', 's34')}
        ${k.t('e', 0, 275, 'new payment type? the old code does not change', 's34 cg')}`,
      anim: a => { a.pop('l', 0.4); a.pop('r', 2.2); a.pop('c', 4.2); a.hl('c', 0, 4.9, 32); a.hl('c', 1, 6, 32); a.fin('t', 6.6); a.fin('e', 8); }
    },
    {
      name: "Interfaces", h2: "Interface or abstract class?",
      simple: "A wall socket is an interface: any device with the right plug works. An abstract class is a half-built house: the base is ready, and you finish the rest.",
      tech: "An **interface** is a **contract**: which methods must exist. A class can implement **many**. An **abstract class** can also have **fields, constructors and finished methods**, but a class can extend only **one** in Java. Use an interface for a **can-do** ability shared by different things, and an abstract class for close relatives with common code. Since Java 8 interfaces can have `default` methods. Multiple class inheritance brings the **diamond problem**: two parents have the same method, so which one runs?",
      say: "An interface is a contract that many unrelated classes can implement. An abstract class shares state and code between closely related classes.",
      draw: k => `
        ${k.box('i', -430, -310, 410, 210, k.in(-225, -260, 'interface', 's38') + k.in(-225, -210, 'only the promise', 's28 cd') + k.in(-225, -165, 'pay( )', 's32 m') + k.in(-225, -120, 'a class can have many', 's26 cg'), k.C.lblue)}
        ${k.box('a', 20, -310, 410, 210, k.in(225, -260, 'abstract class', 's38') + k.in(225, -210, 'promise + ready code', 's28 cd') + k.in(225, -165, 'amount, log( )', 's32 m') + k.in(225, -120, 'only one parent', 's26 ct'), k.C.lamber)}
        ${k.t('d', -300, -40, 'the diamond problem', 's28 cd')}
        ${k.pill('d0', 60, -40, 'A', k.C.card, 32)}${k.pill('d1', -60, 50, 'B', k.C.card, 32)}${k.pill('d2', 180, 50, 'C', k.C.card, 32)}${k.pill('d3', 60, 140, 'D: which one?', k.C.lterra, 30)}
        ${k.line('l1', 40, -12, -40, 24, k.C.ink, 5)}${k.line('l2', 80, -12, 160, 24, k.C.ink, 5)}${k.line('l3', -40, 78, 30, 112, k.C.ink, 5)}${k.line('l4', 160, 78, 90, 112, k.C.ink, 5)}
        ${k.t('e', 0, 250, 'ability → interface · family → abstract class', 's34 cg')}`,
      anim: a => { a.pop('i', 0.4); a.pop('a', 2); a.fin('d', 4); a.pop('d0', 4.3); a.draw('l1 l2', 4.6, 0.3); a.pop('d1 d2', 4.9, 0.05); a.draw('l3 l4', 5.5, 0.3); a.pop('d3', 5.9); a.shake('d3', 6.4); a.fin('e', 7.8); }
    },
    {
      name: "Composition", h2: "Has-a is often better than is-a",
      simple: "A robot with changeable arms is better than a new robot for every job. To add a new skill, change the arm, not the whole robot.",
      tech: "**Inheritance** is a tight link: a change in the parent can break every child, and a mix of features makes too many classes (EmailUrgentLoggedNotifier). **Composition** puts small objects inside: `Order` **has a** `Payment`. You can change the part at run time and test it alone. Words used in interviews: **association** (they know each other), **aggregation** (a team has players, and players live on without it), **composition** (a house has rooms, and rooms die with it).",
      say: "I prefer composition over inheritance: it is looser, testable, and parts can change at run time. I use inheritance only for a true is-a relationship.",
      draw: k => `
        ${k.t('h1', -225, -300, 'inheritance', 's34 ct')}${k.t('h2', 225, -300, 'composition', 's34 cg')}
        ${k.pill('p', -225, -245, 'Order', k.C.lterra, 32)}${['CardOrder', 'UpiOrder', 'CardGift', 'UpiGift'].map((s, i) => k.pill('c' + i, -325 + (i % 2) * 205, -155 + (i >> 1) * 70, s, k.C.lterra, 26)).join('')}
        ${k.t('m', -225, -5, 'a new class for each mix', 's28 ct')}
        ${k.box('o', 60, -270, 330, 220, k.in(225, -225, 'Order', 's36'), k.C.lgreen)}${k.box('s', 95, -195, 260, 60, '', k.C.card, 30)}${k.box('g', 95, -122, 260, 60, k.in(225, -83, 'gift wrap', 's28'), k.C.card, 30)}
        ${k.seq('v', 225, -156, ['card', 'UPI', 'cash'], 's30')}
        ${k.t('n', 225, -5, 'change one part', 's28 cg')}
        ${[['association', 'know each other'], ['aggregation', 'team and players'], ['composition', 'house and rooms']].map(([n, d], i) => k.box('w' + i, -430 + i * 293, 45, 274, 115, k.in(-293 + i * 293, 92, n, 's32') + k.in(-293 + i * 293, 134, d, 's26 cd'), k.C.lamber)).join('')}
        ${k.t('e', 0, 240, 'prefer "has a" to "is a"', 's40 cg')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('p', 0.7); a.pop('c0 c1 c2 c3', 1.2, 0.15); a.fin('m', 2.8); a.fin('h2', 3.6); a.pop('o', 3.9); a.pop('s g', 4.3, 0.1); a.seq('v', 0, 4.8); a.seq('v', 1, 5.8); a.seq('v', 2, 6.8); a.fin('n', 7); a.pop('w0 w1 w2', 7.8, 0.12); a.fin('e', 9.6); }
    },
    {
      name: "SOLID", h2: "SOLID and patterns you will be asked",
      simple: "Five rules for code that is easy to change. And patterns are recipes: famous answers to problems that come back again and again.",
      tech: "**S**ingle responsibility: one reason to change. **O**pen/closed: add new code, do not edit old code. **L**iskov: a child must work wherever the parent works (a Square is a bad child of Rectangle). **I**nterface segregation: small interfaces. **D**ependency inversion: depend on interfaces, not on concrete classes. Patterns: **Singleton** (one object), **Factory** (creates objects), **Strategy** (change the algorithm), **Observer** (tell listeners), **Decorator** (add a feature by wrapping), **Adapter** (make two shapes fit).",
      say: "I name the principle and show it: a PaymentStrategy interface gives open/closed and dependency inversion, so a new payment type is a new class, not another if.",
      draw: k => `
        ${[['S', 'one job'], ['O', 'add, do not edit'], ['L', 'child fits as parent'], ['I', 'small interfaces'], ['D', 'depend on a promise']].map(([l, d], i) => k.box('s' + i, -430, -315 + i * 78, 400, 68, k.in(-390, -269 + i * 78, l, 's40 ct') + k.in(-205, -271 + i * 78, d, 's28'), k.C.lblue, 12)).join('')}
        ${[['Factory', 'makes it'], ['Strategy', 'swaps the way'], ['Observer', 'tells everyone'], ['Decorator', 'wraps and adds'], ['Singleton', 'only one']].map(([l, d], i) => k.box('p' + i, 30, -315 + i * 78, 400, 68, k.in(130, -271 + i * 78, l, 's30') + k.in(325, -272 + i * 78, d, 's26 cd'), k.C.lamber, 12)).join('')}
        ${k.code('c', -430, 95, ['if (type == "card") ... else if (type == "upi") ...', 'payment.pay(amount);  // new type = new class'], 860, 25)}
        ${k.no('x', 395, 128, 20)}${k.ok('o', 395, 170, 20)}
        ${k.t('e', 0, 275, 'a long if-else on type? use Strategy', 's36 cg')}`,
      anim: a => { for (let i = 0; i < 5; i++) a.pop('s' + i, 0.5 + i * 0.7); for (let i = 0; i < 5; i++) a.pop('p' + i, 4.4 + i * 0.6); a.pop('c', 7.8); a.hl('c', 0, 8.4, 25); a.pop('x', 8.8); a.hl('c', 1, 9.6, 25); a.pop('o', 10); a.fin('e', 10.8); }
    }
  ],
  qa: [
    ["Abstraction or encapsulation: which one protects data?", "Encapsulation. Abstraction hides how something works."],
    ["Who chooses the method in overriding?", "The real object, at run time."],
    ["When do you use an interface and not an abstract class?", "When unrelated classes share an ability, or a class needs more than one."],
    ["Why prefer composition?", "Looser link, parts can change at run time, and no explosion of classes."],
    ["Which pattern replaces a long if-else on type?", "Strategy, often together with a Factory."]
  ]
});
