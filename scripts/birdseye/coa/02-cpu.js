BE.chapter({
  n: 2, title: "How a CPU runs your code", lines: ["How a CPU", "runs your code"],
  topics: [["fetch, decode, run", "registers", "machine code"], ["pipeline", "branch prediction", "cores, GPU"]],
  example: "Running example: total = price + tax, one billion times",
  blurb: "Fetch, decode and execute, registers and machine code, the pipeline, branch prediction, cores and Amdahl's law, and CPU against GPU.",
  covers: "fetch decode execute cycle, program counter, registers, ALU, machine code and assembly, RISC and CISC, clock speed, pipelining, data and control hazards, branch prediction, multicore, simultaneous multithreading, Amdahl's law, SIMD and GPU",
  intro: "Your laptop does a few billion small steps per second. Each step is so simple that you could do it on paper. The speed comes from clever tricks. Here are the ones that are asked.",
  points: ["The three steps that never stop", "What total = price + tax becomes", "Why washing clothes explains the pipeline", "Why a sorted list can be faster to read", "Why 16 cores are not 16 times faster"],
  scenes: [
    {
      name: "The cycle", h2: "Fetch, decode, execute",
      simple: "A cook with a very long recipe: read line 1, understand it, do it. Read line 2, understand it, do it. His finger always points to the next line.",
      tech: "The **program counter** (PC) holds the address of the next instruction. **Fetch**: read it from memory. **Decode**: which operation, which registers? **Execute**: the **ALU** calculates, or data is loaded, stored, or the PC jumps. Then the result is written back. **Registers** are the few places inside the CPU, 16 or 32 general ones with 64 bits each. The CPU can only calculate with values in registers, so data must come from memory first. A **clock** at 4 GHz ticks four billion times per second.",
      say: "The CPU repeats fetch, decode, execute. The program counter points to the next instruction, the ALU works on registers, and loads and stores move data between memory and registers.",
      draw: k => `
        ${k.box('m', -460, -315, 340, 400, k.in(-290, -270, 'memory', 's32'), k.C.card)}${['LOAD  r1, price', 'LOAD  r2, tax', 'ADD   r3, r1, r2', 'STORE total, r3'].map((s, i) => k.box('i' + i, -440, -245 + i * 78, 300, 62, k.in(-290, -204 + i * 78, s, 's27 m'), k.C.lblue, 8)).join('')}
        ${['fetch', 'decode', 'execute'].map((s, i) => k.node('s' + i, [40, 250, 145][i], [-250, -250, -90][i], s, 58, [k.C.lblue, k.C.lamber, k.C.lgreen][i], 26)).join('')}${k.arrow('a0', 100, -250, 186, -250)}${k.arrow('a1', 228, -194, 180, -140)}${k.arrow('a2', 112, -140, 62, -194)}
        ${[['r1', '100'], ['r2', '18'], ['r3', '118']].map(([r, v], i) => k.box('r' + i, 340, -310 + i * 105, 120, 90, k.in(400, -278 + i * 105, r, 's24 cd m') + k.in(400, -238 + i * 105, v, 's36 m'), k.C.focus, 10)).join('')}
        ${k.t('pt', -290, 140, 'program counter: the next line', 's28 ct')}${k.t('t', 180, 60, 'registers: 16 or 32 small places', 's28 cd')}
        ${k.t('e', 0, 240, '4 GHz: four billion ticks per second', 's38 cg')}`,
      anim: a => { a.pop('m', 0.4); a.pop('i0 i1 i2 i3', 0.8, 0.1); a.pop('s0', 1.7); a.arr('a0', 2, 0.2); a.pop('s1', 2.2); a.arr('a1', 2.5, 0.2); a.pop('s2', 2.7); a.arr('a2', 3, 0.2); a.fin('pt', 3.4); [0, 1, 2, 3].forEach(i => { const t = 3.9 + i * 1.2; a.flash('i' + i, t, 'terra', 1); a.bump('s0', t, 1.1); a.bump('s1', t + 0.3, 1.1); a.bump('s2', t + 0.6, 1.1); if (i < 3) a.pop('r' + i, t + 0.7); }); a.fin('t', 8.6); a.fin('e', 9.5); }
    },
    {
      name: "Machine code", h2: "Your line becomes four small ones",
      simple: "You say \"make tea\". The kitchen robot needs: take the pot, add water, heat it, pour it. One line for you, four orders for the robot.",
      tech: "The compiler turns `total = price + tax` into **machine code**: numbers that the CPU understands. **Assembly** is the readable form. Each family has its own set, the **ISA**: **x86-64** (Intel, AMD) and **ARM64** (phones, Apple, AWS Graviton). That is why a program or Docker image for one does not run on the other. **CISC** (x86): many complex instructions of different length. **RISC** (ARM, RISC-V): few simple ones, all the same length, and only load and store touch memory. Inside, modern x86 chips also split instructions into small steps.",
      say: "Source code compiles to instructions of one ISA, such as x86-64 or ARM64, so binaries are not portable between them. RISC has simple fixed-length instructions and load-store access, CISC has richer variable-length ones.",
      draw: k => `
        ${k.box('s', -460, -290, 350, 90, k.in(-285, -235, 'total = price + tax', 's28 m'), k.C.lgreen, 12)}${k.arrow('a', -102, -245, -48, -245, k.C.ink, 6)}
        ${k.code('c', -40, -310, ['ldr  w1, [price]', 'ldr  w2, [tax]', 'add  w3, w1, w2', 'str  w3, [total]'], 500, 30)}
        ${k.t('n', -290, -140, 'assembly: readable', 's28 cd')}
        ${[['x86-64', 'Intel, AMD', 'CISC: many, complex', 'lblue'], ['ARM64', 'phones, Mac, Graviton', 'RISC: few, simple', 'lamber']].map(([n, w, d, c], i) => k.box('i' + i, -460 + i * 470, -60, 450, 170, k.in(-235 + i * 470, -5, n, 's42 m') + k.in(-235 + i * 470, 42, w, 's28 cd') + k.in(-235 + i * 470, 86, d, 's30'), k.C[c])).join('')}
        ${k.box('d', -330, 145, 660, 74, k.in(0, 195, 'exec format error', 's36 m ct'), k.C.lterra, 14)}
        ${k.t('e', 0, 280, 'an image built on a Mac may not start on an x86 server', 's32')}`,
      anim: a => { a.pop('s', 0.4); a.arr('a', 1.2, 0.3); a.pop('c', 1.6); a.hl('c', 0, 2.4, 30); a.hl('c', 1, 3, 30); a.hl('c', 2, 3.6, 30); a.hl('c', 3, 4.2, 30); a.fin('n', 4.6); a.pop('i0', 5.6); a.pop('i1', 6.4); a.pop('d', 7.8); a.fin('e', 8.6); }
    },
    {
      name: "Pipeline", h2: "The pipeline: like washing clothes",
      simple: "Wash, dry, fold. You do not wait until the first load is folded. While it dries, the second one is already in the washing machine.",
      tech: "Each instruction passes stages, for example fetch, decode, execute, memory, write back. In a **pipeline** a new one starts in **every** tick. One instruction is not faster, but **more finish per second** (throughput). Problems are called **hazards**. **Data**: the next one needs a result that is not ready. Fix: **forwarding**, or wait one tick (a **stall**). **Control**: after an `if`, which line is next? **Structural**: two need the same part. Modern CPUs also start **several** at once (**superscalar**) and change the order when it is safe (**out of order**).",
      say: "Pipelining improves throughput, not the latency of one instruction. Data hazards are handled with forwarding or stalls, control hazards with branch prediction.",
      draw: k => {
        const S = [['F', 'lblue'], ['D', 'lamber'], ['E', 'lgreen'], ['W', 'lpurple']];
        return [0, 1, 2, 3].map(r => k.t('n' + r, -430, -262 + r * 78, 'i' + (r + 1), 's30 m') + S.map(([s, c], i) => k.box('c' + r + i, -370 + (r + i) * 90, -300 + r * 78, 82, 64, k.in(-329 + (r + i) * 90, -256 + r * 78, s, 's32 m'), k.C[c], 8)).join('')).join('') +
          Array.from({ length: 7 }, (_, i) => k.t('t' + i, -329 + i * 90, 40, i + 1, 's26 cd m')).join('') + k.t('tk', 370, 40, 'ticks', 's28 cd') +
          k.box('w', 310, -310, 150, 130, k.in(385, -262, '16', 's44 m') + k.in(385, -214, 'one by one', 's25 cd'), k.C.lterra) + k.box('p', 310, -165, 150, 130, k.in(385, -117, '7', 's44 m') + k.in(385, -69, 'pipeline', 's25 cd'), k.C.lgreen) +
          k.code('q', -460, 85, ['add r3, r1, r2', 'sub r5, r3, r4   // needs r3 right now'], 700, 28) + k.t('h', 355, 145, 'data hazard', 's32 ct') + k.t('e', 0, 280, 'not faster for one, but more finished per second', 's36 cg');
      },
      anim: a => { a.pop('w', 0.4); a.fin('n0 n1 n2 n3', 0.8); a.fin('t0 t1 t2 t3 t4 t5 t6 tk', 1); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) a.pop('c' + r + i, 1.4 + (r + i) * 0.6); a.pop('p', 5.6); a.pop('q', 6.8); a.hl('q', 1, 7.6, 28); a.fin('h', 7.9); a.fin('e', 9); }
    },
    {
      name: "Branch prediction", h2: "The CPU guesses your if",
      simple: "A waiter sees you every morning. Before you say a word, he already makes your tea. Most days he saves time. When you order coffee, he throws the tea away and starts again.",
      tech: "At an `if` the CPU does not wait. It **predicts** the way from the past and runs ahead (**speculative execution**). Right: no time lost. Wrong: the pipeline is emptied, about **10 to 20 ticks** lost. That is why a loop with `if (x > 128)` can run several times faster over a **sorted** array: false, false, ..., true, true is easy to guess, a random mix is not. Predictors are right in more than **95 %** of normal code. The security bug **Spectre** (2018) used exactly these guesses to read secrets from memory.",
      say: "The CPU predicts branches and executes speculatively. A misprediction flushes the pipeline, around 10 to 20 cycles. This is why predictable data, such as a sorted array, can run faster.",
      draw: k => `
        ${k.t('h', 0, -290, 'if (x > 128)', 's42 m')}
        ${k.t('a', -455, -205, 'random', 's30 st')}${k.cells('r', [200, 13, 40, 180, 250, 7, 140, 90], -300, -245, 78, { h: 66, fs: 28, gap: 8 })}${[1, 3, 5, 6, 7].map(i => k.no('x' + i, -261 + i * 86, -160, 16)).join('')}
        ${k.t('b', -455, -65, 'sorted', 's30 st')}${k.cells('s', [7, 13, 40, 90, 140, 180, 200, 250], -300, -105, 78, { h: 66, fs: 28, gap: 8 })}${k.no('y', -261 + 4 * 86, -20, 16)}
        ${k.t('g0', 425, -205, 'slow', 's32 ct')}${k.t('g1', 425, -65, 'fast', 's32 cg')}
        ${k.box('o', -460, 45, 450, 110, k.in(-235, 92, 'guess is right', 's32') + k.in(-235, 134, 'no time lost', 's28 cg'), k.C.lgreen)}${k.box('p', 10, 45, 450, 110, k.in(235, 92, 'guess is wrong', 's32') + k.in(235, 134, 'throw away 10 to 20 ticks', 's28 ct'), k.C.lterra)}
        ${k.t('t', 0, 215, 'the same numbers, the same work, only the order is different', 's30')}${k.t('e', 0, 285, 'regular data is easy to guess', 's38 cg')}`,
      anim: a => { a.fin('h', 0.4); a.fin('a', 1); a.pop('r_0 r_1 r_2 r_3 r_4 r_5 r_6 r_7', 1.1, 0.06); [1, 3, 5, 6, 7].forEach((i, n) => a.pop('x' + i, 2.2 + n * 0.25)); a.fin('g0', 3.8); a.fin('b', 4.6); a.pop('s_0 s_1 s_2 s_3 s_4 s_5 s_6 s_7', 4.7, 0.06); a.pop('y', 5.8); a.fin('g1', 6.3); a.pop('o', 7); a.pop('p', 7.6); a.fin('t', 8.4); a.fin('e', 9.2); }
    },
    {
      name: "Cores", h2: "More cores, and Amdahl's law",
      simple: "Eight cooks can cut vegetables at the same time. But if only one of them may stir the pot, the pot decides when the food is ready.",
      tech: "Since about **2005** the clock hardly gets faster, because the chip gets too **hot**. So we get more **cores**. Two threads on one core (**SMT**, Hyper-Threading) use idle parts of it and give roughly 20 to 30 % more, not double. **Amdahl's law**: speedup = `1 / ((1 - p) + p / n)`, where `p` is the part that can run in parallel. If 10 % must run alone, even endless cores give at most **10 times**. So reduce the shared part: fewer locks, less waiting, work in independent pieces.",
      say: "Clock speed stopped growing because of heat, so we scale with cores. Amdahl's law says the serial part limits the speedup: with ten percent serial work the maximum is ten times.",
      draw: k => {
        const N = [1, 2, 4, 8, 16, 32], V = N.map(n => 1 / (0.1 + 0.9 / n));
        return N.map((n, i) => { const x = -430 + i * 105, h = V[i] * 30; return k.box('b' + i, x, 60 - h, 80, h, '', k.C.lblue, 6) + k.t('v' + i, x + 40, 46 - h, V[i].toFixed(1).replace('.0', '') + 'x', 's28') + k.t('n' + i, x + 40, 96, n, 's28 cd m'); }).join('') + k.t('nn', -175, 135, 'cores', 's28 cd') + k.line('m', -450, -240, 220, -240, k.C.terra, 5, true) + k.t('mt', -330, -255, 'never above 10x', 's28 ct') +
          k.box('p', 240, -310, 220, 200, k.in(350, -262, '90 %', 's36') + k.in(350, -224, 'in parallel', 's27 cd') + k.in(350, -170, '10 %', 's36 ct') + k.in(350, -132, 'alone', 's27 cd'), k.C.card) + k.box('q', 240, -90, 220, 150, k.in(350, -42, '2 threads', 's30') + k.in(350, -4, 'on one core', 's27 cd') + k.in(350, 40, '+20 to 30 %', 's28 cg'), k.C.lamber) +
          k.t('f', 0, 205, '1 / ((1 - p) + p / n)', 's40 m') + k.t('e', 0, 285, 'the part that runs alone decides', 's38 cg');
      },
      anim: a => { a.pop('p', 0.4); for (let i = 0; i < 6; i++) { a.pop('b' + i, 1.4 + i * 0.6); a.fin('v' + i + ' n' + i, 1.6 + i * 0.6); } a.fin('nn', 2); a.show('m', 5.4); a.fin('mt', 5.6); a.fin('f', 6.6); a.pop('q', 7.6); a.fin('e', 8.8); }
    },
    {
      name: "CPU or GPU", h2: "CPU or GPU?",
      simple: "A CPU is one very clever professor. A GPU is a hall with thousands of school children. For one hard riddle ask the professor. For a million small sums ask the hall.",
      tech: "A **CPU** has a few strong cores with big caches, good for code with many different steps and `if`s. A **GPU** has **thousands** of small units that do the **same** operation on different data. That fits images, and it fits **matrix multiplication**, which is most of what AI models do. In between is **SIMD**: one CPU instruction works on 4, 8 or 16 numbers at once (AVX, NEON). The bottleneck is often **memory bandwidth**, not the maths. And data must first travel to the GPU, so small jobs are faster on the CPU.",
      say: "CPUs optimise latency for branching code, GPUs optimise throughput for the same operation on lots of data. Neural networks are mostly matrix multiplications, so they fit GPUs, often limited by memory bandwidth.",
      draw: k => `
        ${k.box('c', -460, -310, 450, 280, '', k.C.lblue)}${k.t('ct', -235, -265, 'CPU', 's38 ns')}${[0, 1, 2, 3].map(i => k.box('p' + i, -420 + (i % 2) * 195, -235 + ((i / 2) | 0) * 95, 180, 82, k.in(-330 + (i % 2) * 195, -184 + ((i / 2) | 0) * 95, 'core', 's30'), k.C.focus, 10)).join('')}
        ${k.box('g', 10, -310, 450, 280, '', k.C.lgreen)}${k.t('gt', 235, -265, 'GPU', 's38 ns')}${Array.from({ length: 60 }, (_, i) => k.dot('d' + i, 52 + (i % 12) * 33.5, -222 + ((i / 12) | 0) * 38, k.C.green, 12)).join('')}
        ${k.t('c1', -235, 20, 'different steps, many ifs', 's30')}${k.t('g1', 235, 20, 'the same step, much data', 's30')}
        ${k.box('s', -460, 60, 920, 110, k.in(-385, 126, 'SIMD', 's36') + [1, 2, 3, 4].map((v, i) => k.in(-270 + i * 55, 128, v, 's34 m')).join('') + k.in(60, 126, 'x 2 in one step =', 's28 cd') + [2, 4, 6, 8].map((v, i) => k.in(220 + i * 60, 128, v, 's34 m cg')).join(''), k.C.lamber)}
        ${k.t('t', 0, 230, 'AI is mostly: multiply two big tables', 's34')}${k.t('e', 0, 300, 'the way to the GPU also takes time: small jobs stay on the CPU', 's30 ca')}`,
      anim: a => { a.pop('c', 0.4); a.fin('ct', 0.6); a.pop('p0 p1 p2 p3', 0.9, 0.1); a.fin('c1', 1.8); a.pop('g', 2.8); a.fin('gt', 3); a.pop(Array.from({ length: 60 }, (_, i) => 'd' + i).join(' '), 3.2, 0.02); a.fin('g1', 5); a.pop('s', 6.2); a.fin('t', 7.8); a.fin('e', 9); }
    }
  ],
  qa: [
    ["What does the program counter hold?", "The address of the next instruction."],
    ["Does a pipeline make one instruction faster?", "No. More instructions finish per second, that is throughput."],
    ["What happens after a wrong branch prediction?", "The pipeline is emptied and about 10 to 20 cycles are lost."],
    ["10 % of the work must run alone. What is the best speedup?", "At most 10 times, even with endless cores (Amdahl's law)."],
    ["Why do AI models run on GPUs?", "They are mostly matrix multiplications: the same operation on a lot of data."]
  ]
});
