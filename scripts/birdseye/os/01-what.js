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
