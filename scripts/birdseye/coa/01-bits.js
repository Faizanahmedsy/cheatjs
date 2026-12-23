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
