BE.chapter({
  n: 1, title: "Bits, bytes and numbers", lines: ["Bits, bytes", "and numbers"],
  topics: [["binary", "hex", "negative numbers"], ["0.1 + 0.2", "logic gates", "text as bytes"]],
  example: "Running example: the number 13 and the price 0.30",
  blurb: "Binary and hex, two's complement and overflow, why 0.1 + 0.2 is not 0.3, logic gates that add, and how text becomes bytes.",
  covers: "binary and hexadecimal, bits and bytes, unsigned and signed integers, two's complement, overflow, IEEE 754 floating point, rounding errors and money, logic gates, half adder and full adder, ASCII, Unicode and UTF-8, endianness",
  intro: "A computer knows only two things: there is voltage, or there is none. From this it builds numbers, prices, letters and films. Here is how.",
  points: ["Read any binary number in five seconds", "Why -1 is all ones", "Why 0.1 + 0.2 gives 0.30000000000000004", "How four gates can add two bits", "Why one emoji can be four bytes"],
  scenes: [
    {
      name: "Binary", h2: "Counting with two fingers",
      simple: "Think of light bulbs in a row. Each bulb has a value: 8, 4, 2, 1. Add the values of the bulbs that are on. Bulbs 8, 4 and 1 are on: that is 13.",
      tech: "Each place is a power of two: 1, 2, 4, 8, 16 and so on. `1101` is 8 + 4 + 1 = **13**. Eight **bits** are one **byte**: 256 different values, 0 to 255. With `n` bits you can count 2ⁿ values. **Hexadecimal** is a short way to write it: four bits are one hex digit, so `1111 1111` is `FF`. You see it in colours (`#FF8800`), addresses and hashes. Good to remember: 2¹⁰ is about a **thousand**, 2²⁰ a **million**, 2³⁰ a **billion**, 2³² about **4.3 billion**.",
      say: "Every bit is a power of two, and one hex digit stands for four bits. With n bits I can represent two to the n values, so 32 bits give about 4.3 billion.",
      draw: k => `
        ${[8, 4, 2, 1].map((v, i) => k.node('b' + i, -285 + i * 190, -210, [1, 1, 0, 1][i], 66, k.C.card, 64) + k.t('v' + i, -285 + i * 190, -110, v, 's36 cd m')).join('')}
        ${k.t('s', 0, -40, '8 + 4 + 1 = 13', 's48 cg m')}
        ${k.box('h', -460, 15, 450, 120, k.in(-235, 65, '1111 1111', 's42 m') + k.in(-235, 112, 'one byte: 0 to 255', 's28 cd'), k.C.lblue)}${k.box('x', 10, 15, 450, 120, k.in(235, 65, 'FF', 's44 m') + k.in(235, 112, 'the same in hex', 's28 cd'), k.C.lgreen)}
        ${[['2^10', 'thousand'], ['2^20', 'million'], ['2^30', 'billion']].map(([a, b], i) => k.box('p' + i, -460 + i * 310, 165, 296, 80, k.in(-392 + i * 310, 217, a, 's34 m') + k.in(-265 + i * 310, 216, b, 's30'), k.C.lamber, 12)).join('')}
        ${k.t('e', 0, 305, 'these three help you in every estimation', 's32 cg')}`,
      anim: a => { a.pop('b0 b1 b2 b3', 0.4, 0.12); a.fin('v0 v1 v2 v3', 1.2); a.fill('b0', 2, 'focus'); a.fill('b1', 2.4, 'focus'); a.fill('b3', 2.8, 'focus'); a.fin('s', 3.4); a.pop('h', 4.6); a.pop('x', 5.4); a.pop('p0', 6.6); a.pop('p1', 7.1); a.pop('p2', 7.6); a.fin('e', 8.8); }
    },
    {
      name: "Negative numbers", h2: "Two's complement and overflow",
      simple: "A car counter with three digits shows 000. Drive one kilometre back: it shows 999. So 999 can stand for minus one. The computer does exactly this, with bits.",
      tech: "In **two's complement** the first bit has a **negative** value. With 8 bits: -128, 64, 32 ... 1. So `1111 1111` is -1, and the range is **-128 to 127**. To change the sign: flip all bits, add 1. The nice part: the same adder works for plus and minus. If the result is too big, it wraps around: **overflow**. 127 + 1 becomes -128. A 32-bit `int` ends at **2,147,483,647**. Famous interview detail: `(low + high) / 2` can overflow in Java, so write `low + (high - low) / 2`.",
      say: "In two's complement the top bit has a negative weight, so negation is flip and add one. 32-bit integers overflow above about 2.1 billion, which is why binary search uses low plus half the difference.",
      draw: k => `
        ${[-128, 64, 32, 16, 8, 4, 2, 1].map((v, i) => k.box('c' + i, -452 + i * 114, -300, 104, 84, k.in(-400 + i * 114, -245, '1', 's44 m'), i ? k.C.card : k.C.lterra, 10) + k.t('v' + i, -400 + i * 114, -180, v, i ? 's28 cd m' : 's28 ct m')).join('')}
        ${k.t('s', 0, -110, '-128 + 127 = -1', 's44 m cg')}
        ${[['0000 1101', '13'], ['1111 0010', 'flip'], ['1111 0011', 'add 1: -13']].map(([b, d], i) => k.box('f' + i, -460 + i * 310, -70, 296, 115, k.in(-312 + i * 310, -20, b, 's34 m') + k.in(-312 + i * 310, 28, d, 's30'), [k.C.lblue, k.C.lamber, k.C.lgreen][i]) + (i ? k.arrow('g' + i, -172 + (i - 1) * 310, -90, -148 + (i - 1) * 310, -90, k.C.ink, 4) : '')).join('')}
        ${k.box('o', -460, 80, 450, 100, k.in(-235, 142, '127 + 1 = -128', 's38 m'), k.C.lterra)}${k.box('o2', 10, 80, 450, 100, k.in(235, 142, '2,147,483,647 + 1', 's34 m'), k.C.lterra)}
        ${k.t('t', 0, 230, 'overflow: the counter starts again at the other end', 's30 ct')}${k.t('e', 0, 300, 'mid = low + (high - low) / 2', 's38 m cg')}`,
      anim: a => { a.pop('c0 c1 c2 c3 c4 c5 c6 c7', 0.4, 0.07); a.fin('v0 v1 v2 v3 v4 v5 v6 v7', 1.2); a.flash('c0', 1.8, 'terra', 3); a.fin('s', 2.6); a.pop('f0', 3.8); a.pop('f1', 4.5); a.pop('f2', 5.2); a.pop('o', 6.4); a.pop('o2', 7); a.fin('t', 7.6); a.fin('e', 8.8); }
    },
    {
      name: "0.1 + 0.2", h2: "Why 0.1 + 0.2 is not 0.3",
      simple: "Write one third as a decimal: 0.3333 and so on, it never ends. You must cut it somewhere. For the computer, one tenth is such a number.",
      tech: "**Floating point** (IEEE 754) stores a number like scientific notation: a **sign**, an **exponent** and a **fraction**. A `double` has 1 + 11 + 52 bits, which is about **15 to 17** decimal digits. In binary, 0.1 is endless, so it is rounded. Add two rounded numbers and you see the error: `0.30000000000000004`. So never compare with `==`: check `Math.abs(a - b) < 1e-9`. For **money** use integers in paise, or `DECIMAL` in the database. In JavaScript all normal numbers are doubles, so integers are exact only up to **2⁵³ - 1**.",
      say: "0.1 has no finite binary form, so it is rounded. I compare floats with a tolerance and store money as integer paise or DECIMAL. In JavaScript integers are safe up to two to the 53 minus one.",
      draw: k => `
        ${k.code('c', -460, -310, ['0.1 + 0.2 === 0.3    // false', '0.1 + 0.2            // 0.30000000000000004'], 920, 34)}
        ${k.t('t', 0, -130, '0.1 in binary: 0.0001100110011001100110011...', 's32 m')}${k.t('t2', 0, -85, 'it never ends, so it is cut', 's30 ct')}
        ${k.box('s', -460, -45, 90, 100, k.in(-415, 0, '1', 's34 m') + k.in(-415, 38, 'sign', 's25'), k.C.lterra, 10)}${k.box('x', -360, -45, 260, 100, k.in(-230, 0, '11 bits', 's34 m') + k.in(-230, 38, 'exponent', 's26'), k.C.lamber, 10)}${k.box('f', -90, -45, 550, 100, k.in(185, 0, '52 bits', 's34 m') + k.in(185, 38, 'fraction', 's26'), k.C.lblue, 10)}
        ${[['compare', 'abs(a - b) < 1e-9'], ['money', '3000 paise'], ['JS integers', 'exact to 2^53 - 1']].map(([a, b], i) => k.box('g' + i, -460 + i * 310, 90, 296, 115, k.in(-312 + i * 310, 138, a, 's30') + k.in(-312 + i * 310, 182, b, 's26 m cg'), k.C.lgreen)).join('')}
        ${k.t('e', 0, 280, 'not a bug in JavaScript: every language with floats does this', 's32')}`,
      anim: a => { a.pop('c', 0.4); a.hl('c', 0, 1, 34); a.hl('c', 1, 2, 34); a.fin('t', 3.2); a.fin('t2', 4); a.pop('s', 5); a.pop('x', 5.4); a.pop('f', 5.8); a.pop('g0', 7); a.pop('g1', 7.6); a.pop('g2', 8.2); a.fin('e', 9.4); }
    },
    {
      name: "Gates", h2: "From a switch to a calculator",
      simple: "AND: the lamp is on only if both switches are on. OR: one is enough. XOR: exactly one. With an XOR and an AND you can already add two bits.",
      tech: "A **transistor** is a tiny switch without moving parts. A few of them make a **gate**: AND, OR, NOT, XOR, NAND. A **half adder** adds two bits: the sum is `a XOR b`, the carry is `a AND b`. A **full adder** also takes the carry from the right. Connect 64 of them and you have a 64-bit adder, a part of the **ALU**. With **NAND** alone you can build every other gate. Modern chips have **tens of billions** of transistors. In code you use the same ideas: `x & 1` tests if a number is odd.",
      say: "A half adder is an XOR for the sum and an AND for the carry. Chained full adders make the ALU's adder. NAND is universal: all other gates can be built from it.",
      draw: k => `
        ${[['AND', '0 0 0 1', 'lblue'], ['OR', '0 1 1 1', 'lgreen'], ['XOR', '0 1 1 0', 'lamber'], ['NAND', '1 1 1 0', 'lpurple']].map(([n, o, c], i) => k.box('g' + i, -460 + i * 232, -300, 220, 120, k.in(-350 + i * 232, -250, n, 's38') + k.in(-350 + i * 232, -202, o, 's32 m'), k.C[c])).join('')}
        ${k.t('i', 0, -140, 'for the inputs 00, 01, 10, 11', 's28 cd')}
        ${k.pill('a', -400, -60, 'a = 1', k.C.focus, 34, true)}${k.pill('b', -400, 60, 'b = 1', k.C.focus, 34, true)}
        ${k.box('x', -150, -100, 200, 84, k.in(-50, -46, 'XOR', 's38'), k.C.lamber)}${k.box('n', -150, 20, 200, 84, k.in(-50, 74, 'AND', 's38'), k.C.lblue)}
        ${k.arrow('w0', -330, -60, -158, -66)}${k.arrow('w1', -330, 50, -158, -46)}${k.arrow('w2', -330, -48, -158, 50)}${k.arrow('w3', -330, 62, -158, 70)}
        ${k.arrow('y0', 58, -58, 170, -58)}${k.arrow('y1', 58, 62, 170, 62)}${k.pill('s', 270, -58, 'sum 0', k.C.lgreen, 36, true)}${k.pill('c', 275, 62, 'carry 1', k.C.lgreen, 36, true)}
        ${k.t('r', 0, 175, '1 + 1 = 10 (that is 2)', 's40 m cg')}${k.t('e', 0, 260, '64 of these in a row add two big numbers', 's34')}`,
      anim: a => { a.pop('g0 g1 g2 g3', 0.4, 0.2); a.fin('i', 1.4); a.pop('a b', 2.6, 0.1); a.pop('x', 3.2); a.pop('n', 3.5); a.arr('w0 w1', 4.1, 0.4); a.arr('y0', 4.9, 0.3); a.pop('s', 5.2); a.arr('w2 w3', 6, 0.4); a.arr('y1', 6.8, 0.3); a.pop('c', 7.1); a.fin('r', 8); a.fin('e', 9); }
    },
    {
      name: "Bit tricks", h2: "Bits as small switches",
      simple: "One row of eight light switches can hold eight yes-or-no answers. Read, write and execute on a file: three switches, one number.",
      tech: "`a & b` keeps bits that are on in both, `a | b` switches on, `a ^ b` toggles, `~a` flips all. **Shift**: `x << 1` is times 2, `x >> 1` is divided by 2. Useful: `x & 1` is odd or even, `x & (x - 1)` removes the lowest one, so `x & (x - 1) == 0` means **power of two**. A **bitmask** stores flags: Unix rights `rwx` are 4 + 2 + 1 = **7**, so `chmod 755`. Subnet masks work with AND too. In interviews: `a ^ a = 0`, so XOR over all numbers finds the one **without a pair**.",
      say: "I use AND to test bits, OR to set them and XOR to toggle. x AND x minus one clears the lowest set bit, and XOR over an array finds the single unpaired number.",
      draw: k => `
        ${k.cells('p', ['r', 'w', 'x', 'r', '-', 'x', 'r', '-', 'x'], -460, -300, 72, { fill: ['r', 'w', 'x', 'r', '-', 'x', 'r', '-', 'x'].map(v => v === '-' ? k.C.card : k.C.lgreen), fs: 36 })}
        ${[7, 5, 5].map((v, i) => k.t('n' + i, -352 + i * 216, -180, ['4+2+1 = 7', '4+0+1 = 5', '4+0+1 = 5'][i], 's30 m ca')).join('')}${k.t('ch', 330, -250, 'chmod 755', 's40 m')}
        ${[['x & 1', 'odd or even?'], ['x << 1', 'times 2'], ['x & (x - 1)', 'clears the lowest 1'], ['a ^ a', 'is 0']].map(([a, b], i) => k.box('t' + i, -460 + (i % 2) * 470, -130 + (i >> 1) * 105, 450, 90, k.in(-350 + (i % 2) * 470, -75 + (i >> 1) * 105, a, 's30 m') + k.in(-128 + (i % 2) * 470, -76 + (i >> 1) * 105, b, 's25 cd'), k.C.lblue, 12)).join('')}
        ${k.t('q', 0, 135, '4 ^ 7 ^ 4 ^ 9 ^ 7', 's44 m')}${k.t('q2', 0, 195, 'the pairs cancel out', 's30 cd')}${k.t('e', 0, 270, '= 9, the number without a pair', 's42 cg')}`,
      anim: a => { a.pop('p_0 p_1 p_2 p_3 p_4 p_5 p_6 p_7 p_8', 0.4, 0.06); a.fin('n0', 1.4); a.fin('n1', 1.8); a.fin('n2', 2.2); a.fin('ch', 2.8); a.pop('t0', 3.8); a.pop('t1', 4.4); a.pop('t2', 5); a.pop('t3', 5.6); a.fin('q', 6.8); a.fin('q2', 7.6); a.fin('e', 8.6); }
    },
    {
      name: "Text", h2: "How a letter becomes a number",
      simple: "Everybody agrees on one big list: A is number 65, the smiling face is number 128,512. To save it, the number is packed: small numbers in a small box, big numbers in a bigger one.",
      tech: "**ASCII**: 128 characters, `A` = 65, `a` = 97. **Unicode** gives a number to every character of every script: a **code point**, such as U+0905 for अ. **UTF-8** packs it into **1 to 4 bytes**: English letters 1, Hindi and most Indian scripts **3**, emoji **4**. So \"length\" has three meanings: bytes, code points, or what you see. In JavaScript `\"😀\".length` is **2**, because strings use UTF-16. **Endianness** says which byte of a number is stored first: x86 and ARM usually put the **smallest** first (little endian), and networks the biggest first.",
      say: "Unicode assigns code points, UTF-8 encodes them in one to four bytes and stays compatible with ASCII. String length in JavaScript counts UTF-16 units, so an emoji can count as two.",
      draw: k => `
        ${[['A', '65', 1, 'lblue'], ['é', '233', 2, 'lgreen'], ['अ', '2309', 3, 'lamber'], ['😀', '128512', 4, 'lpurple']].map(([ch, n, b, c], i) => k.box('c' + i, -460, -310 + i * 100, 130, 84, k.in(-395, -250 + i * 100, ch, 's48'), k.C.card, 12) + k.t('n' + i, -220, -254 + i * 100, n, 's36 m') + Array.from({ length: b }, (_, j) => k.box('b' + i + j, -90 + j * 125, -302 + i * 100, 114, 68, k.in(-33 + j * 125, -258 + i * 100, ['41', 'C3 A9', 'E0 A4 85', 'F0 9F 98 80'][i].split(' ')[j], 's32 m'), k.C[c], 10)).join('')).join('')}
        ${k.t('t', 0, 135, 'UTF-8: 1 to 4 bytes for one character', 's34')}
        ${k.box('q', -330, 165, 660, 74, k.in(0, 215, '"😀".length is 2 in JavaScript', 's34 m'), k.C.lterra, 14)}
        ${k.t('e', 0, 300, 'bytes, code points and letters are three different counts', 's32 cg')}`,
      anim: a => { for (let i = 0; i < 4; i++) { const t = 0.5 + i * 1.6; a.pop('c' + i, t); a.fin('n' + i, t + 0.4); a.pop(Array.from({ length: i + 1 }, (_, j) => 'b' + i + j).join(' '), t + 0.7, 0.12); } a.fin('t', 7.2); a.pop('q', 8); a.fin('e', 9); }
    }
  ],
  qa: [
    ["What is 1011 in decimal?", "8 + 2 + 1 = 11."],
    ["How do you get -5 in two's complement?", "Flip all bits of 5 and add 1."],
    ["Why is 0.1 + 0.2 not exactly 0.3?", "0.1 and 0.2 have no finite binary form, so both are rounded."],
    ["How do you test for a power of two?", "x is greater than 0 and x & (x - 1) is 0."],
    ["How many bytes does UTF-8 use for one character?", "One to four. English letters need one, most Indian letters three, emoji four."]
  ]
});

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
