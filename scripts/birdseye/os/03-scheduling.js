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
