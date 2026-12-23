BE.chapter({
  n: 1, title: "What an operating system does", lines: ["What an OS", "really does"],
  topics: [["kernel", "user mode", "kernel mode"], ["interrupts", "boot", "kinds of OS"]],
  example: "Running example: a hotel with one kitchen",
  blurb: "The kernel, user and kernel mode, interrupts, booting, and four words that sound the same.", lesson: "processes-and-threads",
  covers: "what an operating system does, kernel, user mode and kernel mode, traps, interrupts and polling, DMA, the boot process, monolithic and microkernels, multiprogramming, multitasking, multiprocessing and multithreading",
  intro: "Your laptop has one keyboard, a few CPU cores and maybe a hundred programs that all want them. Somebody has to share things out and keep order. That is the operating system.",
  points: ["The four big jobs of the kernel", "Why a program cannot touch the disk", "How a key press reaches your app", "What happens when you press the power button", "Multitasking, multiprocessing and friends"],
  scenes: [
    {
      name: "The job", h2: "The operating system is the reception desk",
      simple: "A hotel has one kitchen and many guests. Guests do not walk into the kitchen. They ask the reception, and the reception makes sure everybody gets food and nobody takes it all.",
      tech: "The **operating system** shares the hardware between programs and hides its details. Its core is the **kernel**, which has four big jobs: it runs **processes**, gives out **memory**, keeps **files**, and talks to **devices** through **drivers**. It also keeps programs apart, so a bug in one does not break the others. The shell, the desktop and your apps are not part of the kernel. They ask it for things.",
      say: "An operating system shares the hardware between programs and protects them from each other. The kernel handles processes, memory, files and devices.",
      draw: k => `
        ${['browser', 'music', 'game'].map((s, i) => k.pill('a' + i, -260 + i * 260, -285, s, k.C.lblue, 34)).join('')}
        ${[0, 1, 2].map(i => k.arrow('d' + i, -260 + i * 260, -245, -260 + i * 260, -185, k.C.ink, 5)).join('')}
        ${k.box('k', -430, -175, 860, 190, k.in(0, -125, 'kernel', 's38'), k.C.focus)}
        ${['processes', 'memory', 'files', 'devices'].map((s, i) => k.pill('j' + i, -312 + i * 208, -50, s, k.C.card, 30)).join('')}
        ${[0, 1, 2, 3].map(i => k.arrow('u' + i, -312 + i * 208, 25, -312 + i * 208, 85, k.C.ink, 5)).join('')}
        ${['CPU', 'RAM', 'disk', 'network'].map((s, i) => k.box('h' + i, -402 + i * 208, 95, 180, 90, k.in(-312 + i * 208, 152, s, 's34'), k.C.lgreen)).join('')}
        ${k.t('e', 0, 270, 'apps ask, the kernel decides, the hardware works', 's34 cg')}`,
      anim: a => { a.pop('a0 a1 a2', 0.4, 0.12); a.pop('h0 h1 h2 h3', 1.4, 0.12); a.pop('k', 2.8); a.arr('d0 d1 d2', 3.4, 0.4); for (let i = 0; i < 4; i++) { a.pop('j' + i, 4.4 + i * 0.7); a.arr('u' + i, 4.7 + i * 0.7, 0.4); } a.bump('k', 7.8, 1.03); a.fin('e', 8.2); }
    },
    {
      name: "Two modes", h2: "User mode and kernel mode",
      simple: "Guests may use the lobby. A door says \"staff only\". If a guest tries to open it, security stops him. Staff can go everywhere.",
      tech: "The CPU itself has two modes. In **user mode** a program can use only its own memory and normal instructions. In **kernel mode** everything is allowed. Dangerous, **privileged** instructions in user mode cause a **trap**: the CPU jumps into the kernel, and the kernel usually ends the program. So a broken app closes alone, but a bug in a **driver**, which runs in kernel mode, can stop the whole machine. To do anything outside, a program makes a **system call**.",
      say: "User mode limits a program to its own memory and safe instructions. Kernel mode can do everything. A privileged instruction in user mode traps into the kernel.",
      draw: k => `
        ${k.box('u', -440, -300, 400, 330, k.in(-240, -250, 'user mode', 's36'), k.C.lblue)}${k.box('k', 40, -300, 400, 330, k.in(240, -250, 'kernel mode', 's36'), k.C.focus)}
        ${k.pill('a', -240, -170, 'your app', k.C.card, 32)}${k.pill('p1', -240, -80, 'own memory', k.C.lgreen, 28)}${k.pill('p2', -240, -15, 'normal code', k.C.lgreen, 28)}
        ${k.pill('q1', 240, -170, 'all memory', k.C.card, 30)}${k.pill('q2', 240, -95, 'disk, network', k.C.card, 30)}${k.pill('q3', 240, -20, 'drivers', k.C.card, 30)}
        ${k.dot('x', -130, -170, k.C.terra, 18)}${k.no('n', 0, -170, 32)}
        ${k.t('w', 0, 90, 'app touches the disk by itself: trap, app is closed', 's32 ct')}
        ${k.arrow('s', -200, 160, 200, 160, k.C.green, 8)}${k.t('s1', 0, 145, 'system call', 's32 cg')}${k.t('s2', -330, 172, 'app asks', 's30')}${k.t('s3', 335, 172, 'kernel does it', 's30')}
        ${k.t('e', 0, 270, 'the only legal way in is a system call', 's36')}`,
      anim: a => { a.pop('u', 0.4); a.pop('k', 0.8); a.pop('a', 1.5); a.pop('p1 p2', 2, 0.2); a.pop('q1 q2 q3', 2.9, 0.2); a.fly('x', [[-130, -170], [-30, -170], [-110, -170]], 4.6, 0.45); a.pop('n', 5); a.shake('a', 5.1); a.fin('w', 5.5); a.dim('a', 6, 0.35); a.fin('s2', 7); a.arr('s', 7.2, 0.7); a.fin('s1', 7.4); a.fin('s3', 7.9); a.fin('a', 7.9); a.fin('e', 8.8); }
    },
    {
      name: "Interrupts", h2: "Interrupts: the bell on the desk",
      simple: "The reception could walk to the door every minute to look for guests. It is smarter to put a bell on the desk. The bell rings only when somebody is there.",
      tech: "Checking a device again and again is **polling**, and it wastes CPU. Instead the device sends an **interrupt**. The CPU saves what it is doing, jumps to an **interrupt handler** in the kernel, and then goes back. A handler must be short, and longer work is done later. For big data the device writes straight into memory with **DMA** and rings the bell once at the end. A **timer interrupt** is what lets the kernel take the CPU back from a program.",
      say: "A device raises an interrupt, the CPU saves its state and runs a short handler in the kernel. DMA moves big blocks without the CPU, and the timer interrupt makes multitasking possible.",
      draw: k => `
        ${k.t('h1', -230, -305, 'polling', 's36 ct')}${k.sym('d1', 'gate', -380, -190, 100, 100, '')}${k.t('q0', -190, -225, 'anybody? no', 's30')}${k.t('q1', -190, -180, 'anybody? no', 's30')}${k.t('q2', -190, -135, 'anybody? no', 's30')}
        ${k.t('h2', 230, -305, 'interrupt', 's36 cg')}${k.sym('b', 'bell', 130, -190, 90, 96, '')}${k.t('r', 320, -180, 'ring!', 's40 cg')}
        ${k.line('m', 0, -310, 0, -90, k.C.depth, 4, true)}
        ${['app runs', 'save state', 'handler', 'app goes on'].map((s, i) => k.box('s' + i, -450 + i * 228, -40, 208, 90, k.in(-346 + i * 228, 16, s, 's32'), [k.C.lblue, k.C.card, k.C.focus, k.C.lblue][i])).join('')}
        ${[0, 1, 2].map(i => k.arrow('a' + i, -240 + i * 228, 5, -224 + i * 228, 5, k.C.ink, 5, 16)).join('')}
        ${k.t('t1', -118, 95, 'a key was pressed', 's28 ct')}
        ${k.pill('p1', -240, 175, 'DMA: disk writes into memory by itself', k.C.lgreen, 25)}${k.pill('p2', 250, 175, 'timer: every few ms', k.C.lamber, 25)}
        ${k.t('e', 0, 285, 'do your work until the bell rings', 's36 cg')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('d1', 0.6); a.fin('q0', 1); a.fin('q1', 1.5); a.fin('q2', 2); a.show('m', 2.3); a.fin('h2', 2.5); a.pop('b', 2.7); a.shake('b', 3.4); a.fin('r', 3.5); a.pop('s0', 4.3); a.fin('t1', 4.9); a.arr('a0', 5.1, 0.25); a.pop('s1', 5.3); a.arr('a1', 5.9, 0.25); a.pop('s2', 6.1); a.arr('a2', 6.8, 0.25); a.pop('s3', 7); a.pop('p1', 8); a.pop('p2', 8.6); a.fin('e', 9.6); }
    },
    {
      name: "Boot", h2: "From the power button to the login screen",
      simple: "In the morning a guard switches on the lights and checks the building. Then he wakes the manager. The manager calls the staff, and at last the doors open.",
      tech: "**1.** The **firmware** (UEFI, earlier BIOS) checks the hardware: this is **POST**. **2.** It loads the **boot loader** from the disk, such as GRUB or the Windows Boot Manager. **3.** The boot loader puts the **kernel** in memory and starts it. **4.** The kernel sets up memory, drivers and the file system. **5.** It starts the first process, number **1**, which is `systemd` on most Linux systems. **6.** That process starts all the services and the login screen.",
      say: "Firmware runs POST and loads the boot loader, the boot loader loads the kernel, the kernel starts process 1, and process 1 starts the services and the login.",
      draw: k => `
        ${['firmware', 'boot loader', 'kernel', 'process 1', 'login'].map((s, i) => k.box('b' + i, -440 + i * 100, 170 - i * 110, 380, 90, k.in(-250 + i * 100, 226 - i * 110, (i + 1) + '. ' + s, 's36'), [k.C.lamber, k.C.lblue, k.C.focus, k.C.lgreen, k.C.lpurple][i])).join('')}
        ${['checks the hardware', 'finds the system', 'memory and drivers', 'systemd', ''].map((s, i) => s ? k.t('t' + i, -40 + i * 100, 226 - i * 110, s, 's28 st cd') : '').join('')}
        ${k.dot('d', -470, 215, k.C.terra, 16)}
        ${k.t('e', -440, -290, 'each step wakes the next one', 's34 st cg')}`,
      anim: a => { for (let i = 0; i < 5; i++) { a.pop('b' + i, 0.5 + i * 1.5); if (i < 4) a.fin('t' + i, 0.9 + i * 1.5); a.fly('d', i ? [[-470 + (i - 1) * 100, 215 - (i - 1) * 110], [-470 + i * 100, 215 - i * 110]] : [[-490, 215], [-470, 215]], 0.5 + i * 1.5, 0.4, true); } a.bump('b4', 7.4, 1.08); a.fin('e', 8); }
    },
    {
      name: "Kernel types", h2: "One big kernel or a small one?",
      simple: "One hotel keeps the kitchen, laundry and garage in the main building. It is fast, but a fire spreads. Another keeps only the reception there and puts the rest in separate houses.",
      tech: "In a **monolithic** kernel all services, such as files, drivers and the network, run together in kernel mode. Calls between them are fast, but a bad driver can crash everything. **Linux** is monolithic, with **modules** it can load while running. A **microkernel** keeps only the minimum inside: scheduling, memory and messages. The rest runs in user mode, so it is safer, but it needs more messages and mode switches. **Hybrid** kernels, as in Windows and macOS, mix both.",
      say: "A monolithic kernel like Linux runs all services in kernel mode: fast, but one bug can crash it. A microkernel moves services to user mode: safer, with more message passing.",
      draw: k => `
        ${k.t('h1', -230, -300, 'monolithic: Linux', 's34')}${k.t('h2', 230, -300, 'microkernel', 's34')}
        ${k.box('m', -430, -270, 400, 290, '', k.C.focus)}${['scheduler', 'memory', 'files', 'drivers', 'network'].map((s, i) => k.pill('m' + i, -230 + (i > 2 ? (i - 3.5) * 180 : i < 2 ? (i - 0.5) * 190 : 0), [-215, -215, -140, -65, -65][i], s, k.C.card, 28)).join('')}
        ${k.box('n', 90, -90, 280, 110, k.in(230, -50, 'scheduler, memory', 's27') + k.in(230, -8, 'messages', 's27'), k.C.focus)}
        ${['files', 'drivers', 'network'].map((s, i) => k.pill('n' + i, [70, 215, 372][i], -205, s, k.C.lblue, 28)).join('')}
        ${[0, 1, 2].map(i => k.arrow('a' + i, [70, 215, 372][i], -175, 150 + i * 80, -100, k.C.ink, 5)).join('')}
        ${k.t('t1', -230, 75, 'fast calls inside', 's30 cg')}${k.t('t2', -230, 120, 'a bad driver can crash all', 's30 ct')}
        ${k.t('t3', 230, 75, 'a bad driver is just restarted', 's30 cg')}${k.t('t4', 230, 120, 'more messages, slower', 's30 ct')}
        ${k.t('e', 0, 235, 'Windows and macOS mix both: hybrid', 's34')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('m', 0.6); a.pop('m0 m1 m2 m3 m4', 1.2, 0.15); a.fin('t1', 2.8); a.shake('m3', 3.4); a.flash('m', 3.5, 'terra', 3); a.fin('t2', 3.8); a.fin('h2', 5); a.pop('n', 5.3); a.pop('n0 n1 n2', 5.9, 0.15); a.arr('a0 a1 a2', 6.6, 0.4); a.shake('n1', 7.6); a.fin('t3', 7.8); a.fin('t4', 8.6); a.fin('e', 9.6); }
    },
    {
      name: "Four words", h2: "Four words that sound the same",
      simple: "One cook with many orders: while soup boils, he cuts bread. Another cook changes the dish every minute. Two cooks really work at once. And one cook can use both hands.",
      tech: "**Multiprogramming**: many programs are in memory. When one waits for the disk, another gets the CPU, so the CPU is never idle. **Multitasking** (time sharing): the CPU also switches after a short **time slice**, so every program feels alive. **Multiprocessing**: two or more CPUs or cores run at the same moment. **Multithreading**: one process has many threads. Switching on one core is **concurrency**. Running at the same instant is **parallelism**.",
      say: "Multiprogramming keeps the CPU busy, multitasking adds time slices, multiprocessing uses several CPUs, and multithreading means many threads in one process.",
      draw: k => {
        const row = (id, y, parts, name) => k.t(id + 't', -450, y + 12, name, 's30 st') + parts.map(([x, w, c], i) => `<g id="s${k.i}_${id}${i}" class="pp" opacity="0"><rect class="bx" x="${x}" y="${y - 26}" width="${w}" height="52" rx="10" fill="${k.C[c]}" stroke="${k.C.ink}" stroke-width="3.5"/></g>`).join('');
        return row('a', -260, [[-130, 180, 'blue'], [50, 240, 'green'], [290, 140, 'blue']], 'multiprogramming') + k.t('an', 50, -200, 'waits for the disk: switch', 's24 cd') +
          row('b', -130, [[-130, 60, 'blue'], [-70, 60, 'green'], [-10, 60, 'amber'], [50, 60, 'blue'], [110, 60, 'green'], [170, 60, 'amber'], [230, 60, 'blue'], [290, 60, 'green'], [350, 80, 'amber']], 'multitasking') + k.t('bn', 150, -70, 'a new turn every few milliseconds', 's24 cd') +
          row('c', 0, [[-130, 560, 'blue']], 'multiprocessing') + row('d', 60, [[-130, 560, 'green']], '') + k.t('cn', 150, 120, 'two cores at the same instant', 's24 cd') +
          k.t('dt0', -450, 192, 'multithreading', 's30 st') + k.box('p', -130, 150, 560, 80, '', k.C.lblue) + [0, 1, 2].map(i => k.pill('t' + i, -30 + i * 180, 190, 'thread ' + (i + 1), k.C.card, 28)).join('') + k.t('e', 0, 310, 'one core switching = concurrent, two cores = parallel', 's32 cg');
      },
      anim: a => { a.fin('at', 0.4); a.pop('a0', 0.8); a.pop('a1', 1.3); a.fin('an', 1.5); a.pop('a2', 1.9); a.fin('bt', 2.9); a.pop('b0 b1 b2 b3 b4 b5 b6 b7 b8', 3.1, 0.12); a.fin('bn', 4.3); a.fin('ct', 5.3); a.pop('c0 d0', 5.5); a.fin('cn', 6); a.fin('dt0', 7); a.pop('p', 7.2); a.pop('t0 t1 t2', 7.6, 0.15); a.fin('e', 9); }
    }
  ],
  qa: [
    ["What is the kernel?", "The core of the operating system. It runs in kernel mode and handles processes, memory, files and devices."],
    ["Why are there two CPU modes?", "So a program cannot touch hardware or the memory of others by itself. It must ask with a system call."],
    ["Interrupt or polling?", "With polling the CPU keeps asking the device. With an interrupt the device tells the CPU, so no time is wasted."],
    ["What is the first process on Linux?", "Process 1, usually systemd. The kernel starts it, and it starts everything else."],
    ["Concurrency or parallelism?", "Concurrency is making progress on many tasks by switching. Parallelism is running them at the same instant on several cores."]
  ]
});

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

BE.chapter({
  n: 3, title: "CPU scheduling", lines: ["CPU", "scheduling"],
  topics: [["FCFS", "SJF", "round robin"], ["priority", "aging", "feedback queues"]],
  example: "Running example: one counter at a bank",
  blurb: "FCFS, shortest job first, round robin, priority, starvation, aging and feedback queues.", lesson: "cpu-scheduling",
  covers: "FCFS and the convoy effect, SJF, SRTF, round robin and quantum, priority, aging, priority inversion, MLFQ, CFS and EEVDF",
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

BE.chapter({
  n: 6, title: "How a program runs", lines: ["How a", "program runs"],
  topics: [["compile", "link", "load"], ["stack and heap", "memory bugs", "garbage collector"]],
  example: "Running example: a recipe book and a cook",
  blurb: "Compiler and interpreter, linking, the memory of a program, stack and heap, memory bugs and garbage collection.", lesson: "memory-management",
  covers: "preprocessor, compiler, assembler, linker and loader, interpreter and JIT, static and dynamic linking, text, data, heap and stack segments, stack overflow, memory leak, dangling pointer, buffer overflow, reference counting, mark and sweep, generational garbage collection",
  intro: "You write text, and the CPU understands only numbers. Between them there is a chain of tools. Knowing this chain explains many error messages and a lot of interview questions.",
  points: ["Four tools from text to program", "Compiler, interpreter and JIT", "Why a program needs other files", "Where variables live", "Leaks, and who cleans up"],
  scenes: [
    {
      name: "Build", h2: "From text to a program: four tools",
      simple: "You write a recipe in Hindi. One person fixes the short forms, one translates it, one writes it in the kitchen's code, and the last one collects all pages into one book.",
      tech: "For C the chain is: the **preprocessor** handles `#include` and `#define`. The **compiler** checks the code and turns it into **assembly**. The **assembler** makes an **object file** `.o` with machine code, but with holes for things from other files. The **linker** joins object files and libraries, fills the holes and writes the **executable**. So a spelling mistake is a **compile error**, but \"undefined reference to foo\" is a **linker error**: the code for `foo` was not found.",
      say: "Preprocess, compile, assemble, link. The compiler works on one file at a time, and the linker joins the object files and resolves the symbols between them.",
      draw: k => `
        ${['main.c', 'assembly', 'main.o', 'program'].map((s, i) => k.box('f' + i, -460 + i * 245, -230, 185, 120, k.in(-367 + i * 245, -158, s, 's34'), [k.C.lblue, k.C.lamber, k.C.lpurple, k.C.lgreen][i])).join('')}
        ${[0, 1, 2].map(i => k.arrow('a' + i, -268 + i * 245, -170, -222 + i * 245, -170, k.C.ink, 6)).join('')}
        ${['preprocess', 'compile', 'assemble', 'link'].map((s, i) => k.t('n' + i, [-367, -245, 0, 245][i], [-255, -65, -65, -65][i], s, 's30 cd')).join('')}
        ${k.t('q', 122, -260, 'has holes', 's28 ct')}
        ${k.box('l1', 20, 5, 200, 80, k.in(120, 55, 'utils.o', 's32'), k.C.lpurple)}${k.box('l2', 20, 105, 200, 80, k.in(120, 155, 'library', 's32'), k.C.lpurple)}
        ${k.path('p1', 'M225,45 C300,40 330,0 350,-95', k.C.green, 7)}${k.path('p2', 'M225,145 C330,140 372,40 372,-95', k.C.green, 7)}
        ${k.pill('e1', -270, 45, 'typing mistake: compiler', k.C.lterra, 29)}${k.pill('e2', -270, 145, 'missing function: linker', k.C.lterra, 29)}
        ${k.t('e', 0, 275, 'the linker fills the holes', 's38 cg')}`,
      anim: a => { a.pop('f0', 0.4); a.fin('n0', 0.9); a.arr('a0', 1.6, 0.4); a.fin('n1', 1.7); a.pop('f1', 2.1); a.arr('a1', 2.9, 0.4); a.fin('n2', 3); a.pop('f2', 3.4); a.fin('q', 3.9); a.pop('l1 l2', 4.8, 0.2); a.arr('a2', 5.7, 0.4); a.fin('n3', 5.8); a.draw('p1 p2', 6, 0.7); a.pop('f3', 6.7); a.pop('e1', 7.6); a.pop('e2', 8.4); a.fin('e', 9.3); }
    },
    {
      name: "Compile or not", h2: "Compiler, interpreter and JIT",
      simple: "A compiler translates the whole book first, and then you read fast. An interpreter stands next to you and translates each line, every time. A JIT writes down the lines you read often.",
      tech: "A **compiler** makes machine code **before** the program runs: C, C++, Go, Rust. It starts fast and runs fast, but you need a build for each kind of machine. An **interpreter** runs the code step by step, which is slower but easy to move, like the standard Python. Python first makes **bytecode**. A **JIT** (just in time) compiler starts by interpreting, finds the **hot** code, and compiles only that part while the program runs. Java and JavaScript engines such as **V8** do this.",
      say: "Compiled code is translated ahead of time, interpreted code is executed step by step. A JIT mixes both: it interprets first and compiles the hot paths at run time.",
      draw: k => [['compiler', 'C, Go, Rust', 'lblue'], ['interpreter', 'Python', 'lterra'], ['JIT', 'Java, JavaScript', 'lgreen']].map(([n, d, c], i) => {
        const y = -270 + i * 170;
        return k.t('n' + i, -455, y + 45, n, 's36 st') + k.t('d' + i, -455, y + 88, d, 's26 st cd') + [0, 1, 2, 3, 4, 5].map(j => `<g id="s${k.i}_b${i}_${j}" class="pp" opacity="0"><rect class="bx" x="${[[-190, 60, 90, 120, 150, 180], [-190, -88, 14, 116, 218, 320], [-190, -88, 14, 116, 166, 216]][i][j]}" y="${y + 10}" width="${[[235, 26, 26, 26, 26, 26], [94, 94, 94, 94, 94, 94], [94, 94, 94, 42, 42, 42]][i][j]}" height="70" rx="10" fill="${k.C[c]}" stroke="${k.C.ink}" stroke-width="4"/></g>`).join('');
      }).join('') + k.t('l0', -72, -315 + 115, '', 's26') + k.t('t0', -72, -165, 'translate all', 's26 cd') + k.t('t1', 140, -165, 'run', 's26 cd') + k.t('t2', 90, 10, 'every line is translated again', 's26 cd') + k.t('t3', 190, 178, 'hot code is compiled', 's26 cg') + k.t('e', 0, 280, 'JIT: slow at the start, fast after a while', 's36 cg'),
      anim: a => { a.fin('n0 d0', 0.4); a.pop('b0_0', 0.9); a.fin('t0', 1.2); a.pop('b0_1 b0_2 b0_3 b0_4 b0_5', 1.8, 0.08); a.fin('t1', 2.2); a.fin('n1 d1', 3.2); a.pop('b1_0 b1_1 b1_2 b1_3 b1_4 b1_5', 3.6, 0.25); a.fin('t2', 5.2); a.fin('n2 d2', 6.2); a.pop('b2_0 b2_1 b2_2', 6.6, 0.25); a.pop('b2_3 b2_4 b2_5', 7.6, 0.08); a.fill('b2_3 b2_4 b2_5', 7.9, 'green'); a.fin('t3', 8.1); a.fin('e', 9); }
    },
    {
      name: "Linking", h2: "Static or dynamic linking",
      simple: "Your recipe needs a sauce. You can copy the sauce recipe into your own book. Or you write \"see the sauce book on the shelf\", and all cooks share that one book.",
      tech: "**Static** linking copies the library code into the program. The file is bigger, but it needs nothing else, and an update of the library means a new build. **Dynamic** linking keeps the code in a shared file, `.so` on Linux or `.dll` on Windows. The **loader** connects it when the program starts. Many programs share one copy in memory, and a security fix helps all of them at once. The risk is a missing or wrong version, called **dependency hell**. Containers solve part of this by packing the libraries too.",
      say: "Static linking copies the library into the binary. Dynamic linking loads a shared library at run time, which saves memory and makes updates easy, but the right version must be there.",
      draw: k => `
        ${k.t('h1', -240, -300, 'static', 's38')}${k.t('h2', 240, -300, 'dynamic', 's38')}
        ${[0, 1].map(i => k.box('s' + i, -450 + i * 220, -260, 200, 210, k.in(-350 + i * 220, -210, 'app ' + 'AB'[i], 's32'), k.C.lblue) + k.pill('c' + i, -350 + i * 220, -115, 'sauce', k.C.focus, 30)).join('')}
        ${[0, 1].map(i => k.box('d' + i, 50 + i * 210, -260, 180, 90, k.in(140 + i * 210, -203, 'app ' + 'CD'[i], 's32'), k.C.lblue)).join('')}
        ${k.box('l', 125, -110, 230, 80, k.in(240, -60, 'sauce.so', 's34'), k.C.focus)}${k.arrow('a0', 150, -162, 200, -118, k.C.ink, 6)}${k.arrow('a1', 340, -162, 285, -118, k.C.ink, 6)}
        ${['big file', 'needs nothing else'].map((s, i) => k.t('p' + i, -240, 15 + i * 45, s, 's30 ' + ['ct', 'cg'][i])).join('')}${['one copy for all', 'wrong version? it breaks'].map((s, i) => k.t('q' + i, 240, 15 + i * 45, s, 's30 ' + ['cg', 'ct'][i])).join('')}
        ${k.pill('f', 0, 150, 'a bug in the sauce', k.C.lterra, 32)}${k.t('f1', -240, 225, 'build every app again', 's30')}${k.t('f2', 240, 225, 'change one file', 's30')}
        ${k.t('e', 0, 310, 'most systems use shared libraries', 's34 cg')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('s0 s1', 0.7, 0.2); a.pop('c0 c1', 1.5, 0.2); a.fin('p0', 2.4); a.fin('p1', 2.9); a.fin('h2', 3.8); a.pop('d0 d1', 4.1, 0.2); a.pop('l', 4.9); a.arr('a0 a1', 5.3, 0.4); a.fin('q0', 6); a.fin('q1', 6.5); a.pop('f', 7.4); a.flash('c0 c1 l', 7.6, 'terra', 3); a.fin('f1', 8.4); a.fin('f2', 9); a.fin('e', 9.8); }
    },
    {
      name: "In memory", h2: "What a program looks like in memory",
      simple: "The cook gets a table. The recipe lies on one end and cannot be changed. Plates pile up on the other end. In the middle is free space, used when something big arrives.",
      tech: "The **loader** builds the address space. **Text**: the code, read only. **Data**: global variables, and **BSS** for those that start at zero. **Heap**: memory you ask for with `malloc` or `new`. It usually grows up, and it lives until it is freed. **Stack**: one **frame** per function call with its local variables and the return address. It grows down and is cleaned when the function returns. Endless recursion fills it: **stack overflow**. The stack is faster because it only moves a pointer.",
      say: "Code, globals, heap and stack. The stack holds call frames and cleans itself. The heap holds objects that live longer, and someone has to free them.",
      draw: k => `
        ${[['stack', 'lblue', -310, 130], ['heap', 'lgreen', 40, 100], ['data', 'lamber', 150, 65], ['code', 'lpurple', 225, 65]].map(([n, c, y, h], i) => k.box('m' + i, -170, y, 340, h, k.in(0, y + h / 2 + 12, n, 's34'), k.C[c], 8)).join('')}
        ${k.t('fr', 0, -60, 'free space', 's30 cd')}
        ${k.arrow('g1', -120, -170, -120, -105, k.C.blue, 8)}${k.arrow('g2', 120, 30, 120, -35, k.C.green, 8)}
        ${k.t('t0', -330, -260, 'function calls', 's28')}${k.t('t0b', -330, -222, 'cleans itself', 's28 cg')}${k.t('t1', -330, 80, 'new Order()', 's28 m')}${k.t('t1b', -330, 118, 'you must free it', 's28 ct')}${k.t('t2', -330, 192, 'globals', 's28')}${k.t('t3', -330, 267, 'read only', 's28')}
        ${['main()', 'cook()', 'cut()'].map((s, i) => k.pill('f' + i, 330, -280 + i * 62, s, k.C.lblue, 28, true)).join('')}
        ${k.pill('o', 330, 60, 'too many calls:', k.C.lterra, 28)}${k.t('o2', 330, 125, 'stack overflow', 's32 ct')}
        `,
      anim: a => { a.pop('m3', 0.4); a.fin('t3', 0.7); a.pop('m2', 1.2); a.fin('t2', 1.5); a.pop('m1', 2.2); a.fin('t1', 2.5); a.fin('t1b', 2.8); a.arr('g2', 3.2, 0.5); a.pop('m0', 4); a.fin('t0', 4.3); a.arr('g1', 4.7, 0.5); a.fin('fr', 5); a.pop('f0', 5.6); a.pop('f1', 6.1); a.pop('f2', 6.6); a.out('f2', 7.3); a.out('f1', 7.7); a.fin('t0b', 8); a.pop('f1 f2', 8.6, 0.1); a.pop('o', 9); a.fin('o2', 9.4); a.shake('m0', 9.5); }
    },
    {
      name: "Memory bugs", h2: "Four famous memory bugs",
      simple: "You rent a locker and lose the key: nobody can use it. You give a locker back but still open it. You give it back twice. Or your bag is too big and pushes into the next locker.",
      tech: "**Memory leak**: memory that is never freed, so the program grows until it dies. **Dangling pointer** or **use after free**: you use memory that is already given back. **Double free**: you free the same memory twice. **Buffer overflow**: you write past the end of an array and damage what lies next to it. On the stack this can overwrite the **return address**, a classic attack. Tools such as **Valgrind** and **AddressSanitizer** find them. **Rust** stops most of them when it compiles.",
      say: "Leak, use after free, double free and buffer overflow. I find them with AddressSanitizer or Valgrind, and languages with garbage collection or ownership avoid most of them.",
      draw: k => [['leak', 'the key is lost', 'lamber'], ['use after free', 'locker is not yours now', 'lterra'], ['double free', 'given back twice', 'lpurple'], ['buffer overflow', 'too big, breaks the next', 'lblue']].map(([n, d, c], i) => {
        const x = -450 + (i % 2) * 460, y = -300 + (i >> 1) * 265;
        return k.box('b' + i, x, y, 440, 245, k.in(x + 220, y + 48, n, 's34') + k.in(x + 220, y + 222, d, 's26 cd'), k.C[c]) + k.cells('c' + i, i === 3 ? ['A', 'B', 'C', 'C'] : ['', 'mine', ''], i === 3 ? x + 60 : x + 70, y + 85, i === 3 ? 80 : 100, { h: 80, fs: 26, fill: k.C.card });
      }).join('') + k.t('e', 0, 290, 'a garbage collector or Rust avoids most of these', 's34 cg') + k.sym('k0', 'key', -85, -180, 90, 45, ''),
      anim: a => { a.pop('b0', 0.4); a.pop('c0_*', 0.7, 0.08); a.pop('k0', 1.2); a.mv('k0', 1.8, 60, 60, 0.5); a.out('k0', 2.1); a.fill('c0_1', 2.4, 'depth'); a.pop('b1', 3.1); a.pop('c1_*', 3.4, 0.08); a.fill('c1_1', 4, 'lgreen'); a.flash('c1_1', 4.2, 'terra', 3); a.pop('b2', 5.2); a.pop('c2_*', 5.5, 0.08); a.bump('c2_1', 6.1, 1.2); a.bump('c2_1', 6.6, 1.2); a.pop('b3', 7.4); a.pop('c3_*', 7.7, 0.08); a.fill('c3_3', 8.4, 'terra'); a.shake('c3_3', 8.4); a.fin('e', 9.4); }
    },
    {
      name: "Garbage collector", h2: "Garbage collection: who cleans up?",
      simple: "A cleaner walks through the hotel. He follows the corridors from the main door and marks each room that can be reached. Rooms with no way in are empty, so he clears them.",
      tech: "**Reference counting** keeps a number on each object. At zero it is freed at once. It fails when two objects point at each other: a **cycle**. **Mark and sweep** starts from the **roots** (stack, globals), marks everything it can reach, and frees the rest, so cycles are no problem. Most objects die young, so **generational** collectors clean the young area often and the old area rarely. The price is a **pause**, and modern collectors do much of the work at the same time as the program. You can still leak: a list that keeps growing is reachable.",
      say: "Mark and sweep frees everything not reachable from the roots, so cycles are fine. Generational GC cleans young objects often. You still leak if you keep references you do not need.",
      draw: k => {
        const P = { a: [-190, -190], b: [-20, -250], c: [-20, -110], d: [160, -110], x: [230, -270], y: [390, -270] };
        return k.pill('r', -370, -190, 'roots', k.C.focus, 34) + k.arrow('r0', -305, -190, -240, -190) + k.arrow('ab', -150, -208, -64, -238) + k.arrow('ac', -152, -170, -62, -126) + k.arrow('cd', 25, -110, 114, -110) + k.arrow('xy', 272, -282, 348, -282, k.C.ink, 5, 16) + k.arrow('yx', 348, -256, 272, -256, k.C.ink, 5, 16) + Object.keys(P).map(n => k.node('n' + n, P[n][0], P[n][1], n.toUpperCase(), 42, k.C.card, 34)).join('') +
          k.t('cy', 310, -190, 'nobody can reach them', 's28 ct') + k.t('m1', 0, -20, '1. mark what you can reach', 's34 cg') + k.t('m2', 0, 30, '2. sweep the rest', 's34 ct') +
          k.box('yg', -430, 80, 400, 130, k.in(-230, 130, 'young objects', 's34') + k.in(-230, 178, 'cleaned often, very quick', 's27 cd'), k.C.lgreen) + k.box('og', 30, 80, 400, 130, k.in(230, 130, 'old objects', 's34') + k.in(230, 178, 'cleaned rarely', 's27 cd'), k.C.lblue) + k.arrow('mv', -24, 145, 24, 145, k.C.ink, 6, 18) + k.t('e', 0, 290, 'counting alone fails here: X and Y keep each other alive', 's30');
      },
      anim: a => { a.pop('r', 0.4); a.arr('r0', 0.8, 0.3); a.pop('na nb nc nd', 1, 0.12); a.arr('ab ac cd', 1.6, 0.3); a.pop('nx ny', 2.6, 0.1); a.arr('xy yx', 3, 0.3); a.fin('m1', 3.9); a.fill('na', 4.1, 'lgreen'); a.fill('nb nc', 4.6, 'lgreen'); a.fill('nd', 5.1, 'lgreen'); a.fin('cy', 5.6); a.fin('m2', 6.2); a.dim('nx ny xy yx', 6.6, 0.25); a.fin('e', 7.4); a.pop('yg', 8.4); a.arr('mv', 9, 0.3); a.pop('og', 9.2); }
    }
  ],
  qa: [
    ["\"Undefined reference\": which tool says this?", "The linker. The code compiled, but the function was not found in any object file or library."],
    ["Is Java compiled or interpreted?", "Both. javac makes bytecode, and the JVM interprets it and compiles hot code with a JIT."],
    ["Stack or heap for a local number?", "The stack. It is cleaned when the function returns."],
    ["Can a program with garbage collection leak memory?", "Yes. If something still points at an object, for example a cache that only grows, it is never freed."],
    ["Why does reference counting need help?", "Two objects that point at each other never reach zero, so a cycle is never freed."]
  ]
});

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

BE.chapter({
  n: 8, title: "Virtual machines and containers", lines: ["VMs and", "containers"],
  topics: [["virtual machine", "hypervisor", "container"], ["namespaces", "cgroups", "image layers"]],
  example: "Running example: houses, and flats in one building",
  blurb: "Virtual machine against container, hypervisors, namespaces, cgroups, image layers and when to use which.",
  covers: "virtual machines, type 1 and type 2 hypervisors, containers, Linux namespaces, cgroups, copy-on-write image layers, process 1 and signals in a container, isolation and security, choosing between VM, container and serverless",
  intro: "\"It works on my machine.\" Virtual machines and containers are two answers to this problem. A container is not a small computer. It is a normal process with walls around it.",
  points: ["What a virtual machine really copies", "What a container really is", "Namespaces: what you can see", "Cgroups: how much you can use", "Why the second image downloads so fast"],
  scenes: [
    {
      name: "VM", h2: "A virtual machine: a computer inside a computer",
      simple: "You buy land and build separate houses. Each house has its own water, its own power and its own door. It is safe and private, but building a house takes time and money.",
      tech: "A **hypervisor** gives each **virtual machine** its own virtual CPU, memory, disk and network card. Inside runs a complete **guest OS** with its own kernel. **Type 1** runs directly on the hardware: VMware ESXi, Hyper-V, KVM. **Type 2** is an app on your normal system: VirtualBox. Modern CPUs help with special instructions, so the speed loss is small. The cost is size and time: gigabytes of disk, and it must **boot** an operating system. **EC2** servers are virtual machines.",
      say: "A VM has virtual hardware and its own kernel, managed by a hypervisor. Isolation is strong, but it is heavier and takes longer to start.",
      draw: k => `
        ${k.box('h', -430, 150, 860, 70, k.in(0, 197, 'server hardware', 's32'), k.C.lgreen)}${k.box('y', -430, 65, 860, 70, k.in(0, 112, 'hypervisor', 's32'), k.C.focus)}
        ${[0, 1, 2].map(i => { const x = -430 + i * 295; return k.box('v' + i, x, -300, 270, 350, '', k.C.card) + k.box('o' + i, x + 20, -80, 230, 110, k.in(x + 135, -35, 'guest OS', 's32') + k.in(x + 135, 6, 'own kernel', 's26 cd'), k.C.lblue) + k.pill('l' + i, x + 135, -130, 'libraries', k.C.lpurple, 26) + k.pill('a' + i, x + 135, -215, 'app ' + 'ABC'[i], k.C.lamber, 34); }).join('')}
        ${k.t('t', 0, 290, 'strong walls, but gigabytes and a full boot', 's34')}`,
      anim: a => { a.pop('h', 0.4); a.pop('y', 1.3); a.pop('v0 v1 v2', 2.4, 0.15); a.pop('o0 o1 o2', 3.6, 0.2); a.pop('l0 l1 l2', 4.8, 0.15); a.pop('a0 a1 a2', 5.8, 0.15); a.flash('o0 o1 o2', 7, 'terra', 3); a.fin('t', 7.6); }
    },
    {
      name: "Container", h2: "A container: a process with walls",
      simple: "Now build one house with many flats. All flats share the same water and power, but each has its own door and its own kitchen. A new flat is ready in a moment.",
      tech: "A **container** is a normal **process** on the host. It shares the **host kernel** and brings only its own files and libraries. So it starts in well under a second and is often only megabytes big. You can run many more of them on one server. Because the kernel is shared, a Linux container needs a **Linux kernel**. On Windows or a Mac, Docker quietly runs a small Linux **VM**. The walls are thinner than in a VM: a bug in the kernel concerns everybody.",
      say: "A container is an isolated process that shares the host kernel. It starts fast and is small, but isolation is weaker than a VM because the kernel is shared.",
      draw: k => `
        ${k.box('h', -430, 150, 860, 70, k.in(0, 197, 'server hardware', 's32'), k.C.lgreen)}${k.box('o', -430, 65, 860, 70, k.in(0, 112, 'one host OS, one kernel', 's32'), k.C.lblue)}${k.box('d', -430, -10, 860, 60, k.in(0, 32, 'container engine: Docker, containerd', 's28'), k.C.focus)}
        ${[0, 1, 2, 3, 4].map(i => { const x = -430 + i * 175; return k.box('c' + i, x, -200, 160, 175, k.in(x + 80, -140, 'app ' + 'ABCDE'[i], 's32') + k.in(x + 80, -88, 'its own', 's24 cd') + k.in(x + 80, -56, 'libraries', 's24 cd'), k.C.lamber); }).join('')}
        ${k.pill('p1', -220, -275, 'start: under a second', k.C.lgreen, 30)}${k.pill('p2', 220, -275, 'size: megabytes', k.C.lgreen, 30)}
        ${k.t('t', 0, 290, 'no second kernel, so it is small and quick', 's36 cg')}`,
      anim: a => { a.pop('h', 0.4); a.pop('o', 1.2); a.pop('d', 2.2); a.pop('c0', 3.2); a.pop('c1', 3.6); a.pop('c2 c3 c4', 4, 0.12); a.pop('p1', 5.4); a.pop('p2', 6); a.flash('o', 7, 'terra', 3); a.fin('t', 7.5); }
    },
    {
      name: "Namespaces", h2: "Namespaces: what a process can see",
      simple: "In your flat you have a room number 1, a kitchen and a letter box. The neighbour also has a room number 1. Nobody sees the rooms of the others.",
      tech: "Linux **namespaces** give a process its own view. **PID**: inside, your app is process **1**, but on the host it is, for example, 4711. **Network**: its own IP address and ports, so two containers can both use port 3000 inside. **Mount**: its own file tree. **UTS**: its own host name. **IPC** and **user**: root inside can be a normal user outside. Because your app is process 1, it must handle the **SIGTERM** signal, or the container is killed hard after a short wait.",
      say: "Namespaces isolate what a process can see: PIDs, network, mounts, host name and users. The app is PID 1 inside, so it should handle SIGTERM for a clean stop.",
      draw: k => `
        ${k.box('h', -460, -310, 920, 460, k.in(-330, -268, 'host', 's32'), k.C.lblue)}
        ${[0, 1].map(i => { const x = -430 + i * 440; return k.box('c' + i, x, -245, 420, 250, k.in(x + 210, -205, 'container ' + 'AB'[i], 's32'), k.C.card) + ['PID 1', 'port 3000', 'IP 172.17.0.' + (i + 2), 'files: /'].map((s, j) => k.pill('p' + i + j, x + (j % 2 ? 300 : 110), -145 + (j >> 1) * 80, s, k.C.lamber, j === 2 ? 24 : 26)).join(''); }).join('')}
        ${[0, 1].map(i => k.pill('r' + i, -220 + i * 440, 85, 'on the host: PID ' + [4711, 4836][i], k.C.focus, 28)).join('')}${[0, 1].map(i => k.arrow('a' + i, -220 + i * 440, 12, -220 + i * 440, 55, k.C.ink, 5, 16)).join('')}
        ${k.t('t', 0, 215, 'both think they are alone', 's36 cg')}${k.t('e', 0, 290, 'process 1 must listen to the stop signal', 's32')}`,
      anim: a => { a.pop('h', 0.4); a.pop('c0', 1.2); a.pop('c1', 1.7); a.pop('p00 p10', 2.8); a.pop('p01 p11', 3.8); a.bump('p01 p11', 4.4, 1.15); a.pop('p02 p12', 5); a.pop('p03 p13', 5.8); a.arr('a0 a1', 6.8, 0.3); a.pop('r0 r1', 7.1); a.fin('t', 8); a.fin('e', 9); }
    },
    {
      name: "Cgroups", h2: "Cgroups: how much a process can use",
      simple: "One flat opens all taps, and nobody else has water. So each flat gets a limit. If you want more water than your limit, the tap simply does not give more.",
      tech: "**Control groups** limit and measure resources. **CPU** limit: the process is **throttled**, so it becomes slow but goes on. **Memory** limit: there is no \"slower\" for memory. If the app goes over it, the kernel **kills** it. This is the famous **OOMKilled**, exit code **137**. Kubernetes uses this for **requests** (what a pod is promised) and **limits** (the maximum). Without limits one container can take the whole machine: the **noisy neighbour** problem.",
      say: "Cgroups limit resources. Over the CPU limit a container is throttled, over the memory limit it is OOM killed with exit code 137. Kubernetes requests and limits build on this.",
      draw: k => `
        ${k.t('h1', -230, -290, 'CPU limit', 's36')}${k.t('h2', 230, -290, 'memory limit', 's36')}
        ${[0, 1].map(i => `<g id="s${k.i}_b${i}" class="pp" opacity="0"><rect x="${-330 + i * 460}" y="-250" width="200" height="300" rx="16" fill="${k.C.card}" stroke="${k.C.ink}" stroke-width="5"/></g><g id="s${k.i}_f${i}" opacity="0"><rect class="bx" x="${-326 + i * 460}" y="44" width="192" height="2" rx="8" fill="${i ? k.C.focus : k.C.blue}"/></g>` + k.line('m' + i, -350 + i * 460, -150, -110 + i * 460, -150, k.C.terra, 6, true) + k.t('ml' + i, -95 + i * 460, -140, 'limit', 's28 st ct')).join('')}
        ${k.no('x', 230, -100, 44)}
        ${k.pill('p0', -230, 110, 'slower, but it lives', k.C.lgreen, 32)}${k.pill('p1', 230, 110, 'killed: exit code 137', k.C.lterra, 32)}
        ${k.t('t', 0, 205, 'there is no slow mode for memory', 's32')}${k.t('e', 0, 285, 'no limits? one app can eat the whole server', 's34 ct')}`,
      anim: a => { a.fin('h1 h2', 0.4); a.pop('b0 b1', 0.6, 0.1); a.show('m0 m1', 1.2); a.fin('ml0 ml1', 1.4); a.fin('f0', 1.9, 1); a.grow('f0', 2, { y: -148, height: 194 }, 1.4); a.shake('b0', 3.4); a.pop('p0', 3.8); a.fin('f1', 5, 1); a.grow('f1', 5.1, { y: -170, height: 216 }, 1.4); a.pop('x', 6.6); a.fill('f1', 6.7, 'terra'); a.pop('p1', 7); a.fin('t', 7.9); a.fin('e', 8.9); }
    },
    {
      name: "Layers", h2: "Image layers: share what is the same",
      simple: "Ten cakes with the same base need the base only once. You bake one base and put a different top on each. If only the top changes, you do not bake the base again.",
      tech: "An **image** is a stack of read-only **layers**, one for most steps of the Dockerfile. Layers are shared between images and **cached** in builds. When a container changes a file, the file is first copied into a thin **writable** layer: **copy on write**. That layer dies with the container, so data belongs in a **volume**. Order matters: copy `package.json` and install first, then copy your code. A code change then rebuilds only the last layer. **Multi-stage** builds leave the build tools out of the final image.",
      say: "Images are read-only layers with a writable layer on top, using copy on write. I put rarely changing steps first to use the cache, and a multi-stage build to keep the image small.",
      draw: k => `
        ${['base system', 'node', 'npm install', 'your code'].map((s, i) => k.box('l' + i, -440, 90 - i * 88, 400, 76, k.in(-240, 139 - i * 88, s, 's32'), [k.C.lgreen, k.C.lblue, k.C.lpurple, k.C.lamber][i])).join('')}
        ${k.box('w', -440, -262, 400, 76, k.in(-240, -213, 'writable, for one container', 's28'), k.C.card)}
        ${k.t('ro', 0, 30, 'read only, shared', 's28 st cd')}${k.t('wo', 0, -215, 'gone with the container', 's28 st ct')}
        ${k.pill('c', 230, -120, 'you change one line of code', k.C.focus, 28)}${k.t('c1', 230, -50, 'only this layer is built again', 's28 cg')}
        ${k.pill('v', 230, 100, 'data? use a volume', k.C.lgreen, 30)}
        ${k.t('e', 0, 270, 'steps that rarely change go first', 's38 cg')}`,
      anim: a => { for (let i = 0; i < 4; i++) a.pop('l' + i, 0.5 + i * 0.8); a.fin('ro', 3.8); a.pop('w', 4.6); a.fin('wo', 5); a.pop('c', 6); a.flash('l3', 6.4, 'terra', 3); a.fin('c1', 6.9); a.pop('v', 7.9); a.fin('e', 8.8); }
    },
    {
      name: "Which one", h2: "VM, container or serverless?",
      simple: "A house for you alone, a flat in a big building, or a hotel room for one night. The more others do for you, the less you control, and the less you worry.",
      tech: "Use a **VM** when you need another operating system, your own kernel, or strong separation between customers. Use **containers** for services that you ship often and scale: the same image runs on your laptop, in the test system and in production. Use **serverless** functions for short, uneven work, where you do not want to run anything. They are often mixed: in the cloud, containers run **inside** VMs. AWS **Lambda** and **Fargate** use tiny VMs called **Firecracker**, which start in a fraction of a second.",
      say: "VMs for strong isolation or a different OS, containers for portable services that scale, and serverless for short, uneven work. In the cloud containers usually run inside VMs.",
      draw: k => [['VM', 'own kernel', 'other OS, strict walls', 'lblue'], ['container', 'shared kernel', 'services you ship often', 'lamber'], ['serverless', 'no server for you', 'short, uneven work', 'lgreen']].map(([n, d, u, c], i) => k.box('b' + i, -450 + i * 305, -270, 285, 250, k.in(-307 + i * 305, -205, n, 's40') + k.in(-307 + i * 305, -145, d, 's28 cd') + k.in(-307 + i * 305, -70, u, 's26'), k.C[c])).join('') +
        k.arrow('a', -420, 60, 420, 60, k.C.ink, 7) + k.t('l', -330, 115, 'more control', 's30') + k.t('r', 330, 115, 'less work for you', 's30') + k.pill('p', 0, 185, 'in the cloud: containers inside VMs', k.C.focus, 32) + k.t('e', 0, 290, 'need another kernel? then it must be a VM', 's34 cg'),
      anim: a => { a.pop('b0', 0.4); a.pop('b1', 1.9); a.pop('b2', 3.4); a.arr('a', 4.9, 0.8); a.fin('l', 5); a.fin('r', 5.6); a.pop('p', 6.8); a.fin('e', 8); }
    }
  ],
  qa: [
    ["What is the main difference between a VM and a container?", "A VM has its own kernel. A container is a process that shares the kernel of the host."],
    ["Which two Linux features make a container?", "Namespaces limit what it can see, and cgroups limit how much it can use."],
    ["What does exit code 137 mean?", "The process was killed, most often because it used more memory than its limit (OOMKilled)."],
    ["Why copy package.json before the code in a Dockerfile?", "So the install layer stays in the cache when only the code changes."],
    ["Can a Linux container run directly on Windows?", "No. It needs a Linux kernel, so Docker Desktop runs a small Linux VM."]
  ]
});
