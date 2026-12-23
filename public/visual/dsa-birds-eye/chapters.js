BE.chapter({
  n: 1, title: "Big O: how fast is your code?", lines: ["Big O: how", "fast is it?"],
  topics: [["counting steps", "O(1)", "O(log n)"], ["O(n)", "O(n log n)", "O(n²)", "memory"]],
  example: "Running example: finding one student in the school register",
  blurb: "Counting steps, O(1), O(log n), O(n), O(n²), all on one graph, and memory.", lesson: "big-o",
  covers: "counting steps, O(1), O(n), O(log n), O(n log n), O(n^2), dropping constants, space complexity",
  intro: "Before learning any data structure, you need a way to say which code is better. Big O is that way. It tells you how the work grows when the data grows.",
  points: ["Why we count steps, not seconds", "Constant, logarithmic, linear and quadratic growth", "Dropping constants and small terms", "Best, average and worst case", "Memory counts too"],
  scenes: [
    {
      name: "Steps", h2: "Count steps, not seconds",
      simple: "Your new phone runs the same code faster than your old phone. So seconds tell you about the phone, not about the code. Instead, count how many steps the code takes. That number is the same on every phone.",
      tech: "The same loop can take 2 ms on one machine and 40 ms on another. Time depends on the processor, the language and what else is running. So we count **basic operations**: a comparison, an addition, one array read. We write that count as a function of **n**, the size of the input. For a loop that looks at each item once, the count is about n.",
      say: "I compare algorithms by how the number of operations grows with input size, not by seconds, because seconds depend on the machine.",
      draw: k => `
        ${k.sym('p1', 'phone', -330, -170, 110, 190, 'old phone')}${k.sym('p2', 'phone', -120, -170, 110, 190, 'new phone')}
        ${k.pill('s1', -330, 20, '40 ms', k.C.lterra, 30)}${k.pill('s2', -120, 20, '2 ms', k.C.lgreen, 30)}
        ${k.t('q', -225, 95, 'same code, different seconds', 's26 cd')}
        ${k.code('c', 60, -270, ['for (const s of names) {', '  if (s === target)', '    return true;', '}'], 410, 24)}
        ${k.cells('a', ['A', 'B', 'C', 'D', 'E', 'F'], -270, 170, 90, { fs: 34 })}
        ${k.ptr('pt', -225, 160, 'step', true)}
        ${k.seq('n', 265, 20, ['steps: 0', 'steps: 1', 'steps: 2', 'steps: 3', 'steps: 4', 'steps: 5', 'steps: 6'], 's46 ct')}
        ${k.t('e', 0, 330, '6 names, 6 steps. On every phone.', 's34 cg')}`,
      anim: a => {
        a.pop('p1 p2', 0.4, 0.2); a.pop('s1', 1.4); a.pop('s2', 1.8); a.fin('q', 2.4);
        a.pop('c', 3.2); a.pop('a_*', 3.8, 0.08); a.seq('n', 0, 4.4); a.fin('pt', 4.6);
        for (let i = 0; i < 6; i++) { const t = 5 + i * 0.7; if (i) a.mv('pt', t - 0.3, i * 90, 0, 0.3); a.hl('c', 1, t, 24); a.fill('a_' + i, t, 'lamber'); a.seq('n', i + 1, t + 0.1); }
        a.fin('e', 9.6);
      }
    },
    {
      name: "O(1)", h2: "O(1): the same work, however big the data is",
      simple: "You want the book on shelf slot 4. You walk straight to slot 4. It does not matter if the library has 10 books or 10 million books.",
      tech: "**O(1)** means constant time: the number of steps does not grow with n. Reading `arr[4]` is O(1), because the computer works out the address directly: start + 4 × size. Other O(1) operations are pushing to the end of an array (on average) and looking up a key in a hash map (on average). O(1) does not always mean fast. It means the time does not grow.",
      say: "Array access by index is constant time, because the address is computed with one multiplication and one addition, no matter how long the array is.",
      draw: k => `
        ${k.t('h', 0, -320, 'arr[4]', 'xl m')}
        ${k.cells('a', [7, 3, 9, 1, 8, 5, 2], -350, -230, 100, { idx: true })}
        ${k.box('f', -350, -20, 700, 90, k.in(0, 38, 'address = start + 4 × size', 's34 m'), k.C.lamber)}
        ${k.path('j', 'M0,-22 C-20,-70 70,-60 98,-92', k.C.green, 7)}
        ${k.cells('b', Array(14).fill(''), -350, 150, 50, { rx: 6 })}
        ${k.t('b1', 0, 245, '10 million items: still one jump', 's30')}
        ${k.t('e', 0, 325, 'work does not grow = O(1)', 's40 cg')}`,
      anim: a => {
        a.fin('h', 0.4); a.pop('a_*', 0.8, 0.08); a.pop('f', 2.2); a.draw('j', 3.2, 0.7); a.fill('a_4', 3.9, 'amber'); a.bump('a_4', 3.9, 1.18);
        a.pop('b_*', 5.2, 0.05); a.fill('b_11', 6.8, 'amber'); a.bump('b_11', 6.8, 1.3); a.fin('b1', 7.1); a.fin('e', 8.3);
      }
    },
    {
      name: "O(n)", h2: "O(n): one step for each item",
      simple: "The register is not sorted. To find Zoya you start at the top and read name after name. If she is last, you read all of them. Twice as many names means twice as much reading.",
      tech: "**O(n)** is linear time: the work grows in step with the data. Finding a value in an unsorted array, adding up all the numbers or finding the biggest one are all O(n). You cannot do better for unsorted data, because the item you skip could be the one you need. Two loops one after the other are still O(n): n + n = 2n, and we drop the 2.",
      say: "A linear scan is O(n). Two separate passes are still O(n), because constants are dropped.",
      draw: k => `
        ${k.t('h', 0, -320, 'Find Zoya', 's46')}
        ${k.cells('a', ['Ali', 'Meera', 'Ravi', 'Sana', 'Tom', 'Zoya'], -444, -190, 148, { h: 90, fs: 28 })}
        ${k.ptr('p', -370, -200, '', true)}
        ${k.line('ax', -400, 260, 420, 260, k.C.ink, 5)}${k.line('ay', -400, 260, -400, 10, k.C.ink, 5)}
        ${k.t('lx', 420, 300, 'number of names', 's24 en cd')}${k.t('ly', -385, 0, 'steps', 's24 st cd')}
        ${k.path('g', 'M-400,260 L380,30', k.C.amber, 9)}
        ${k.dot('d1', -10, 145, k.C.terra, 14)}${k.dot('d2', 380, 30, k.C.terra, 14)}
        ${k.t('t1', 10, 190, '6 names, 6 steps', 's26 st')}${k.t('t2', 360, 0, '12 names, 12 steps', 's26 en')}
        ${k.t('e', 0, 355, 'double the data = double the work', 's34 cg')}`,
      anim: a => {
        a.fin('h', 0.4); a.pop('a_*', 0.7, 0.08); a.fin('p', 1.5);
        for (let i = 0; i < 6; i++) { const t = 1.8 + i * 0.55; if (i) a.mv('p', t - 0.25, i * 148, 0, 0.25); a.fill('a_' + i, t, i === 5 ? 'lgreen' : 'lterra'); }
        a.bump('a_5', 4.8, 1.15);
        a.draw('ax ay', 5.4, 0.5); a.fin('lx ly', 5.8); a.draw('g', 6.2, 1.2); a.fin('d1 t1', 6.9); a.fin('d2 t2', 7.7); a.fin('e', 8.8);
      }
    },
    {
      name: "O(log n)", h2: "O(log n): throw away half each time",
      simple: "Guess a number from 1 to 100. You say 50. \"Higher.\" You say 75. \"Lower.\" Each answer removes half of the numbers, so you need 7 guesses at most. For a million numbers you need only 20.",
      tech: "**O(log n)** is logarithmic time. The logarithm (base 2) answers one question: how many times can I halve n until 1 is left? Binary search on sorted data and searching in a balanced tree work like this. It grows incredibly slowly: 1,000 items take about 10 steps, 1 million about 20, and 1 billion about 30.",
      say: "Whenever each step halves the remaining data, the time is O(log n). A billion items need only about 30 steps.",
      draw: k => `
        ${k.t('h', 0, -320, '1,000,000 items', 's40')}
        ${[840, 420, 210, 105, 52, 26, 13].map((w, i) => k.box('b' + i, -420, -280 + i * 62, w, 44, '', i % 2 ? k.C.lamber : k.C.focus, 10)).join('')}
        ${['500,000', '250,000', '125,000', '62,500', '31,250'].map((s, i) => k.t('l' + i, -390 + [420, 210, 105, 52, 26][i], -187 + i * 62, '← ' + s, 's26 st cd')).join('')}
        ${k.t('m', -380, 190, '… 20 cuts and one item is left', 's30 st')}
        ${k.pill('p1', -260, 275, '1 thousand: 10', k.C.card, 28)}${k.pill('p2', 20, 275, '1 million: 20', k.C.lamber, 28)}${k.pill('p3', 290, 275, '1 billion: 30', k.C.lgreen, 28)}
        ${k.t('e', 0, 360, '1,000 times more data, only 10 more steps', 's32 cg')}`,
      anim: a => {
        a.fin('h', 0.4); for (let i = 0; i < 7; i++) a.pop('b' + i, 0.8 + i * 0.6); for (let i = 0; i < 5; i++) a.fin('l' + i, 1.6 + i * 0.6);
        a.fin('m', 5.6); a.pop('p1', 6.4); a.pop('p2', 7); a.pop('p3', 7.6); a.fin('e', 8.6);
      }
    },
    {
      name: "O(n²)", h2: "O(n²): everyone meets everyone",
      simple: "Every student shakes hands with every other student. With 5 students it is quick. With 1,000 students it is almost half a million handshakes. This is why nested loops can hurt.",
      tech: "A loop inside a loop over the same data usually gives **O(n²)**, quadratic time. Checking every pair for duplicates is the classic case. If the data doubles, the work becomes four times bigger. The exact count is n(n-1)/2, but Big O keeps only the fastest growing part, n², and drops the ½. A hash set can often turn this into O(n).",
      say: "Nested loops over the same array are O(n squared). When I see one, I ask if a hash map or sorting can remove the inner loop.",
      draw: k => {
        const P = [0, 1, 2, 3, 4].map(i => [-250 + 170 * Math.sin(i * 1.2566), -110 - 170 * Math.cos(i * 1.2566)]); let e = '', n = 0;
        for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) e += k.line('e' + n++, P[i][0], P[i][1], P[j][0], P[j][1], k.C.terra, 4);
        const S = 24, G = [...Array(64)].map((_, i) => `<rect x="${130 + (i % 8) * (S + 5)}" y="${-250 + Math.floor(i / 8) * (S + 5)}" width="${S}" height="${S}" rx="5" fill="${k.C.lterra}" stroke="${k.C.ink}" stroke-width="2"/>`).join('');
        return `${e}${P.map((p, i) => k.sym('u' + i, 'user', p[0], p[1], 64, 76)).join('')}
        ${k.t('t1', -250, 160, '5 people, 10 handshakes', 's28')}
        <g id="s${k.i}_g" class="pp" opacity="0">${G}</g>${k.t('t2', 245, 20, '8 × 8 = 64 steps', 's28')}
        ${k.pill('d1', 250, 95, 'double the data', k.C.lamber, 26)}${k.pill('d2', 250, 155, '4 times the work', k.C.lterra, 26)}
        ${k.code('c', -440, 215, ['for (const a of list)', '  for (const b of list)', '    compare(a, b);'], 470, 24)}
        ${k.t('e', 250, 290, 'loop in a loop', 's34 ct')}${k.t('e2', 250, 335, '= O(n²)', 's40 ct')}`;
      },
      anim: a => {
        a.pop('u0 u1 u2 u3 u4', 0.4, 0.12); for (let i = 0; i < 10; i++) a.draw('e' + i, 1.4 + i * 0.25, 0.3); a.fin('t1', 4.1);
        a.pop('c', 4.8); a.hl('c', 0, 5.4, 24); a.hl('c', 1, 5.9, 24); a.hl('c', 2, 6.4, 24); a.pop('g', 6.8); a.fin('t2', 7.3); a.pop('d1', 8); a.pop('d2', 8.5); a.fin('e e2', 9.3);
      }
    },
    {
      name: "Compare", h2: "All of them on one graph",
      simple: "Think of queues. One queue never grows. One grows very slowly. One grows with each person. And one explodes. For small data they look the same. For big data the difference is huge.",
      tech: "From best to worst: **O(1)**, **O(log n)**, **O(n)**, **O(n log n)** (good sorting), **O(n²)**, **O(2ⁿ)** (trying all subsets), **O(n!)** (all orders). For n = 1,000,000 and about 100 million simple steps per second, O(n) takes 0.01 s, O(n log n) about 0.2 s, and O(n²) almost 3 hours. In coding rounds, look at the limit on n: 10⁵ usually means you need O(n log n) or better.",
      say: "I check the input limit first. For a hundred thousand items an O(n squared) solution is too slow, so I aim for O(n log n) or O(n).",
      draw: k => `
        ${k.line('ax', -420, 230, 440, 230, k.C.ink, 5)}${k.line('ay', -420, 230, -420, -340, k.C.ink, 5)}
        ${k.t('lx', 440, 270, 'data size (n)', 's24 en cd')}${k.t('ly', -405, -345, 'steps', 's24 st cd')}
        ${k.path('g1', 'M-420,215 L400,215', k.C.green, 9)}${k.path('g2', 'M-420,215 C-360,170 -200,160 400,145', k.C.blue, 9)}
        ${k.path('g3', 'M-420,228 L400,-40', k.C.amber, 9)}${k.path('g4', 'M-420,228 C-200,170 60,40 300,-190', k.C.focusD, 9)}${k.path('g5', 'M-420,228 C-260,220 -120,40 -40,-330', k.C.terra, 9)}
        ${k.t('t1', 405, 203, 'O(1)', 's28 en')}${k.t('t2', 405, 128, 'O(log n)', 's28 en')}${k.t('t3', 420, -60, 'O(n)', 's28 en')}${k.t('t4', 320, -200, 'O(n log n)', 's28')}${k.t('t5', -20, -310, 'O(n²)', 's28 st')}
        ${k.pill('p1', -290, 330, 'O(n): 0.01 s', k.C.lgreen, 26)}${k.pill('p2', -10, 330, 'O(n log n): 0.2 s', k.C.lamber, 26)}${k.pill('p3', 290, 330, 'O(n²): 3 hours', k.C.lterra, 26)}`,
      anim: a => {
        a.draw('ax ay', 0.4, 0.6); a.fin('lx ly', 0.9);
        [1, 2, 3, 4, 5].forEach((n, i) => { a.draw('g' + n, 1.4 + i * 1.1, 0.9); a.fin('t' + n, 2.1 + i * 1.1); });
        a.pop('p1', 7.4); a.pop('p2', 8); a.pop('p3', 8.6); a.shake('p3', 9.2);
      }
    },
    {
      name: "Memory", h2: "Space complexity: memory counts too",
      simple: "To find a repeated name you can compare every pair and use no paper. Or you can write each name on a list and check the list. The second way is much faster, but it needs paper.",
      tech: "**Space complexity** counts the extra memory an algorithm needs. A few variables is O(1). A copy of the input, or a set of seen values, is O(n). Recursion uses memory as well: every open call takes a frame on the **call stack**, so a recursion of depth n uses O(n) space. Many good solutions **trade space for time**.",
      say: "I use a set to remember seen values. That costs O(n) memory, but it brings the time down from O(n squared) to O(n).",
      draw: k => `
        ${k.t('h1', -245, -320, 'compare all pairs', 's32')}${k.t('h2', 245, -320, 'remember in a set', 's32')}${k.line('v', 0, -350, 0, 250, k.C.depth, 4, true)}
        ${k.cells('a', ['A', 'B', 'C', 'B'], -425, -260, 90)}${k.cells('b', ['A', 'B', 'C', 'B'], 65, -260, 90)}
        ${k.path('c1', 'M-380,-165 C-360,-110 -310,-110 -290,-165', k.C.terra, 5)}${k.path('c2', 'M-380,-165 C-350,-80 -230,-80 -200,-165', k.C.terra, 5)}${k.path('c3', 'M-380,-165 C-340,-50 -150,-50 -110,-165', k.C.terra, 5)}${k.path('c4', 'M-290,-165 C-260,-80 -140,-80 -110,-165', k.C.green, 7)}
        ${k.box('s', 90, -20, 310, 130, k.in(245, 15, 'set', 's24 cd'), k.C.lamber)}
        ${k.node('n0', 150, 60, 'A', 30, k.C.card)}${k.node('n1', 245, 60, 'B', 30, k.C.card)}${k.node('n2', 340, 60, 'C', 30, k.C.card)}
        ${k.t('f', 245, 155, 'B is already there!', 's28 cg')}
        ${k.pill('p1', -245, 60, 'time O(n²)', k.C.lterra, 28)}${k.pill('p2', -245, 125, 'extra memory O(1)', k.C.lgreen, 28)}
        ${k.pill('p3', 245, 220, 'time O(n)', k.C.lgreen, 28)}${k.pill('p4', 245, 285, 'extra memory O(n)', k.C.lterra, 28)}
        ${k.t('e', 0, 360, 'pay with memory, save time', 's36 cg')}`,
      anim: a => {
        a.fin('h1 h2', 0.4); a.draw('v', 0.5, 0.5); a.pop('a_*', 0.8, 0.08);
        a.draw('c1', 1.6, 0.4); a.draw('c2', 2.1, 0.4); a.draw('c3', 2.6, 0.4); a.draw('c4', 3.2, 0.5); a.fill('a_1 a_3', 3.6, 'lgreen'); a.pop('p1', 4.1); a.pop('p2', 4.5);
        a.pop('b_*', 5.1, 0.08); a.pop('s', 5.6);
        for (let i = 0; i < 3; i++) { a.fill('b_' + i, 6.1 + i * 0.6, 'lamber'); a.pop('n' + i, 6.3 + i * 0.6); }
        a.fill('b_3', 8, 'lgreen'); a.bump('n1', 8.2, 1.25); a.fin('f', 8.4); a.pop('p3', 9.1); a.pop('p4', 9.5); a.fin('e', 10.2);
      }
    }
  ],
  qa: [
    ["What does O(n) really promise?", "When the data doubles, the work roughly doubles. It says nothing about the exact number of seconds."],
    ["Two loops, one after the other, each over n items. What is it?", "O(n). It is n + n = 2n steps, and constants are dropped."],
    ["Why is binary search O(log n)?", "Each step removes half of the remaining items, so a million items need only about 20 steps."],
    ["n can be 100,000. Is O(n²) fine?", "No. That is 10 billion steps. Aim for O(n log n) or O(n)."],
    ["Does recursion use memory?", "Yes. Each open call takes a stack frame, so depth n costs O(n) space."]
  ]
});

BE.chapter({
  n: 2, title: "Arrays: boxes in a row", lines: ["Arrays:", "boxes in a row"],
  topics: [["memory", "insert", "resize"], ["two pointers", "sliding window", "prefix sums"]],
  example: "Running example: seats in a cinema row",
  blurb: "Memory, insert and resize, two pointers, sliding window and prefix sums.", lesson: "arrays-strings",
  covers: "arrays in memory, insert and delete cost, dynamic arrays and amortized cost, two pointers, sliding window, prefix sums",
  intro: "The array is the simplest structure and the one you will use the most. Learn how it sits in memory, then three tricks that solve a big share of array questions.",
  points: ["Why reading by index is instant", "Why inserting in the middle is slow", "How a list grows", "Two pointers, sliding window, prefix sums"],
  scenes: [
    {
      name: "Memory", h2: "An array is one block of memory",
      simple: "Cinema seats are in one row, with numbers. If seat 0 is at the door, seat 5 is exactly five steps away. You never have to search for it.",
      tech: "An array stores its items **side by side**, each with the same size. If the first item is at address 1000 and each takes 4 bytes, item 5 is at 1000 + 5 × 4 = 1020. So reading or writing by index is **O(1)**. Neighbours also load together into the CPU cache, which makes walking through an array very fast. JavaScript arrays are more flexible inside, but engines store simple number arrays in this compact way.",
      say: "Array items sit next to each other in memory, so any index is one address calculation, which is O(1), and scanning is cache friendly.",
      draw: k => `
        ${k.t('h', 0, -310, 'let seats = [5, 8, 2, 9, 4, 7]', 's34 m')}
        ${k.cells('a', [5, 8, 2, 9, 4, 7], -390, -210, 130, { h: 110, fs: 42 })}
        ${[0, 1, 2, 3, 4, 5].map(i => k.t('i' + i, -325 + i * 130, -60, 'index ' + i, 's24 cd') + k.t('m' + i, -325 + i * 130, -22, String(1000 + i * 4), 's26 m ca')).join('')}
        ${k.t('ad', 0, 25, 'address in memory', 's24 cd')}
        ${k.box('f', -390, 90, 780, 110, k.in(0, 158, '1000 + 5 × 4 = 1020', 's46 m'), k.C.lamber)}
        ${k.pill('p', 0, 265, 'one calculation, no searching: O(1)', k.C.lgreen, 32)}
        ${k.t('e', 0, 350, 'neighbours load together, so loops are fast', 's28 cd')}`,
      anim: a => { a.fin('h', 0.4); a.pop('a_*', 1, 0.12); a.fin('i0 i1 i2 i3 i4 i5', 2.2, 1, 0.08); a.fin('m0 m1 m2 m3 m4 m5', 3.2, 1, 0.12); a.fin('ad', 3.8); a.pop('f', 4.8); a.fill('a_5', 5.8, 'amber'); a.bump('a_5 m5', 5.9, 1.2); a.pop('p', 6.8); a.fin('e', 7.8); }
    },
    {
      name: "Insert", h2: "Inserting means everybody moves",
      simple: "A friend comes late and wants seat 1. Everyone from seat 1 onwards must get up and move one seat to the right. Adding at the end is easy, because nobody moves.",
      tech: "To insert at position i, all items from i to the end shift by one, starting from the last. That is **O(n)** in the worst case (inserting at the front). Deleting works the same way in the other direction. Adding or removing at the **end** is O(1) on average. So `push` and `pop` are cheap, while `unshift`, `shift` and `splice` cost O(n).",
      say: "Insert or delete in the middle of an array is O(n), because the later items must shift. At the end it is amortized O(1).",
      draw: k => `
        ${k.t('h', 0, -310, 'put 6 at index 1', 's46')}
        ${k.cells('g', ['', '', '', '', '', ''], -390, -120, 130, { fill: k.C.paper, h: 120, idx: true })}
        ${k.cells('a', [5, 8, 2, 9, 4], -390, -120, 130, { h: 120, fs: 42 })}
        ${k.cells('n', [6], -260, -270, 130, { h: 110, fs: 42, fill: k.C.amber })}
        ${k.seq('c', 0, 110, ['moves: 0', 'moves: 1', 'moves: 2', 'moves: 3', 'moves: 4'], 's46 ct')}
        ${k.pill('p1', -240, 210, 'at the front: O(n)', k.C.lterra, 30)}${k.pill('p2', 210, 210, 'at the end: O(1)', k.C.lgreen, 30)}
        ${k.t('e', 0, 320, 'push and pop are cheap, unshift and shift are not', 's28 cd')}`,
      anim: a => {
        a.fin('h', 0.4); a.pop('g_*', 0.6, 0.05); a.pop('a_*', 1, 0.08); a.pop('n_0', 1.9); a.seq('c', 0, 2.2);
        [4, 3, 2, 1].forEach((x, i) => { a.hop('a_' + x, 2.8 + i * 0.9, 130, 0, 40, 0.7); a.seq('c', i + 1, 3.4 + i * 0.9); });
        a.mv('n_0', 6.7, 0, 155, 0.6); a.bump('n_0', 7.4); a.pop('p1', 8); a.pop('p2', 8.6); a.fin('e', 9.4);
      }
    },
    {
      name: "Resize", h2: "How a list grows by itself",
      simple: "Your bag is full. Instead of a bag with one more place, you buy a bag twice as big and move everything. It is work, but you will not need to do it again for a long time.",
      tech: "A **dynamic array** (JavaScript array, Java ArrayList, Python list) keeps spare room. When it is full, it reserves a bigger block, often 1.5 or 2 times the size, and **copies** all items. One push can cost O(n), but it happens rarely. Spread over all pushes, each costs O(1). This average is called **amortized O(1)**.",
      say: "Push is amortized O(1). Most pushes are free, and the occasional resize copies n items, but doubling makes it rare enough.",
      draw: k => `
        ${k.t('h2', -390, -50, 'capacity 8', 's32 st')}${k.cells('b', Array(8).fill(''), -390, -20, 98, { fill: k.C.paper })}${k.t('h', -390, -300, 'capacity 4', 's32 st')}${k.cells('o', ['', '', '', ''], -390, -270, 110, { fill: k.C.paper })}
        ${k.cells('a', [1, 2, 3, 4], -390, -270, 110, { fs: 42 })}${k.cells('n', [5], 230, -270, 110, { fs: 42, fill: k.C.amber })}${k.t('full', 130, -205, 'full!', 's34 ct')}
        ${k.t('m', 0, 130, 'copy everything once, then push is free again', 's28 cd')}
        ${[1, 1, 1, 1, 5, 1, 1, 1].map((v, i) => `<g id="s${k.i}_r${i}" class="pp" opacity="0"><rect class="bx" x="${-340 + i * 90}" y="${330 - v * 30}" width="56" height="${v * 30}" rx="6" fill="${v > 1 ? k.C.terra : k.C.lgreen}" stroke="${k.C.ink}" stroke-width="3.5"/></g>`).join('')}
        ${k.t('l', -390, 175, 'cost of each push', 's24 st cd')}${k.t('e', 390, 200, 'average: O(1)', 's34 en cg')}`,
      anim: a => {
        a.fin('h', 0.4); a.pop('o_*', 0.6, 0.05); a.pop('a_*', 1, 0.12); a.pop('n_0', 2); a.fin('full', 2.4); a.shake('n_0', 2.6);
        a.fin('h2', 3.4); a.pop('b_*', 3.6, 0.05);
        for (let i = 0; i < 4; i++) a.mv('a_' + i, 4.6 + i * 0.35, -i * 12 - 6, 244, 0.5);
        a.out('full', 5.8); a.mv('n_0', 6.4, -234, 244, 0.6); a.fin('m', 7.2); a.fin('l', 8);
        for (let i = 0; i < 8; i++) a.pop('r' + i, 8.2 + i * 0.18); a.fin('e', 10);
      }
    },
    {
      name: "Two pointers", h2: "Two pointers: walk from both ends",
      simple: "You have a sorted price list and want two items that cost exactly 13 together. Put one finger on the cheapest and one on the costliest. Too much? Move the right finger down. Too little? Move the left finger up.",
      tech: "On a **sorted** array, start with left at 0 and right at the end. If the sum is too big, only a smaller right value can help, so move right. If it is too small, move left. Each step rules out one number for good, so it is **O(n)** time and O(1) space, against O(n²) for checking all pairs. The same idea checks palindromes, removes duplicates and solves 3Sum and container with most water.",
      say: "Because the array is sorted, each comparison safely removes one end, so two pointers find the pair in O(n) with constant memory.",
      draw: k => `
        ${k.t('h', 0, -310, 'find two numbers that add up to 13', 's36')}
        ${k.cells('a', [1, 3, 4, 6, 9, 14], -390, -190, 130, { h: 110, fs: 42 })}
        ${k.ptr('l', -325, -70, 'left', false, k.C.green)}${k.ptr('r', 325, -70, 'right', false, k.C.terra)}
        ${k.seq('s', 0, 100, ['1 + 14 = 15, too big', '1 + 9 = 10, too small', '3 + 9 = 12, too small', '4 + 9 = 13, found!'], 's46')}
        ${k.seq('d', 0, 160, ['move right down', 'move left up', 'move left up', 'only 4 checks'], 's30 ca')}
        ${k.pill('p1', -200, 260, 'all pairs: O(n²)', k.C.lterra, 30)}${k.pill('p2', 220, 260, 'two pointers: O(n)', k.C.lgreen, 30)}
        ${k.t('e', 0, 350, 'needs a sorted array', 's28 cd')}`,
      anim: a => {
        a.fin('h', 0.4); a.pop('a_*', 0.7, 0.08); a.fin('l r', 1.6);
        a.seq('s', 0, 2.2); a.seq('d', 0, 2.9); a.mv('r', 3.6, -130, 0); a.dim('a_5', 3.8);
        a.seq('s', 1, 4.3); a.seq('d', 1, 4.8); a.mv('l', 5.3, 130, 0); a.dim('a_0', 5.5);
        a.seq('s', 2, 6); a.seq('d', 2, 6.4); a.mv('l', 6.9, 260, 0); a.dim('a_1', 7.1);
        a.seq('s', 3, 7.7); a.seq('d', 3, 7.9); a.fill('a_2 a_4', 7.9, 'lgreen'); a.bump('a_2 a_4', 8); a.pop('p1', 8.9); a.pop('p2', 9.4); a.fin('e', 10);
      }
    },
    {
      name: "Sliding window", h2: "Sliding window: a frame that moves",
      simple: "Look out of a train window. As the train moves, one new tree comes in on the right and one goes out on the left. You do not look at the whole forest again.",
      tech: "Use it for questions about a **continuous** part of an array or string. For the best sum of 3 neighbours, add the item that enters and subtract the item that leaves: each move is O(1), so the total is **O(n)** and not O(n × k). For a window with changing size (longest substring without repeats), move the right end to grow it, and the left end to shrink it when the rule breaks.",
      say: "For a contiguous subarray I keep a running window. I add what enters and remove what leaves, so every element is handled at most twice, which is O(n).",
      draw: k => `
        ${k.t('h', 0, -310, 'biggest sum of 3 neighbours', 's36')}
        ${k.cells('a', [2, 1, 5, 1, 3, 2, 8], -420, -190, 120, { h: 110, fs: 42 })}
        <g id="s${k.i}_w" class="pp" opacity="0"><rect class="bx" x="-430" y="-202" width="380" height="134" rx="22" fill="${k.C.focus}" fill-opacity=".35" stroke="${k.C.focusD}" stroke-width="8"/></g>
        ${k.seq('s', 0, 40, ['2 + 1 + 5 = 8', '8 - 2 + 1 = 7', '7 - 1 + 3 = 9', '9 - 5 + 2 = 6', '6 - 1 + 8 = 13'], 's46 m')}
        ${k.t('l', 0, 95, 'old sum - left one + new one', 's28 ca')}
        ${k.seq('b', 0, 190, ['best: 8', 'best: 9', 'best: 13'], 's60 cg')}
        ${k.pill('p', 0, 275, 'one add and one subtract per move: O(n)', k.C.lgreen, 30)}
        ${k.t('e', 0, 355, 'clue words: substring, subarray, longest, at most k', 's26 cd')}`,
      anim: a => {
        a.fin('h', 0.4); a.pop('a_*', 0.7, 0.08); a.pop('w', 1.7); a.seq('s', 0, 2.1); a.seq('b', 0, 2.5);
        [1, 2, 3, 4].forEach((n, i) => { const t = 3.4 + i * 1.3; a.mv('w', t, n * 120, 0, 0.6); a.seq('s', n, t + 0.6); if (n === 1) a.fin('l', t + 0.5); if (n === 2) a.seq('b', 1, t + 0.9); if (n === 4) a.seq('b', 2, t + 0.9); });
        a.fill('a_4 a_5 a_6', 8.4, 'lgreen'); a.pop('p', 9); a.fin('e', 9.8);
      }
    },
    {
      name: "Prefix sums", h2: "Prefix sums: add once, answer many times",
      simple: "A car's meter shows the total distance so far. To know the length of today's trip, you subtract the morning number from the evening number. You do not drive the road again.",
      tech: "Build an array where `P[i]` is the sum of the first i items. Then the sum from L to R is **P[R+1] - P[L]**. Building takes O(n) once, and each question is **O(1)**. With a hash map of the prefix sums seen so far, you can also count subarrays with sum k in O(n), even with negative numbers. If the array changes often, use a Fenwick tree or a segment tree.",
      say: "I precompute prefix sums in O(n), and then any range sum is one subtraction, so O(1) per query.",
      draw: k => `
        ${k.t('n1', -430, -250, 'array', 's28 st')}${k.cells('a', [3, 1, 4, 2, 5], -300, -300, 120, { h: 90, fs: 40 })}
        ${k.t('n2', -430, -80, 'prefix', 's28 st')}${k.cells('p', [0, 3, 4, 8, 10, 15], -300, -130, 120, { h: 90, fs: 40, fill: k.C.lamber })}
        ${k.t('q', 0, 45, 'sum of 4 + 2 + 5 = ?', 's40')}
        ${k.t('f', 0, 125, 'P[5] - P[2] = 15 - 4 = 11', 's46 m cg')}
        ${k.pill('p1', -210, 220, 'loop every time: O(n)', k.C.lterra, 30)}${k.pill('p2', 230, 220, 'subtract: O(1)', k.C.lgreen, 30)}
        ${k.t('e', 0, 330, 'end of the trip minus start of the trip', 's30 cd')}`,
      anim: a => {
        a.fin('n1', 0.4); a.pop('a_*', 0.6, 0.1); a.fin('n2', 1.6); a.pop('p_0', 1.8);
        for (let i = 0; i < 5; i++) { a.fill('a_' + i, 2.4 + i * 0.6, 'focus'); a.pop('p_' + (i + 1), 2.6 + i * 0.6); a.fill('a_' + i, 2.95 + i * 0.6, 'card'); }
        a.fin('q', 6); a.fill('a_2 a_3 a_4', 6.2, 'lgreen'); a.fill('p_5', 7, 'amber'); a.fill('p_2', 7.5, 'amber'); a.bump('p_5 p_2', 7.6); a.fin('f', 8.2); a.pop('p1', 9.1); a.pop('p2', 9.6); a.fin('e', 10.3);
      }
    }
  ],
  qa: [
    ["Why is `arr[i]` O(1)?", "Items are side by side with equal size, so the address is start + i × size."],
    ["Why is adding at the front O(n)?", "Every item must shift one place to the right."],
    ["What does amortized O(1) mean?", "A single push can be slow when the list resizes, but the average over many pushes is constant."],
    ["When do you use a sliding window?", "When the question is about a continuous subarray or substring with some rule."],
    ["Two pointers need what kind of input for a pair sum?", "A sorted array. For an unsorted one, use a hash map."]
  ]
});

BE.chapter({
  n: 3, title: "Linked lists, stacks and queues", lines: ["Lists, stacks", "and queues"],
  topics: [["nodes", "insert", "reverse"], ["fast and slow", "stack", "queue"]],
  example: "Running example: a treasure hunt, a pile of plates and a ticket line",
  blurb: "Nodes and arrows, reversing a list, fast and slow pointers, brackets with a stack, and queues.", lesson: "linked-lists",
  covers: "singly linked lists, insert, reverse, Floyd's cycle detection, stack and valid brackets, queue",
  intro: "An array keeps items side by side. A linked list lets them live anywhere and connects them with arrows. Stacks and queues are simple rules about which item leaves first.",
  points: ["How nodes point to each other", "Insert and delete by changing arrows", "Reversing a list, the classic question", "Fast and slow pointers", "Stack: last in, first out. Queue: first in, first out"],
  scenes: [
    {
      name: "Nodes", h2: "A linked list is a treasure hunt",
      simple: "Each clue tells you where the next clue is. You cannot jump to clue 4. You must start at clue 1 and follow them one by one.",
      tech: "Each **node** holds a value and a pointer called `next` to the following node. The list remembers only the first node, the **head**. The last node points to `null`. Nodes can be anywhere in memory, so reaching item k takes k steps: access is **O(n)**. A doubly linked list also has `prev`, so you can walk both ways, at the cost of more memory.",
      say: "A linked list gives up O(1) access by index. In return, inserting or removing at a node I already hold is O(1).",
      draw: k => {
        const P = [[-370, -170], [-110, 40], [130, -200], [350, 20]];
        return `${k.t('h', 0, -320, 'nodes live anywhere, arrows connect them', 's32')}
        ${k.arrow('r0', -310, -125, -178, -10)}${k.arrow('r1', -60, -5, 75, -140)}${k.arrow('r2', 180, -155, 300, -35)}
        ${P.map(([x, y], i) => k.node('n' + i, x, y, [7, 3, 9, 5][i], 58, k.C.card, 46)).join('')}
        ${k.t('hd', -370, -80, 'head', 's28 cg')}${k.arrow('r3', 350, 82, 350, 165)}${k.t('nl', 350, 205, 'null', 's28 cd m')}
        ${k.dot('d', -370, -240, k.C.terra, 17)}
        ${k.seq('c', -180, 215, ['', 'step 1', 'step 2', 'step 3'], 's46 ct')}
        ${k.t('e', 0, 330, 'to reach item 4 you must pass 1, 2 and 3: O(n)', 's32')}`;
      },
      anim: a => {
        a.fin('h', 0.4); ['n0', 'n1', 'n2', 'n3'].forEach((n, i) => a.pop(n, 0.8 + i * 0.3)); a.arr('r0', 2.2); a.arr('r1', 2.6); a.arr('r2', 3); a.arr('r3', 3.4); a.fin('hd nl', 3.8);
        a.fly('d', [[-370, -260], [-110, -45], [130, -285], [350, -65]], 5, 0.9, true);
        a.fill('n0', 5, 'lamber'); a.seq('c', 1, 5.8); a.fill('n1', 5.9, 'lamber'); a.seq('c', 2, 6.7); a.fill('n2', 6.8, 'lamber'); a.seq('c', 3, 7.6); a.fill('n3', 7.7, 'lgreen'); a.fin('e', 8.4);
      }
    },
    {
      name: "Insert", h2: "Insert: change two arrows, move nobody",
      simple: "Children hold hands in a line. To let a new child in, two of them let go and take the new child's hands. Nobody else moves.",
      tech: "To insert X after A: first set `X.next = A.next`, then `A.next = X`. That is **O(1)**, however long the list is. The **order matters**: if you change A first, you lose the rest of the list. Deleting B is `A.next = B.next`. But finding the right place is still O(n). A **dummy node** before the head removes special cases for the first item.",
      say: "Inserting after a known node is O(1): the new node points to the next one first, then the previous node points to the new one.",
      draw: k => `
        ${k.arrow('o', -255, -120, -65, -120)}${k.arrow('o2', 65, -120, 255, -120)}
        ${k.node('a', -320, -120, 'A', 60, k.C.card, 46)}${k.node('b', 0, -120, 'B', 60, k.C.card, 46)}${k.node('c', 320, -120, 'C', 60, k.C.card, 46)}
        ${k.node('x', -160, 90, 'X', 60, k.C.amber, 46)}
        ${k.arrow('n1', -125, 38, -42, -70, k.C.green, 7)}${k.arrow('n2', -280, -70, -200, 38, k.C.green, 7)}
        ${k.no('no', -160, -120, 26)}
        ${k.code('cd', 30, 60, ['X.next = A.next;', 'A.next = X;'], 420, 30)}
        ${k.pill('p', 0, 235, 'two changes, always: O(1)', k.C.lgreen, 34)}
        ${k.t('e', 0, 325, 'do it in the other order and B and C are lost', 's28 ct')}`,
      anim: a => { a.pop('a b c', 0.4, 0.15); a.arr('o', 1); a.arr('o2', 1.3); a.pop('x', 2.2); a.pop('cd', 2.9); a.hl('cd', 0, 3.8, 30); a.arr('n1', 4, 0.8); a.hl('cd', 1, 5.4, 30); a.arr('n2', 5.6, 0.8); a.pop('no', 6.4); a.dim('o', 6.6, 0.2); a.out('no', 7.4); a.pop('p', 7.6); a.shake('e', 8.6); a.fin('e', 8.4); }
    },
    {
      name: "Reverse", h2: "Reverse a list: turn each arrow around",
      simple: "People stand in a line, each pointing to the one in front. To reverse, each person turns and points to the one behind. Before you turn someone, remember who comes next, or you lose them.",
      tech: "Keep three names: **prev**, **current** and **next**. In each round: save `next = current.next`, turn the arrow with `current.next = prev`, then move both forward. When current is null, **prev is the new head**. It takes O(n) time and O(1) memory. This is one of the most asked linked list questions, and it is a step in many harder ones.",
      say: "I walk once with prev, current and next, turn each pointer to prev, and return prev at the end. That is O(n) time and constant space.",
      draw: k => {
        const X = [-360, -120, 120, 360];
        return `${[0, 1, 2].map(i => k.arrow('f' + i, X[i] + 58, -150, X[i + 1] - 58, -150) + k.arrow('b' + i, X[i + 1] - 58, -150, X[i] + 58, -150, k.C.green, 7)).join('')}
        ${X.map((x, i) => k.node('n' + i, x, -150, i + 1, 54, k.C.card, 46)).join('')}
        ${k.ptr('c', -360, -84, 'current')}
        ${k.t('nh', 360, -240, 'new head', 's30 cg')}
        ${k.code('cd', -330, 60, ['const next = current.next;', 'current.next = prev;', 'prev = current;', 'current = next;'], 660, 30)}
        ${k.t('e', 0, 340, 'return prev, not head', 's34 ct')}`;
      },
      anim: a => {
        a.pop('n0 n1 n2 n3', 0.4, 0.12); a.arr('f0 f1 f2', 1.1); a.pop('cd', 2); a.fin('c', 2.6);
        for (let i = 0; i < 4; i++) { const t = 3.2 + i * 1.7; a.hl('cd', 0, t, 30); a.fill('n' + i, t, 'amber'); a.hl('cd', 1, t + 0.4, 30); if (i) { a.out('f' + (i - 1), t + 0.4, 0.2); a.arr('b' + (i - 1), t + 0.5, 0.5); } a.hl('cd', 2, t + 0.9, 30); a.hl('cd', 3, t + 1.2, 30); if (i < 3) a.mv('c', t + 1.2, (i + 1) * 240, 0, 0.4); a.fill('n' + i, t + 1.2, 'lgreen'); }
        a.out('c', 9.9); a.fin('nh', 10.1); a.fin('e', 10.7);
      }
    },
    {
      name: "Fast and slow", h2: "Fast and slow pointers find a loop",
      simple: "Two friends run on a round track. One runs twice as fast. Sooner or later the fast one catches the slow one. On a straight road that can never happen.",
      tech: "Move **slow** one step and **fast** two steps. If fast reaches null, there is no cycle. If they meet, there is one, because inside a loop the gap shrinks by 1 each round. It takes O(n) time and **O(1)** memory, against O(n) for a set of visited nodes. To find where the loop starts, put one pointer back at the head and move both by one. The same idea finds the **middle** of a list.",
      say: "I use Floyd's algorithm with a slow and a fast pointer. If they meet, the list has a cycle, and it needs only constant memory.",
      draw: k => {
        const R = 150, cx = 150, cy = -60, P = [[-400, -60], [-200, -60]].concat([0, 1, 2, 3, 4, 5].map(i => [cx - R * Math.cos(i * Math.PI / 3), cy - R * Math.sin(i * Math.PI / 3)]));
        const cut = (a, b, i) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return k.arrow('r' + i, a[0] + u[0] * 38, a[1] + u[1] * 38, b[0] - u[0] * 38, b[1] - u[1] * 38, k.C.ink, 5, 16); };
        return `${k.t('h', 0, -320, 'does this list end?', 's40')}
        ${P.map((p, i) => cut(p, i < 7 ? P[i + 1] : P[2], i)).join('')}
        ${P.map((p, i) => k.node('n' + i, p[0], p[1], i + 1, 36, k.C.card, 30)).join('')}
        ${k.dot('s', -400, -60, k.C.green, 20)}${k.dot('f', -400, -60, k.C.terra, 20)}
        ${k.pill('ps', -330, 130, 'slow: 1 step', k.C.lgreen, 28)}${k.pill('pf', -330, 195, 'fast: 2 steps', k.C.lterra, 28)}
        ${k.t('m', 150, -50, 'they meet!', 's34 cg')}
        ${k.t('e', 0, 330, 'they met, so there is a loop. No extra memory used.', 's32')}`;
      },
      anim: a => {
        const R = 150, cx = 150, cy = -60, P = [[-400, -60], [-200, -60]].concat([0, 1, 2, 3, 4, 5].map(i => [cx - R * Math.cos(i * Math.PI / 3), cy - R * Math.sin(i * Math.PI / 3)]));
        const at = i => P[i < 8 ? i : 2 + (i - 2) % 6];
        a.fin('h', 0.4); a.pop('n0 n1 n2 n3 n4 n5 n6 n7', 0.6, 0.08); a.arr('r0 r1 r2 r3 r4 r5 r6 r7', 1.2, 0.4); a.pop('ps', 2.8); a.pop('pf', 3.1);
        for (let i = 0; i < 6; i++) { const t = 3.8 + i * 0.9; a.fly('s', [at(i), at(i + 1)], t, 0.6, true); a.fly('f', [at(2 * i), at(2 * i + 1), at(2 * i + 2)], t, 0.3, true); }
        a.fill('n6', 9.3, 'amber'); a.bump('n6', 9.3, 1.3); a.fin('m', 9.5); a.fin('e', 10.2);
      }
    },
    {
      name: "Stack", h2: "Stack: last in, first out",
      simple: "A pile of plates. You put a new plate on top, and you take the top plate first. The plate at the bottom waits the longest.",
      tech: "A **stack** has `push`, `pop` and `peek`, all O(1), and in JavaScript a plain array does the job. The rule is LIFO. It powers undo, the browser back button, the call stack and DFS. The classic question is **valid brackets**: push each opening bracket, and for each closing one check that it matches the top. At the end the stack must be empty.",
      say: "I use a stack when the most recent item must be handled first, for example matching brackets, undo, or DFS without recursion.",
      draw: k => `
        ${k.t('h', 0, -310, 'are the brackets balanced?', 's36')}
        ${k.cells('s', ['{', '[', '(', ')', ']', '}'], -300, -260, 100, { fs: 46 })}
        ${k.ptr('p', -250, -145, '')}
        ${k.path('w', 'M-110,-60 V230 H110 V-60', k.C.ink, 8)}
        ${k.cells('a', ['{'], -80, 145, 160, { h: 72, fs: 46, fill: k.C.lamber })}${k.cells('b', ['['], -80, 65, 160, { h: 72, fs: 46, fill: k.C.lamber })}${k.cells('c', ['('], -80, -15, 160, { h: 72, fs: 46, fill: k.C.lamber })}
        ${k.t('t1', -290, 60, 'open: push', 's32 cg')}${k.t('t2', 290, 60, 'close: match', 's32 ct')}${k.t('t3', 290, 100, 'the top, pop', 's32 ct')}
        ${k.t('o', 0, 175, 'empty', 's34 cd')}${k.ok('ok', 0, 90, 38)}
        ${k.t('e', 0, 325, 'empty at the end = balanced', 's40 cg')}`,
      anim: a => {
        a.fin('h', 0.4); a.pop('s_*', 0.7, 0.08); a.draw('w', 1.4, 0.7); a.fin('p', 2);
        ['a_0', 'b_0', 'c_0'].forEach((x, i) => { const t = 2.4 + i * 0.9; if (i) a.mv('p', t - 0.3, i * 100, 0, 0.3); a.fill('s_' + i, t, 'lamber'); a.pop(x, t + 0.1); }); a.fin('t1', 2.8);
        ['c_0', 'b_0', 'a_0'].forEach((x, i) => { const t = 5.4 + i * 1.1; a.mv('p', t - 0.3, (i + 3) * 100, 0, 0.3); a.fill('s_' + (i + 3) + ' ' + x, t, 'lgreen'); a.mv(x, t + 0.4, 0, -70, 0.35); a.out(x, t + 0.5, 0.3); }); a.fin('t2 t3', 5.8);
        a.fin('o', 8.8); a.pop('ok', 9.1); a.fin('e', 9.6);
      }
    },
    {
      name: "Queue", h2: "Queue: first in, first out",
      simple: "A line at the ticket window. The person who came first is served first. New people join at the back.",
      tech: "A **queue** has `enqueue` at the back and `dequeue` at the front. The rule is FIFO. It powers BFS, print jobs, and message queues such as SQS. Careful in JavaScript: `array.shift()` is O(n), because all items move. For big data use an index that moves forward, a linked list, or a **circular buffer**. A **deque** allows both ends, and a **priority queue** serves the most important first, using a heap.",
      say: "A queue serves the oldest item first, which is what BFS and job processing need. I avoid array shift for large queues, because it is O(n).",
      draw: k => `
        ${k.box('w', -440, -210, 150, 200, k.in(-365, -100, 'tickets', 's30'), k.C.lblue)}
        ${k.line('f', -260, 0, 440, 0, k.C.depth, 8)}
        ${['A', 'B', 'C', 'D'].map((n, i) => k.sym('u' + i, 'user', -200 + i * 150, -90, 110, 132, '') + k.t('n' + i, -200 + i * 150, 45, n, 's34')).join('')}
        ${k.sym('u4', 'user', 400, -90, 110, 132, '')}${k.t('n4', 400, 45, 'E', 's34')}
        ${k.t('a', -110, -210, 'front: leaves first', 's28 cg')}${k.t('b', 320, -210, 'back: joins here', 's28 ct')}
        ${k.pill('p1', -240, 160, 'stack: last in, first out', k.C.lamber, 27)}${k.pill('p2', 240, 160, 'queue: first in, first out', k.C.lgreen, 27)}
        ${k.t('e', 0, 270, 'stack for DFS and undo, queue for BFS and jobs', 's32')}
        ${k.t('e2', 0, 330, 'array.shift() moves every item: O(n)', 's28 ct')}`,
      anim: a => {
        a.pop('w', 0.4); a.draw('f', 0.6, 0.5); a.pop('u0 u1 u2 u3', 1, 0.12); a.fin('n0 n1 n2 n3', 1.4); a.fin('a', 2.2); a.fin('b', 2.6);
        a.mv('u0 n0', 3.4, -160, 0, 0.7); a.out('u0 n0', 4, 0.3); a.mv('u1 u2 u3 n1 n2 n3', 4.3, -150, 0, 0.6); a.pop('u4 n4', 5); a.mv('u4 n4', 5.4, -150, 0, 0.6);
        a.mv('u1 n1', 6.3, -310, 0, 0.7); a.out('u1 n1', 6.9, 0.3); a.mv('u2 u3 n2 n3', 7.1, -300, 0, 0.6); a.mv('u4 n4', 7.1, -300, 0, 0.6);
        a.pop('p1', 8); a.pop('p2', 8.5); a.fin('e', 9.2); a.fin('e2', 10);
      }
    }
  ],
  qa: [
    ["Array or linked list for random access?", "Array. It is O(1), while a list needs O(n) steps."],
    ["What do you save first when you reverse a list?", "The next node, or you lose the rest of the list."],
    ["How do you find the middle of a list in one pass?", "Slow moves one step, fast moves two. When fast ends, slow is in the middle."],
    ["Stack or queue for BFS?", "Queue. DFS uses a stack or recursion."],
    ["Why is `shift()` a problem in a big queue?", "All other items move one place, so each call is O(n)."]
  ]
});

BE.chapter({
  n: 4, title: "Hash maps: find it at once", lines: ["Hash maps:", "find it at once"],
  topics: [["hash function", "buckets", "collisions"], ["resize", "two sum", "set or map"]],
  example: "Running example: a coat check that gives you a number",
  blurb: "Hashing, collisions, resizing, Two Sum, counting and grouping.", lesson: "hashing",
  covers: "hash function, buckets, collisions, load factor and rehashing, two sum, frequency maps, group anagrams",
  intro: "The hash map is the most useful tool in coding interviews. When you think \"have I seen this before?\", the answer is usually a hash map or a set.",
  points: ["How a key becomes a slot number", "What happens when two keys want one slot", "Why the map grows", "Two Sum, counting and grouping"],
  scenes: [
    {
      name: "Hashing", h2: "A key becomes a slot number",
      simple: "At a coat check, a small machine reads your name and prints a hook number. The same name always gives the same number. So the attendant walks straight to your hook.",
      tech: "A **hash function** turns a key, such as a string, into a number. The map then uses `hash % capacity` to choose a **bucket**. A good function is fast, always gives the same result for the same key, and spreads keys evenly. Set, get and delete are **O(1) on average**. The order of buckets has no meaning, although JavaScript's `Map` also remembers the order of insertion.",
      say: "A hash map hashes the key to a bucket index, so lookup does not depend on the number of items. It is O(1) on average.",
      draw: k => { const h2 = (k, x, y, i) => `<text class="tx ns s26 cd m st" x="${x - 12}" y="${y}">${i}</text>`; return `
        ${k.pill('k1', -360, -220, '"ravi"', k.C.lamber, 34, true)}${k.pill('k2', -360, -80, '"meera"', k.C.lblue, 34, true)}${k.pill('k3', -360, 60, '"sana"', k.C.lpurple, 34, true)}
        ${k.box('h', -180, -200, 210, 240, k.in(-75, -110, 'hash', 's40') + k.in(-75, -65, 'function', 's32') + k.in(-75, 0, '% 5', 's34 m'), k.C.focus)}
        ${[0, 1, 2, 3, 4].map(i => k.box('b' + i, 190, -310 + i * 105, 250, 88, h2(k, 215, -255 + i * 105, i), k.C.card, 12)).join('')}
        ${k.dot('d1', -360, -220, k.C.amber, 16)}${k.dot('d2', -360, -80, k.C.blue, 16)}${k.dot('d3', -360, 60, k.C.purple, 16)}
        ${k.t('v1', 340, -44, 'ravi: 91', 's28')}${k.t('v2', 340, -254, 'meera: 78', 's28')}${k.t('v3', 340, 166, 'sana: 85', 's28')}
        ${k.t('q', -170, 150, 'get("ravi")', 's36 m')}
        ${k.t('e', 0, 330, 'same key, same slot, every time: O(1)', 's36 cg')}`; },
      anim: a => {
        a.pop('k1 k2 k3', 0.4, 0.2); a.pop('h', 1.2); a.pop('b0 b1 b2 b3 b4', 1.6, 0.08);
        [['d1', -220, -55, 'v1', 'b2'], ['d2', -80, -265, 'v2', 'b0'], ['d3', 60, 155, 'v3', 'b4']].forEach(([d, y, y2, v, b], i) => { const t = 2.8 + i * 1.5; a.fly(d, [[-290, y], [-75, -80], [200, y2]], t, 0.6); a.bump('h', t + 0.5, 1.06); a.fill(b, t + 1.2, 'lamber'); a.fin(v, t + 1.2); });
        a.fin('q', 7.6); a.fly('d1', [[-170, 110], [-75, -20], [200, -55]], 8, 0.5); a.fill('b2', 9, 'lgreen'); a.bump('v1', 9, 1.2); a.fin('e', 9.6);
      }
    },
    {
      name: "Collisions", h2: "Collision: two keys, one slot",
      simple: "Two people get the same hook number. No problem: the hook holds both coats, with name tags. The attendant looks at the two tags, not at the whole room.",
      tech: "Different keys can land in the same bucket. With **chaining**, each bucket holds a small list (Java turns long ones into a tree). With **open addressing**, the map tries the next free slot. The map always compares the **real key**, not only the hash. If all keys collide, lookup becomes **O(n)**. Strong hash functions with a random seed protect against attackers who try to cause this.",
      say: "Collisions are handled by chaining or probing. The average is O(1), and the worst case is O(n) when many keys share a bucket.",
      draw: k => `
        ${[0, 1, 2, 3].map(i => k.box('b' + i, -420, -290 + i * 115, 130, 90, k.in(-355, -233 + i * 115, i, 's36 m cd'), k.C.card, 12)).join('')}
        ${k.box('n1', -210, -175, 230, 90, k.in(-95, -118, 'ravi: 91', 's34'), k.C.lamber)}${k.box('n2', 110, -175, 230, 90, k.in(225, -118, 'tom: 66', 's34'), k.C.lblue)}
        ${k.arrow('a1', -288, -130, -215, -130)}${k.arrow('a2', 22, -130, 105, -130)}
        ${k.t('q', 60, -250, 'both keys hash to slot 1', 's30 ct')}
        ${k.t('f', 60, 0, 'get("tom")', 's36 m')}${k.t('f1', 60, 60, 'slot 1: is it ravi? no', 's32')}${k.t('f2', 60, 110, 'next: is it tom? yes, 66', 's32 cg')}
        ${k.pill('p1', -200, 245, 'average: O(1)', k.C.lgreen, 34)}${k.pill('p2', 200, 245, 'all in one slot: O(n)', k.C.lterra, 34)}
        ${k.t('e', 0, 340, 'a good hash function spreads the keys', 's30 cd')}`,
      anim: a => { a.pop('b0 b1 b2 b3', 0.4, 0.1); a.arr('a1', 1.2); a.pop('n1', 1.6); a.fin('q', 2.6); a.arr('a2', 3); a.pop('n2', 3.4); a.shake('b1', 3.8); a.fin('f', 5); a.fin('f1', 5.6); a.flash('n1', 5.7); a.fin('f2', 6.8); a.flash('n2', 6.9, 'green'); a.fill('n2', 7, 'lgreen'); a.pop('p1', 8); a.pop('p2', 8.5); a.fin('e', 9.2); }
    },
    {
      name: "Resize", h2: "When it gets crowded, it grows",
      simple: "A small coat room with too many coats is slow: every hook holds five of them. So the manager opens a bigger room and gives everybody a new hook.",
      tech: "The **load factor** is items ÷ buckets. When it passes a limit (0.75 in Java's HashMap), the map creates more buckets, usually double, and **rehashes** every key, because `hash % capacity` changes. This one operation is O(n), but it is rare, so insert is still **amortized O(1)**. If you know the size in advance, set the capacity early and avoid the copies.",
      say: "When the load factor passes a limit, the map doubles and rehashes, which keeps the buckets short. Insert stays amortized O(1).",
      draw: k => `
        ${k.t('h1', -290, -320, '4 slots', 's34')}${[0, 1, 2, 3].map(i => k.box('a' + i, -430, -290 + i * 105, 280, 86, '', k.C.paper, 12)).join('')}
        ${k.t('h2', 230, -320, '8 slots', 's34')}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => k.box('b' + i, 90, -290 + i * 53, 280, 44, '', k.C.paper, 8)).join('')}
        ${[[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [3, 0]].map(([r, c], i) => k.dot('d' + i, -385 + c * 70, -247 + r * 105, [k.C.amber, k.C.blue, k.C.terra, k.C.green, k.C.purple, k.C.focusD][i], 22)).join('')}
        ${k.pill('l1', -290, 180, '6 ÷ 4 = 1.5: crowded', k.C.lterra, 28)}${k.pill('l2', 230, 180, '6 ÷ 8 = 0.75: fine', k.C.lgreen, 28)}
        ${k.t('m', 0, 265, 'every key gets a new slot', 's34')}
        ${k.t('e', 0, 335, 'slow once, fast for a long time', 's32 cg')}`,
      anim: a => {
        const S = [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [3, 0]], N = [0, 1, 5, 2, 6, 3];
        a.fin('h1', 0.4); a.pop('a0 a1 a2 a3', 0.6, 0.08); for (let i = 0; i < 6; i++) a.fin('d' + i, 1.2 + i * 0.2); a.pop('l1', 2.8); a.fin('h2', 3.8); a.pop('b*', 4, 0.05); a.fin('m', 5);
        S.forEach(([r, c], i) => a.fly('d' + i, [[-385 + c * 70, -247 + r * 105], [140, -268 + N[i] * 53]], 5.2 + i * 0.4, 0.6, true));
        a.pop('l2', 8.4); a.fin('e', 9.2);
      }
    },
    {
      name: "Two Sum", h2: "Two Sum: remember what you have seen",
      simple: "You need two people whose numbers add up to 9. Meet them one by one and write each number on a list. When 7 arrives, just check the list for a 2.",
      tech: "For each number x, look for `target - x` in the map. If it is there, you have the answer. If not, store x with its index. One pass, so **O(n)** time and O(n) memory, against O(n²) for all pairs. **Check first, store second**, so that a number is not paired with itself. The same pattern solves subarray sum equals k, first repeated item and longest consecutive sequence.",
      say: "I keep a map of value to index. For each number I check whether its partner was already seen, which gives O(n) in one pass.",
      draw: k => `
        ${k.t('h', 0, -310, 'target = 9', 's46')}
        ${k.cells('a', [4, 2, 11, 7], -280, -240, 140, { h: 110, fs: 46, idx: true })}
        ${k.ptr('p', -210, -92, '')}
        ${k.seq('q', 0, 25, ['need 9 - 4 = 5. Seen? no', 'need 9 - 2 = 7. Seen? no', 'need 9 - 11 = -2. Seen? no', 'need 9 - 7 = 2. Seen? yes!'], 's36')}
        ${k.box('m', -330, 75, 660, 140, k.in(-270, 155, 'seen', 's30 cd'), k.C.lamber)}
        ${k.pill('s0', -130, 145, '4 at 0', k.C.card, 28)}${k.pill('s1', 55, 145, '2 at 1', k.C.card, 28)}${k.pill('s2', 235, 145, '11 at 2', k.C.card, 28)}
        ${k.t('r', 0, 290, 'answer: [1, 3]', 's46 cg')}${k.t('e', 0, 350, 'one pass: O(n) instead of O(n²)', 's28 cd')}`,
      anim: a => {
        a.fin('h', 0.4); a.pop('a_*', 0.7, 0.1); a.pop('m', 1.5); a.fin('p', 1.9);
        for (let i = 0; i < 4; i++) { const t = 2.3 + i * 1.6; if (i) a.mv('p', t - 0.35, i * 140, 0, 0.35); a.fill('a_' + i, t, 'focus'); a.seq('q', i, t + 0.1); if (i < 3) { a.pop('s' + i, t + 0.8); a.fill('a_' + i, t + 1.2, 'card'); } }
        a.fill('s1 a_1 a_3', 8, 'lgreen'); a.bump('s1', 8.1, 1.25); a.fin('r', 8.7); a.fin('e', 9.4);
      }
    },
    {
      name: "Count and group", h2: "Counting and grouping",
      simple: "To check if two words use the same letters, count the letters of each, like sorting coins into piles. If all piles are equal, the words are anagrams.",
      tech: "A **frequency map** stores how often each item appears. It solves anagrams, top k frequent items, majority element and \"first unique character\". For **group anagrams**, use the sorted word as the key: \"eat\" and \"tea\" both become \"aet\", so they land in the same group. A **Set** stores only keys, for \"is it there?\". A **Map** stores a value for each key.",
      say: "For grouping I look for a key that is equal for everything in the same group. For anagrams that is the sorted word or the letter counts.",
      draw: k => `
        ${k.t('s', 0, -200, 'sort the letters to get the key', 's32 ca')}
        ${k.box('g1', -420, -150, 390, 260, k.in(-225, -95, 'key: aet', 's36 m'), k.C.lamber)}${k.box('g2', 40, -150, 390, 260, k.in(235, -95, 'key: ant', 's36 m'), k.C.lblue)}
        ${['eat', 'tan', 'tea', 'nat', 'ate'].map((w, i) => k.pill('w' + i, -360 + i * 180, -290, w, k.C.card, 36, true)).join('')}
        ${k.pill('c1', -240, 190, 'Set: is it there?', k.C.card, 32)}${k.pill('c2', 230, 190, 'Map: what belongs to it?', k.C.card, 32)}
        ${k.t('e', 0, 290, '"have I seen this?" or "how many?"', 's34')}${k.t('e2', 0, 340, 'think of a hash map', 's40 cg')}`,
      anim: a => {
        a.pop('w0 w1 w2 w3 w4', 0.4, 0.12); a.fin('s', 1.5); a.pop('g1', 2.1); a.pop('g2', 2.4);
        [[0, 35, 260], [1, 320, 260], [2, -130, 260], [3, 150, 260], [4, -585, 345]].forEach(([w, x, y], i) => a.mv('w' + w, 3.2 + i * 0.8, x, y, 0.7));
        a.pop('c1', 7.6); a.pop('c2', 8.1); a.fin('e', 8.8); a.fin('e2', 9.5);
      }
    }
  ],
  qa: [
    ["Why is lookup O(1) only on average?", "Keys can collide. If all share one bucket, the map must check each of them, which is O(n)."],
    ["What is a load factor?", "Items divided by buckets. When it is too high, the map grows and rehashes."],
    ["In Two Sum, why check before storing?", "So a number is not paired with itself."],
    ["What key groups anagrams together?", "The word with its letters sorted, or its letter counts."],
    ["When is a tree map better?", "When you need keys in sorted order or range queries."]
  ]
});

BE.chapter({
  n: 5, title: "Trees and heaps", lines: ["Trees", "and heaps"],
  topics: [["root and leaf", "BST", "traversals"], ["BFS by level", "balance", "heap"]],
  example: "Running example: folders on your computer and a hospital queue",
  blurb: "Search trees, four ways to visit a tree, balance, heaps and top k.", lesson: "binary-trees",
  covers: "binary trees, BST, preorder, inorder, postorder, level order, balanced trees and B-trees, heaps and top k",
  intro: "Data is often shaped like a family tree: folders, web pages, comments, company charts. Trees also give fast search in sorted data, and heaps give you the most important item first.",
  points: ["The words: root, child, leaf, height", "Binary search trees", "Four ways to visit a tree", "Why balance matters", "Heaps and top k questions"],
  scenes: [
    {
      name: "Words", h2: "The tree and its words",
      simple: "Think of folders. One main folder at the top, with folders inside it, and folders inside those. There is exactly one path from the top to any file.",
      tech: "The top node is the **root**. A node below is a **child**, and the one above is its **parent**. A node with no children is a **leaf**. The **height** is the longest way down from the root. A **binary tree** has at most two children per node, left and right. Most tree questions are solved with **recursion**: solve the left side, solve the right side, combine the two answers.",
      say: "A tree is a connected structure with no cycles. I usually solve tree problems recursively: ask both subtrees, then combine the results.",
      draw: k => {
        const P = [[0, -260], [-210, -90], [210, -90], [-320, 90], [-110, 90], [320, 90]], E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]];
        return `${E.map(([a, b], i) => k.line('e' + i, P[a][0], P[a][1], P[b][0], P[b][1], k.C.ink, 5)).join('')}
        ${P.map((p, i) => k.node('n' + i, p[0], p[1], ['A', 'B', 'C', 'D', 'E', 'F'][i], 48, k.C.card, 40)).join('')}
        ${k.t('t1', 65, -285, 'root', 's34 st ct')}${k.t('t2', 275, -100, 'child of A', 's30 st ca')}${k.t('t3', -10, 180, 'D, E and F are leaves', 's34 cg')}
        ${k.line('hl', -440, -260, -440, 90, k.C.terra, 6)}${k.t('t4', -425, -75, 'height 2', 's28 st ct')}
        ${k.box('r', -330, 230, 660, 110, k.in(0, 275, 'answer(node) =', 's28 m') + k.in(0, 318, 'combine(answer(left), answer(right))', 's28 m'), k.C.lamber)}`;
      },
      anim: a => { a.pop('n0', 0.4); a.draw('e0 e1', 0.9, 0.5); a.pop('n1 n2', 1.3, 0.1); a.draw('e2 e3 e4', 1.8, 0.5); a.pop('n3 n4 n5', 2.2, 0.1); a.fin('t1', 3); a.fill('n0', 3, 'lterra'); a.fin('t2', 4); a.fill('n2', 4, 'lamber'); a.fin('t3', 5); a.fill('n3 n4 n5', 5, 'lgreen'); a.draw('hl', 6, 0.6); a.fin('t4', 6.4); a.pop('r', 7.4); }
    },
    {
      name: "BST", h2: "Binary search tree: smaller left, bigger right",
      simple: "At each crossing there is a sign: smaller numbers to the left, bigger ones to the right. To find 6 you follow the signs, and you skip half of the tree at each step.",
      tech: "In a **BST**, everything in the left subtree is smaller than the node and everything in the right subtree is bigger. Search, insert and delete take **O(h)**, where h is the height. In a balanced tree that is **O(log n)**. To check that a tree is a valid BST, pass down a **min and max range**. Comparing only with the direct children is a common mistake.",
      say: "In a BST I compare and go left or right, so search is O(h), which is O(log n) when the tree is balanced.",
      draw: k => {
        const P = { 8: [0, -240], 3: [-200, -90], 10: [200, -90], 1: [-300, 70], 6: [-100, 70], 14: [300, 70] }, E = [[8, 3], [8, 10], [3, 1], [3, 6], [10, 14]];
        return `${E.map(([a, b]) => k.line('e' + b, P[a][0], P[a][1], P[b][0], P[b][1], k.C.ink, 5)).join('')}
        ${Object.keys(P).map(v => k.node('n' + v, P[v][0], P[v][1], v, 48, k.C.card, 40)).join('')}
        ${k.t('h', -440, -300, 'find 6', 's46 st')}
        ${k.dot('d', 0, -320, k.C.terra, 18)}
        ${k.t('q1', 75, -250, '6 < 8, go left', 's30 st ca')}${k.t('q2', -130, -110, '6 > 3, go right', 's30 st ca')}${k.t('q3', -100, 165, 'found in 3 steps', 's34 cg')}
        ${k.pill('p1', -220, 245, 'left: smaller', k.C.lblue, 32)}${k.pill('p2', 220, 245, 'right: bigger', k.C.lamber, 32)}
        ${k.t('e', 0, 335, 'each step skips half of the tree', 's32')}`;
      },
      anim: a => {
        a.pop('n8 n3 n10 n1 n6 n14', 0.4, 0.12); a.draw('e3 e10 e1 e6 e14', 0.8, 0.8); a.fin('h', 2);
        a.fly('d', [[-330, -320], [0, -310]], 2.4, 0.5, true); a.fill('n8', 3, 'focus'); a.fin('q1', 3.2); a.dim('n10 n14 e10 e14', 3.8, 0.25);
        a.fly('d', [[0, -310], [-200, -160]], 4.2, 0.6, true); a.fill('n3', 4.8, 'focus'); a.fin('q2', 5); a.dim('n1 e1', 5.6, 0.25);
        a.fly('d', [[-200, -160], [-100, 0]], 6, 0.6, true); a.fill('n6', 6.6, 'lgreen'); a.bump('n6', 6.7, 1.25); a.fin('q3', 6.9); a.pop('p1', 7.8); a.pop('p2', 8.2); a.fin('e', 9);
      }
    },
    {
      name: "Depth first", h2: "Depth-first: three orders",
      simple: "You visit a house with rooms. The only question is when you write down the room's name: when you enter it, between the left and right rooms, or when you leave.",
      tech: "**Preorder** is node, left, right: good for copying a tree. **Inorder** is left, node, right: in a BST this gives **sorted order**. **Postorder** is left, right, node: good when you need the children's answers first, such as height or deleting. All of them take O(n) time and O(h) memory for the call stack. You can also use your own stack instead of recursion.",
      say: "Inorder on a BST gives sorted output. I choose postorder when a node needs the results of its children first.",
      draw: k => {
        const P = { 4: [0, -270], 2: [-160, -140], 6: [160, -140], 1: [-240, -10], 3: [-80, -10], 5: [80, -10], 7: [240, -10] }, E = [[4, 2], [4, 6], [2, 1], [2, 3], [6, 5], [6, 7]];
        const row = (id, y, name, l, f) => k.t(id + 't', -430, y + 42, name, 's30 st') + k.cells(id, l, -150, y, 78, { h: 64, fs: 34, fill: f });
        return `${E.map(([a, b]) => k.line('e' + b, P[a][0], P[a][1], P[b][0], P[b][1], k.C.ink, 5)).join('')}
        ${Object.keys(P).map(v => k.node('n' + v, P[v][0], P[v][1], v, 42, k.C.card, 36)).join('')}
        ${row('i', 80, 'inorder', [1, 2, 3, 4, 5, 6, 7], k.C.lgreen)}${row('p', 160, 'preorder', [4, 2, 1, 3, 6, 5, 7], k.C.lamber)}${row('q', 240, 'postorder', [1, 3, 2, 5, 7, 6, 4], k.C.lblue)}
        ${k.t('e', 0, 355, 'inorder of a search tree is sorted', 's32 cg')}`;
      },
      anim: a => {
        a.pop('n4 n2 n6 n1 n3 n5 n7', 0.4, 0.08); a.draw('e2 e6 e1 e3 e5 e7', 0.7, 0.7); a.fin('it', 1.8);
        [1, 2, 3, 4, 5, 6, 7].forEach((v, i) => { const t = 2.1 + i * 0.5; a.fill('n' + v, t, 'lgreen'); a.bump('n' + v, t, 1.2); a.pop('i_' + i, t + 0.15); });
        a.fin('pt', 6); a.pop('p_*', 6.2, 0.1); [4, 2, 1, 3, 6, 5, 7].forEach((v, i) => a.fill('n' + v, 6.2 + i * 0.22, 'lamber'));
        a.fin('qt', 8.2); a.pop('q_*', 8.4, 0.1); [1, 3, 2, 5, 7, 6, 4].forEach((v, i) => a.fill('n' + v, 8.4 + i * 0.22, 'lblue')); a.fin('e', 10.3);
      }
    },
    {
      name: "By level", h2: "Breadth-first: floor by floor",
      simple: "Clean a building one floor at a time. You finish the whole floor before you take the stairs down. A list keeps the rooms you still have to visit.",
      tech: "**BFS** uses a **queue**. Take a node from the front, visit it, and add its children at the back. To get each level separately, read the queue's size first and take exactly that many nodes. Use it for level order, the right side view, and the minimum depth, because the first leaf you reach is the closest one. The memory needed is the **widest level**.",
      say: "For level order I use a queue and process it level by level, using the queue's size at the start of each level.",
      draw: k => {
        const P = [[0, -250], [-180, -110], [180, -110], [-260, 30], [-100, 30], [260, 30]], E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]];
        return `${[-250, -110, 30].map((y, i) => `<g id="s${k.i}_l${i}" opacity="0"><rect x="-430" y="${y - 60}" width="860" height="120" rx="26" fill="${[k.C.lterra, k.C.lamber, k.C.lgreen][i]}"/></g>`).join('')}
        ${E.map(([a, b], i) => k.line('e' + i, P[a][0], P[a][1], P[b][0], P[b][1], k.C.ink, 5)).join('')}
        ${P.map((p, i) => k.node('n' + i, p[0], p[1], ['A', 'B', 'C', 'D', 'E', 'F'][i], 44, k.C.card, 38)).join('')}
        ${k.t('q', -430, 175, 'queue', 's30 st')}${k.path('qb', 'M-310,130 H420 M-310,215 H420', k.C.ink, 5)}
        ${['A', 'B', 'C', 'D', 'E', 'F'].map((s, i) => k.node('q' + i, -260 + (i === 0 ? 0 : i < 3 ? (i - 1) * 90 : (i - 3) * 90), 172, s, 34, k.C.amber, 30)).join('')}
        ${k.t('o', 0, 290, 'A   |   B  C   |   D  E  F', 's40')}${k.t('e', 0, 350, 'first in, first out keeps the levels in order', 's28 cd')}`;
      },
      anim: a => {
        a.pop('n0 n1 n2 n3 n4 n5', 0.4, 0.08); a.draw('e0 e1 e2 e3 e4', 0.7, 0.7); a.fin('q', 1.6); a.draw('qb', 1.7, 0.6); a.pop('q0', 2.4);
        a.fin('l0', 3.2); a.fill('n0', 3.2, 'focus'); a.out('q0', 3.4); a.pop('q1', 3.8); a.pop('q2', 4.1);
        a.fin('l1', 5); a.fill('n1', 5, 'amber'); a.out('q1', 5.1); a.fill('n2', 5.6, 'amber'); a.out('q2', 5.7); a.pop('q3 q4 q5', 5.9, 0.15);
        a.fin('l2', 7.1); a.fill('n3', 7.1, 'lblue'); a.fill('n4', 7.4, 'lblue'); a.fill('n5', 7.7, 'lblue'); a.fin('o', 8.3); a.fin('e', 9);
      }
    },
    {
      name: "Balance", h2: "Balance: a tree can become a stick",
      simple: "Add 1, 2, 3, 4, 5 in this order. Each number goes right, right, right. Your tree is now just a line, and searching is slow again.",
      tech: "Sorted input makes a plain BST with height n, so search drops to **O(n)**. **Self-balancing trees** (red-black, AVL) do small **rotations** after inserts, which keeps the height near log n. Java's `TreeMap` uses a red-black tree. Databases use **B-trees**: each node holds many keys, so millions of rows need only 3 or 4 levels, which means few disk reads.",
      say: "A plain BST can degrade to O(n) on sorted input. Red-black and AVL trees rotate to stay balanced, and databases use wide B-trees to reduce disk reads.",
      draw: k => {
        const A = [[-400, -260], [-330, -170], [-260, -80], [-190, 10], [-120, 100]], B = { 2: [240, -200], 1: [120, -60], 4: [360, -60], 3: [280, 80], 5: [430, 80] }, E = [[2, 1], [2, 4], [4, 3], [4, 5]];
        return `${[0, 1, 2, 3].map(i => k.line('a' + i, A[i][0], A[i][1], A[i + 1][0], A[i + 1][1], k.C.ink, 5)).join('')}${A.map((p, i) => k.node('n' + i, p[0], p[1], i + 1, 40, k.C.lterra, 34)).join('')}
        ${E.map(([x, y]) => k.line('b' + y, B[x][0], B[x][1], B[y][0], B[y][1], k.C.ink, 5)).join('')}${Object.keys(B).map(v => k.node('m' + v, B[v][0], B[v][1], v, 40, k.C.lgreen, 34)).join('')}
        ${k.arrow('r', -90, -110, 50, -110, k.C.focusD, 8, 28)}${k.t('rt', -20, -135, 'rotate', 's30 ca')}
        ${k.pill('p1', -260, 200, '5 steps: O(n)', k.C.lterra, 32)}${k.pill('p2', 270, 200, '3 steps: O(log n)', k.C.lgreen, 32)}
        ${k.t('e', 0, 290, '1 million items: 1,000,000 steps or 20 steps', 's32')}${k.t('e2', 0, 345, 'databases use wide B-trees: 3 or 4 levels', 's28 cd')}`;
      },
      anim: a => {
        for (let i = 0; i < 5; i++) { a.pop('n' + i, 0.4 + i * 0.5); if (i) a.draw('a' + (i - 1), 0.4 + i * 0.5, 0.3); } a.pop('p1', 3.4); a.shake('p1', 3.9);
        a.arr('r', 4.6); a.fin('rt', 4.8); a.pop('m2', 5.4); a.draw('b1 b4', 5.7, 0.4); a.pop('m1 m4', 6, 0.1); a.draw('b3 b5', 6.4, 0.4); a.pop('m3 m5', 6.7, 0.1); a.pop('p2', 7.5); a.fin('e', 8.3); a.fin('e2', 9.1);
      }
    },
    {
      name: "Heap", h2: "Heap: the most important one is on top",
      simple: "In a hospital, the most serious patient goes first, not the one who came first. A heap always keeps that patient at the top, without sorting everyone.",
      tech: "In a **min-heap** every parent is smaller than its children, so the smallest item is at the root. Reading it is O(1), and inserting or removing takes **O(log n)**: the item swaps **up** or **down** until the rule holds. It is stored in a plain array: the children of i are at 2i + 1 and 2i + 2. For the **k largest** items, keep a **min-heap of size k**. JavaScript has no built-in heap, so be ready to write one or explain it.",
      say: "A heap gives the minimum in O(1) and updates in O(log n). For the k largest elements I keep a min-heap of size k, which is O(n log k).",
      draw: k => {
        const P = [[0, -270], [-170, -130], [170, -130], [-255, 20], [-85, 20], [85, 20]], V = [2, 5, 4, 9, 7, 1];
        return `${[[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]].map(([a, b], i) => k.line('e' + i, P[a][0], P[a][1], P[b][0], P[b][1], k.C.ink, 5)).join('')}
        ${P.map((p, i) => k.node('n' + i, p[0], p[1], V[i], 46, i === 5 ? k.C.amber : k.C.card, 40)).join('')}
        ${k.t('i', 180, 30, 'insert 1', 's34 st ca')}${k.t('s1', 250, -60, '1 < 4, swap', 's30 st ct')}${k.t('s2', 130, -230, '1 < 2, swap', 's30 st ct')}${k.t('s3', -70, -290, 'smallest is on top', 's30 en cg')}
        ${k.cells('a', [1, 5, 2, 9, 7, 4], -270, 110, 90, { h: 76, fs: 38, idx: true, fill: k.C.lamber })}
        ${k.t('f', 0, 260, 'children of i: 2i + 1 and 2i + 2', 's32 m')}
        ${k.pill('p1', -230, 325, 'read the top: O(1)', k.C.lgreen, 28)}${k.pill('p2', 200, 325, 'insert or remove: O(log n)', k.C.lblue, 28)}`;
      },
      anim: a => {
        a.pop('n0 n1 n2 n3 n4', 0.4, 0.1); a.draw('e0 e1 e2 e3', 0.8, 0.6); a.fin('i', 2); a.draw('e4', 2.1, 0.3); a.pop('n5', 2.3);
        a.fin('s1', 3.3); a.mv('n5', 3.9, 85, -150, 0.7); a.mv('n2', 3.9, -85, 150, 0.7); a.fin('s2', 5); a.mv('n5', 5.6, -85, -290, 0.7); a.mv('n0', 5.6, 170, 140, 0.7); a.fill('n5', 6.4, 'lgreen'); a.fin('s3', 6.6);
        a.pop('a_*', 7.4, 0.08); a.fin('f', 8.3); a.pop('p1', 9); a.pop('p2', 9.4);
      }
    }
  ],
  qa: [
    ["Which traversal of a BST is sorted?", "Inorder: left, node, right."],
    ["How do you check that a tree is a BST?", "Pass down a min and max limit, and make sure each node is inside its range."],
    ["When does BST search become O(n)?", "When the tree is not balanced, for example after inserting sorted data."],
    ["k largest numbers: which heap?", "A min-heap of size k. Its top is the weakest of the best k."],
    ["Queue or stack for level order?", "A queue."]
  ]
});

(function () {
  /* one small city map used by most scenes */
  const P = { A: [-340, -120], B: [-130, -250], C: [-130, 10], D: [110, -250], E: [110, 10], F: [330, -120] };
  const E = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'F'], ['C', 'D']];
  const edges = k => E.map(([a, b]) => k.line(a + b, P[a][0], P[a][1], P[b][0], P[b][1], k.C.ink, 5)).join('');
  const nodes = k => Object.keys(P).map(n => k.node('n' + n, P[n][0], P[n][1], n, 46, k.C.card, 38)).join('');
  const intro = a => { a.draw('AB AC BD CE DF EF CD', 0.4, 0.8); a.pop('nA nB nC nD nE nF', 0.6, 0.08); };

  BE.chapter({
    n: 6, title: "Graphs: things and connections", lines: ["Graphs: things", "and connections"],
    topics: [["nodes and edges", "adjacency list"], ["BFS", "DFS", "topological sort", "Dijkstra"]],
    example: "Running example: a small city with six places",
  blurb: "Adjacency lists, BFS, DFS, topological sort, Dijkstra, and how to pick one.", lesson: "graph-basics",
  covers: "adjacency list, BFS, DFS, topological sort with Kahn's algorithm, Dijkstra, union find, choosing the algorithm",
    intro: "Maps, friends, web links, course prerequisites and network cables are all graphs. Once you see the graph inside a question, a few algorithms solve most of it.",
    points: ["How to store a graph", "BFS for the fewest steps", "DFS for exploring everything", "Ordering tasks that depend on each other", "Dijkstra for the cheapest road"],
    scenes: [
      {
        name: "Store it", h2: "What a graph is, and how to store it",
        simple: "Places are dots and roads are lines. To store the map, write a list for each place: who are its neighbours?",
        tech: "A graph has **vertices** (nodes, V) and **edges** (E). Edges can be **directed** (one way) or undirected, and **weighted** (with a cost) or not. The **adjacency list** keeps the neighbours of each node. It uses O(V + E) memory and suits most problems. An **adjacency matrix** is a V × V table: it answers \"is there an edge?\" in O(1), but needs O(V²) memory. A grid is also a graph: each cell is joined to its neighbours.",
        say: "I store the graph as an adjacency list, because most graphs are sparse, and it uses O(V + E) memory.",
        draw: k => `${edges(k)}${nodes(k)}
          ${k.t('v', -340, -270, 'node', 's30 ct')}${k.t('e', 225, -245, 'edge', 's30 st ca')}
          ${k.code('c', -390, 110, ['A: [B, C]', 'B: [A, D]', 'C: [A, E, D]'], 370, 28)}${k.code('c2', 20, 110, ['D: [B, F, C]', 'E: [C, F]', 'F: [D, E]'], 370, 28)}
          ${k.t('t', 0, 330, 'adjacency list: each node knows its neighbours', 's32 cg')}`,
        anim: a => { intro(a); a.fin('v', 2); a.fill('nA', 2, 'lterra'); a.fin('e', 2.6); a.flash('nD nF', 2.7, 'focusD'); a.pop('c', 3.6); a.pop('c2', 4);
          [['A', 'nB nC', 'c', 0], ['B', 'nA nD', 'c', 1], ['C', 'nA nE nD', 'c', 2], ['F', 'nD nE', 'c2', 2]].forEach(([n, l, c, r], i) => { const t = 4.8 + i * 1.1; a.hl(c, r, t, 28); a.fill('n' + n, t, 'amber'); a.fill(l, t + 0.3, 'lgreen'); a.fill('n' + n + ' ' + l, t + 0.85, 'card'); }); a.fin('t', 9.6); }
      },
      {
        name: "BFS", h2: "BFS: the fewest steps",
        simple: "Drop a stone in water. The ring reaches near places first, then places farther away. So the first time it touches a place is the shortest way there.",
        tech: "**Breadth-first search** uses a **queue**. Start with the source, mark it as visited, and add its unvisited neighbours. All nodes at distance 1 come before those at distance 2. So BFS gives the **shortest path when every edge costs the same**. It takes **O(V + E)**. Mark a node as visited **when you add it** to the queue, not when you take it out, or it can be added many times.",
        say: "For fewest edges in an unweighted graph I use BFS with a queue and a visited set. It is O(V + E).",
        draw: k => `${edges(k)}<circle id="s${k.i}_w" cx="-340" cy="-120" r="10" fill="none" stroke="${k.C.blue}" stroke-width="7" opacity="0"/>${nodes(k)}
          ${k.pill('d0', -340, -45, '0', k.C.card, 28)}${k.pill('dB', -130, -325, '1', k.C.card, 28)}${k.pill('dC', -130, 88, '1', k.C.card, 28)}${k.pill('dD', 110, -325, '2', k.C.card, 28)}${k.pill('dE', 110, 88, '2', k.C.card, 28)}${k.pill('dF', 330, -45, '3', k.C.lgreen, 28)}
          ${k.t('q', -430, 190, 'queue', 's30 st')}${k.path('qb', 'M-310,145 H420 M-310,230 H420', k.C.ink, 5)}
          ${['A', 'B', 'C', 'D', 'E', 'F'].map((s, i) => k.node('q' + s, -260 + i * 110, 187, s, 35, k.C.amber, 30)).join('')}
          ${k.t('t', 0, 325, 'A to F: 3 steps is the shortest', 's36 cg')}`,
        anim: a => { intro(a); a.fin('q', 1.6); a.draw('qb', 1.6, 0.5); a.pop('qA d0', 2.2); a.fill('nA', 2.2, 'lblue');
          a.dim('qA', 3.2, 0.25); a.fill('nB nC', 3.6, 'lamber'); a.pop('dB dC', 3.6); a.pop('qB qC', 3.7, 0.15);
          a.dim('qB qC', 5, 0.25); a.fill('nD nE', 5.4, 'focus'); a.pop('dD dE', 5.4); a.pop('qD qE', 5.5, 0.15);
          a.dim('qD qE', 6.8, 0.25); a.fill('nF', 7.2, 'lgreen'); a.pop('dF qF', 7.2); a.bump('nF', 7.4, 1.25); a.fin('t', 8.2); }
      },
      {
        name: "DFS", h2: "DFS: go deep, then come back",
        simple: "You are in a maze. You follow one path until the end. If it is a dead end, you walk back to the last crossing and try another way.",
        tech: "**Depth-first search** uses recursion or a **stack**. It is also O(V + E). Use it to check **connectivity**, count islands, find **cycles**, and list all paths. It does **not** promise the shortest path. In a directed graph, a cycle exists if you reach a node that is still on the current path, so keep three states: new, in progress, done. Very deep graphs can overflow the call stack, so use your own stack there.",
        say: "I use DFS for connected components, cycles and all paths. For the shortest path in an unweighted graph I use BFS.",
        draw: k => `${edges(k)}${nodes(k)}${k.dot('d', -340, -120, k.C.terra, 20)}
          ${k.t('s', -430, 190, 'path', 's30 st')}${['A', 'B', 'D', 'F', 'E', 'C'].map((s, i) => k.node('p' + i, -290 + i * 115, 183, s, 38, k.C.lterra, 32)).join('')}
          ${k.t('t', 0, 275, 'dead end at C, so walk back', 's32 ct')}
          ${k.pill('p1', -230, 340, 'BFS: fewest steps', k.C.lblue, 28)}${k.pill('p2', 220, 340, 'DFS: explore everything', k.C.lterra, 28)}`,
        anim: a => { intro(a); a.fin('s', 1.7); const o = ['A', 'B', 'D', 'F', 'E', 'C'];
          o.forEach((n, i) => { const t = 2 + i * 0.9; if (i) a.fly('d', [P[o[i - 1]], P[n]], t - 0.55, 0.55, true); a.fill('n' + n, t, 'lterra'); a.pop('p' + i, t); });
          a.fin('t', 7.4); [5, 4, 3, 2, 1].forEach((x, i) => { a.fly('d', [P[o[x]], P[o[x - 1]]], 7.8 + i * 0.32, 0.3, true); a.dim('p' + x, 7.8 + i * 0.32, 0.25); }); a.pop('p1', 9.8); a.pop('p2', 10.2); }
      },
      {
        name: "Order", h2: "Topological sort: what comes first?",
        simple: "Socks before shoes, shirt before tie. Start with things that need nothing before them. After you do them, new things become free.",
        tech: "It works on a **directed graph without cycles** (a DAG). **Kahn's algorithm**: count the arrows coming into each node. Put all nodes with 0 in a queue. Take one, add it to the answer, and lower the count of its neighbours. When a count reaches 0, add that node. If some nodes are left at the end, there is a **cycle** and no valid order exists. It is O(V + E). Build tools and package managers use it.",
        say: "Dependencies mean topological sort. I use Kahn's algorithm with in-degree counts, and leftover nodes mean there is a cycle.",
        draw: k => {
          const Q = { HTML: [-330, -230], CSS: [-330, -20], JS: [-60, -230], React: [180, -130], App: [350, 40] };
          return `${k.arrow('a1', -245, -230, -125, -230)}${k.arrow('a2', 5, -215, 105, -160)}${k.arrow('a3', -255, -20, 280, 35)}${k.arrow('a4', 225, -90, 315, -5)}
          ${Object.keys(Q).map(n => k.pill('p' + n, Q[n][0], Q[n][1], n, k.C.card, 36)).join('')}
          ${k.t('c1', -330, -285, '0 before it', 's24 cg')}${k.t('c2', -330, 45, '0 before it', 's24 cg')}${k.t('c3', -60, -285, '1 before it', 's24 ct')}${k.t('c4', 180, -185, '1 before it', 's24 ct')}${k.t('c5', 350, 108, '2 before it', 's24 ct')}
          ${k.t('o', -440, 215, 'order', 's30 st')}${['HTML', 'CSS', 'JS', 'React', 'App'].map((n, i) => k.pill('o' + i, [-290, -150, -30, 115, 270][i], 205, n, k.C.lgreen, 34)).join('')}
          ${k.t('e', 0, 320, 'nodes left over? then there is a cycle', 's32 ct')}`; },
        anim: a => { a.pop('pHTML pCSS pJS pReact pApp', 0.4, 0.1); a.arr('a1 a2 a3 a4', 1.2); a.fin('c1 c2 c3 c4 c5', 2.2); a.fin('o', 3);
          a.fill('pHTML', 3.4, 'lgreen'); a.pop('o0', 3.6); a.dim('a1', 3.9, 0.2); a.dim('c3', 4, 0.2);
          a.fill('pCSS', 4.7, 'lgreen'); a.pop('o1', 4.9); a.dim('a3', 5.2, 0.2);
          a.fill('pJS', 6, 'lgreen'); a.pop('o2', 6.2); a.dim('a2 c4', 6.5, 0.2);
          a.fill('pReact', 7.3, 'lgreen'); a.pop('o3', 7.5); a.dim('a4 c5', 7.8, 0.2);
          a.fill('pApp', 8.6, 'lgreen'); a.pop('o4', 8.8); a.fin('e', 9.8); }
      },
      {
        name: "Dijkstra", h2: "Dijkstra: the cheapest road",
        simple: "Roads have different lengths. Always go next to the closest place you have not finished yet. When you find a shorter way to some place, write the better number.",
        tech: "**Dijkstra** keeps the best known distance to every node and a **min-heap**. Take the closest unfinished node, and **relax** its edges: if going through it is shorter, update the neighbour. With a binary heap it takes **O((V + E) log V)**. It needs **non-negative weights**. With negative edges use **Bellman-Ford**, and if every edge costs the same, plain BFS is enough. Maps use A*, which is Dijkstra plus a guess of the direction.",
        say: "For non-negative weights I use Dijkstra with a min-heap. I always expand the nearest unfinished node and relax its edges.",
        draw: k => {
          const G = { A: [-350, -90], B: [-60, -240], C: [-60, 60], D: [250, -90] };
          return `${k.line('ab', ...G.A, ...G.B, k.C.ink, 5)}${k.line('ac', ...G.A, ...G.C, k.C.ink, 5)}${k.line('cb', ...G.C, ...G.B, k.C.ink, 5)}${k.line('bd', ...G.B, ...G.D, k.C.ink, 5)}${k.line('cd', ...G.C, ...G.D, k.C.ink, 5)}
          ${k.path('best', 'M-350,-90 L-60,60 L-60,-240 L250,-90', k.C.green, 12)}
          ${Object.keys(G).map(n => k.node('n' + n, ...G[n], n, 48, k.C.card, 40)).join('')}
          ${k.pill('w1', -215, -185, '4', k.C.card, 30)}${k.pill('w2', -215, 5, '1', k.C.card, 30)}${k.pill('w3', -60, -90, '2', k.C.card, 30)}${k.pill('w4', 110, -190, '1', k.C.card, 30)}${k.pill('w5', 110, 10, '6', k.C.card, 30)}
          ${k.t('tA', -350, 0, '0', 's40 cg')}${k.seq('tB', 45, -270, ['4', '3'], 's40 ct')}${k.t('tC', -60, 160, '1', 's40 ct')}${k.seq('tD', 345, -78, ['7', '4'], 's40 ct')}
          ${k.seq('m', 0, 235, ['A is done: B = 4, C = 1', 'C is closest: B through C = 1 + 2 = 3', 'B is next: D through B = 3 + 1 = 4'], 's34')}
          ${k.pill('p', 0, 320, 'A, C, B, D costs 4', k.C.lgreen, 38)}`; },
        anim: a => { a.draw('ab ac cb bd cd', 0.4, 0.7); a.pop('nA nB nC nD', 0.6, 0.1); a.pop('w1 w2 w3 w4 w5', 1.3, 0.08);
          a.fin('tA', 2.4); a.fill('nA', 2.4, 'lgreen'); a.seq('m', 0, 2.8); a.seq('tB', 0, 3.2); a.fin('tC', 3.2);
          a.seq('m', 1, 4.8); a.fill('nC', 4.8, 'lgreen'); a.flash('w3', 5.2, 'green'); a.seq('tB', 1, 5.8); a.bump('tB_1', 5.9, 1.4); a.seq('tD', 0, 6);
          a.seq('m', 2, 7.3); a.fill('nB', 7.3, 'lgreen'); a.flash('w4', 7.7, 'green'); a.seq('tD', 1, 8.2); a.bump('tD_1', 8.3, 1.4);
          a.draw('best', 9.2, 1); a.fill('nD', 10, 'lgreen'); a.pop('p', 10.2); }
      },
      {
        name: "Which one", h2: "Which algorithm do I need?",
        simple: "Listen for the clue words in the question. They almost always tell you which tool to take out of the box.",
        tech: "\"Fewest steps\" is **BFS**. \"Cheapest\" or \"fastest\" with weights is **Dijkstra**. \"Before\" or \"depends on\" is **topological sort**. \"How many groups or islands\" is **DFS** or **union find**. **Union find** gives each group one leader, so \"are these two connected?\" is almost O(1), even while you add edges. \"Connect all places with the least cable\" is a **minimum spanning tree** (Kruskal or Prim).",
        say: "I first say what the nodes and edges are, then whether edges are directed or weighted. That choice almost picks the algorithm for me.",
        draw: k => [['fewest steps', 'BFS', k.C.lblue], ['cheapest path', 'Dijkstra', k.C.lgreen], ['this before that', 'topological sort', k.C.lamber], ['how many groups', 'DFS or union find', k.C.lterra], ['join all, least cost', 'spanning tree', k.C.lpurple]].map(([q, s, c], i) => k.pill('q' + i, -235, -270 + i * 115, q, k.C.card, 34) + k.arrow('a' + i, -30, -270 + i * 115, 60, -270 + i * 115) + k.pill('s' + i, 250, -270 + i * 115, s, c, 34)).join('') + k.t('e', 0, 320, 'first ask: what are my nodes and edges?', 's36 cg'),
        anim: a => { for (let i = 0; i < 5; i++) { a.pop('q' + i, 0.5 + i * 1.4); a.arr('a' + i, 1 + i * 1.4, 0.4); a.pop('s' + i, 1.4 + i * 1.4); } a.fin('e', 8.2); }
      }
    ],
    qa: [
      ["BFS or DFS for the fewest steps?", "BFS, when every edge costs the same."],
      ["When should you mark a node as visited in BFS?", "When you add it to the queue, so it is not added twice."],
      ["What breaks Dijkstra?", "Negative edge weights. Use Bellman-Ford."],
      ["How does Kahn's algorithm show a cycle?", "Some nodes are never processed, because their count never reaches 0."],
      ["A grid of land and water: what is the graph?", "Each cell is a node, and neighbouring cells are joined by edges."]
    ]
  });
})();

BE.chapter({
  n: 7, title: "Searching and sorting", lines: ["Searching", "and sorting"],
  topics: [["binary search", "search the answer"], ["bubble sort", "merge sort", "quick sort"]],
  example: "Running example: exam marks on paper cards",
  blurb: "Binary search, searching for an answer, bubble, merge and quick sort.", lesson: "sorting",
  covers: "binary search, binary search on the answer, bubble sort, merge sort, quick sort and quickselect, stability",
  intro: "Sorted data is easier for everything: searching, finding pairs, removing duplicates. You will rarely write a sort at work, but interviews use these to see how you think.",
  points: ["Binary search and its borders", "Searching for an answer, not a value", "Why bubble sort is slow", "Merge sort: split, sort, join", "Quick sort: choose a pivot"],
  scenes: [
    {
      name: "Binary search", h2: "Binary search: open the middle",
      simple: "To find a word in a dictionary, you open it in the middle. If your word comes later, you forget the left half. Then you open the middle of what is left.",
      tech: "Keep `left` and `right`. Look at the middle: `mid = left + Math.floor((right - left) / 2)`. If the value is too small, `left = mid + 1`. If it is too big, `right = mid - 1`. Stop when `left > right`. It is **O(log n)** and needs **sorted** data. Most bugs are at the borders: use `<=` with `mid - 1` and `mid + 1`, and test with one and two items.",
      say: "I halve the sorted range each time, so it is O(log n). I am careful with the loop condition and the mid plus or minus one, because off-by-one errors are the usual bug.",
      draw: k => `
        ${k.t('h', 0, -310, 'find 23', 's46')}
        ${k.cells('a', [2, 5, 8, 12, 16, 23, 38], -420, -210, 120, { h: 105, fs: 40, idx: true })}
        ${k.ptr('l', -360, -65, 'left', false, k.C.green)}${k.ptr('r', 360, -65, 'right', false, k.C.terra)}${k.ptr('m', 0, -218, '', true, k.C.amber)}
        ${k.seq('s', 0, 90, ['middle is 12: too small', 'middle is 23: found!'], 's40')}
        ${k.t('x', 0, 145, 'forget the left half', 's30 ca')}
        ${k.code('c', -330, 180, ['if (arr[mid] < target) left = mid + 1;', 'else right = mid - 1;'], 660, 26)}
        ${k.t('e', 0, 345, '7 items: 3 looks at most', 's34 cg')}`,
      anim: a => { a.fin('h', 0.4); a.pop('a_*', 0.7, 0.08); a.fin('l r', 1.6); a.fin('m', 2.4); a.fill('a_3', 2.5, 'amber'); a.seq('s', 0, 2.9); a.pop('c', 3.8); a.hl('c', 0, 4.4, 26); a.fin('x', 4.8); a.dim('a_0 a_1 a_2 a_3', 5, 0.25); a.mv('l', 5.2, 480, 0, 0.7);
        a.mv('m', 6.6, 240, 0, 0.6); a.seq('s', 1, 7.3); a.out('x', 7.3); a.fill('a_5', 7.3, 'lgreen'); a.bump('a_5', 7.4, 1.2); a.fin('e', 8.4); }
    },
    {
      name: "Search the answer", h2: "Binary search on the answer",
      simple: "How fast must you eat to finish all bananas in 8 hours? Try a speed. If it is enough, try slower. If not, go faster. All slow speeds fail, and all fast ones work, so there is one border to find.",
      tech: "You do not need an array. You need a **yes or no question that changes only once**: no, no, no, yes, yes, yes. Write a function `canFinish(speed)`, and binary search for the first yes. Total time is O(n log range). The same idea solves ship capacity, splitting an array into k parts, and square root. Clue words: **minimum possible maximum**, or \"the smallest X so that ...\".",
      say: "The condition is monotonic: once a speed works, every higher speed works. So I binary search for the first value where the check returns true.",
      draw: k => `
        ${k.t('h', 0, -310, 'smallest speed that finishes in time', 's36')}
        ${k.cells('a', [1, 2, 3, 4, 5, 6, 7, 8], -440, -220, 110, { h: 100, fs: 42 })}
        ${[0, 1, 2].map(i => k.no('x' + i, -385 + i * 110, -75, 24)).join('')}${[3, 4, 5, 6, 7].map(i => k.ok('y' + i, -385 + i * 110, -75, 24)).join('')}
        ${k.line('b', -110, -240, -110, -30, k.C.terra, 8, false)}${k.t('bt', -110, 15, 'the border', 's30 ct')}
        ${k.seq('s', 0, 105, ['try 4: works, go slower', 'try 2: too slow, go faster', 'try 3: too slow'], 's40')}
        ${k.t('r', 0, 175, 'answer: 4', 's46 cg')}
        ${k.box('f', -340, 215, 680, 100, k.in(0, 255, 'no  no  no  yes  yes  yes', 's34 m') + k.in(0, 293, 'changes only once? binary search works', 's26 cd'), k.C.lamber)}
        ${k.t('e', 0, 365, 'clue: "the smallest value so that..."', 's28 cd')}`,
      anim: a => { a.fin('h', 0.4); a.pop('a_*', 0.7, 0.07); a.seq('s', 0, 2); a.fill('a_3', 2, 'amber'); a.pop('y3', 2.6); a.pop('y4 y5 y6 y7', 3.1, 0.1); a.fill('a_4 a_5 a_6 a_7', 3.1, 'lgreen');
        a.seq('s', 1, 4.3); a.fill('a_1', 4.3, 'amber'); a.pop('x1', 4.9); a.pop('x0', 5.2); a.fill('a_0 a_1', 5.2, 'lterra'); a.seq('s', 2, 6.2); a.fill('a_2', 6.2, 'amber'); a.pop('x2', 6.7); a.fill('a_2', 7, 'lterra'); a.draw('b', 7.4, 0.5); a.fin('bt', 7.8); a.fill('a_3', 8, 'lgreen'); a.fin('r', 8.2); a.pop('f', 9); a.fin('e', 9.8); }
    },
    {
      name: "Bubble sort", h2: "Bubble sort: simple and slow",
      simple: "Walk along the line of children and swap two neighbours if the taller one is in front. After one walk, the tallest is at the end. Then walk again, and again.",
      tech: "Each pass moves the biggest remaining item to its place. With n passes over n items it is **O(n²)**. If a pass makes no swap, the list is sorted, so you can stop early: **O(n)** for data that is already sorted. It is **stable** (equal items keep their order) and uses O(1) memory. **Insertion sort** is also O(n²), but it is really used for small or nearly sorted lists, even inside fast library sorts.",
      say: "Bubble sort is O(n squared), so I would not use it in practice. It is useful for explaining swaps, stability and the early exit.",
      draw: k => {
        const V = [5, 3, 8, 2, 6];
        return `${k.t('h', 0, -330, 'swap neighbours in the wrong order', 's34')}
        ${V.map((v, i) => `<g id="s${k.i}_b${i}" class="pp" opacity="0"><rect class="bx" x="${-300 + i * 125}" y="${60 - v * 38}" width="100" height="${v * 38}" rx="10" fill="${k.C.lamber}" stroke="${k.C.ink}" stroke-width="4"/>${k.in(-250 + i * 125, 105, v, 's40')}</g>`).join('')}
        ${k.seq('p', 0, 190, ['pass 1', 'pass 2', 'pass 3'], 's40 ca')}
        ${k.pill('c1', -210, 270, '5 items: about 10 checks', k.C.lamber, 28)}${k.pill('c2', 215, 270, '5,000 items: 12 million', k.C.lterra, 28)}
        ${k.t('e', 0, 355, 'nested loops: O(n²)', 's36 ct')}`; },
      anim: a => {
        const V = [5, 3, 8, 2, 6], pos = [0, 1, 2, 3, 4], X = [0, 0, 0, 0, 0]; let t = 1.8;
        a.fin('h', 0.4); a.pop('b0 b1 b2 b3 b4', 0.7, 0.1);
        for (let p = 0; p < 3; p++) { a.seq('p', p, t); t += 0.2; for (let i = 0; i < 4 - p; i++) { const x = pos[i], y = pos[i + 1]; a.fill('b' + x + ' b' + y, t, 'focus'); if (V[x] > V[y]) { X[x] += 125; X[y] -= 125; a.mv('b' + x, t + 0.15, X[x], 0, 0.35); a.mv('b' + y, t + 0.15, X[y], 0, 0.35); pos[i] = y; pos[i + 1] = x; } a.fill('b' + x + ' b' + y, t + 0.45, 'lamber'); t += 0.65; } a.fill('b' + pos[4 - p], t, 'lgreen'); t += 0.15; }
        a.fill('b' + pos[0] + ' b' + pos[1], t, 'lgreen'); a.pop('c1', t + 0.5); a.pop('c2', t + 1); a.fin('e', t + 1.6);
      }
    },
    {
      name: "Merge sort", h2: "Merge sort: split, sort, join",
      simple: "Give half of the cards to a friend. Each of you sorts a small pile. Then put the two sorted piles together by always taking the smaller top card.",
      tech: "**Divide and conquer**: split in half until one item is left, then **merge** two sorted halves with two pointers. There are log n levels, and each level does O(n) work, so it is **O(n log n) in every case**. It is stable, but needs **O(n)** extra memory. It is good for linked lists and for files too big for memory (external sort). The merge step is a question of its own: merge two sorted arrays.",
      say: "Merge sort is always O(n log n): log n levels with n work each. It is stable, and the price is O(n) extra memory.",
      draw: k => `
        ${k.cells('a', [6, 2, 9, 4], -200, -340, 100, { h: 80, fs: 38 })}
        ${k.cells('b', [6, 2], -330, -210, 100, { h: 80, fs: 38 })}${k.cells('c', [9, 4], 130, -210, 100, { h: 80, fs: 38 })}
        ${k.cells('d', [6], -390, -80, 100, { h: 80, fs: 38 })}${k.cells('e', [2], -170, -80, 100, { h: 80, fs: 38 })}${k.cells('f', [9], 70, -80, 100, { h: 80, fs: 38 })}${k.cells('g', [4], 290, -80, 100, { h: 80, fs: 38 })}
        ${k.cells('i', [2, 6], -330, 50, 100, { h: 80, fs: 38, fill: k.C.lamber })}${k.cells('j', [4, 9], 130, 50, 100, { h: 80, fs: 38, fill: k.C.lamber })}
        ${k.cells('m', [2, 4, 6, 9], -200, 180, 100, { h: 80, fs: 38, fill: k.C.lgreen })}
        ${k.t('t1', -430, -285, 'split', 's34 st ct')}${k.t('t2', -430, 230, 'join', 's34 st cg')}
        ${k.t('e', 0, 330, 'log n levels, n work on each: O(n log n)', 's34')}`,
      anim: a => { a.pop('a_*', 0.4, 0.1); a.fin('t1', 1.2); a.pop('b_* c_*', 1.6, 0.06); a.pop('d_0 e_0 f_0 g_0', 2.8, 0.08); a.fin('t2', 4);
        a.flash('e_0', 4.2, 'green'); a.pop('i_0', 4.4); a.pop('i_1', 4.8); a.flash('g_0', 5.2, 'green'); a.pop('j_0', 5.4); a.pop('j_1', 5.8);
        [['i_0', 'm_0'], ['j_0', 'm_1'], ['i_1', 'm_2'], ['j_1', 'm_3']].forEach(([x, y], i) => { a.flash(x, 6.8 + i * 0.7, 'green'); a.pop(y, 7.1 + i * 0.7); a.dim(x, 7.2 + i * 0.7, 0.35); }); a.fin('e', 10.2); }
    },
    {
      name: "Quick sort", h2: "Quick sort: pick one, split around it",
      simple: "Choose one child, for example Sana. Shorter children go to her left, taller ones to her right. Now Sana is in her final place. Do the same in each group.",
      tech: "Choose a **pivot**, then **partition**: smaller items left, bigger items right. The pivot is now in its final place. Repeat on both sides. It is **O(n log n)** on average and sorts **in place**. If the pivot is always the smallest or biggest, it becomes **O(n²)**, so choose a random pivot or the median of three. The same partition finds the **k-th largest** item in O(n) on average (**quickselect**).",
      say: "Quick sort partitions around a pivot and is O(n log n) on average, in place. A random pivot makes the O(n squared) case very unlikely.",
      draw: k => `
        ${k.t('h', 0, -310, 'pivot = 5', 's46 ca')}
        ${k.cells('a', [7, 2, 5, 9, 1, 4], -390, -210, 130, { h: 110, fs: 44 })}
        ${k.pill('l', -245, 95, 'smaller than 5', k.C.lblue, 32)}${k.pill('r', 270, 95, 'bigger than 5', k.C.lterra, 32)}
        ${k.t('m', 0, 165, '5 is now in its final place', 's34 cg')}
        ${k.pill('p1', -220, 235, 'good pivot: O(n log n)', k.C.lgreen, 30)}${k.pill('p2', 220, 235, 'bad pivot: O(n²)', k.C.lterra, 30)}
        ${k.t('e', 0, 320, 'only sort the side you need: k-th largest in O(n)', 's30')}`,
      anim: a => {
        a.pop('a_*', 0.5, 0.1); a.fin('h', 1.5); a.fill('a_2', 1.8, 'amber'); a.bump('a_2', 1.9, 1.2);
        a.fill('a_1 a_4 a_5', 3, 'lblue'); a.fill('a_0 a_3', 3.6, 'lterra');
        a.mv('a_1', 4.6, -130, 140, 0.8); a.mv('a_4', 4.8, -390, 140, 0.8); a.mv('a_5', 5, -390, 140, 0.8); a.mv('a_0', 5.2, 520, 140, 0.8); a.mv('a_3', 5.4, 260, 140, 0.8); a.mv('a_2', 5.6, 130, 140, 0.8);
        a.pop('l', 6.7); a.pop('r', 7); a.fill('a_2', 7.4, 'lgreen'); a.fin('m', 7.5); a.pop('p1', 8.5); a.pop('p2', 9); a.fin('e', 9.8);
      }
    }
  ],
  qa: [
    ["What does binary search need?", "Sorted data, or a yes or no condition that changes only once."],
    ["Which sort is always O(n log n)?", "Merge sort. Heap sort too. Quick sort can become O(n²)."],
    ["What does a stable sort promise?", "Equal items keep the order they had before."],
    ["How do you avoid the bad case of quick sort?", "Choose a random pivot, or the median of three."],
    ["In JavaScript, what is wrong with `[10, 9, 1].sort()`?", "It sorts as text and gives 1, 10, 9. Use sort((a, b) => a - b)."]
  ]
});

BE.chapter({
  n: 8, title: "Recursion, backtracking and DP", lines: ["Recursion,", "backtracking, DP"],
  topics: [["call stack", "backtracking"], ["repeated work", "fill a table", "greedy", "how to choose"]],
  example: "Running example: climbing stairs and paying with coins",
  blurb: "Call stack, backtracking, repeated work, filling a table, greedy, and choosing the pattern.", lesson: "dp-intro",
  covers: "recursion and the call stack, backtracking, memoization, bottom-up DP, house robber, greedy and counterexamples, choosing a pattern",
  intro: "Dynamic programming scares many people. It is only recursion with a good memory. Build up to it step by step, and it becomes a method you can repeat.",
  points: ["What the call stack does", "Backtracking: choose, explore, undo", "Where repeated work comes from", "Filling a table from small to big", "When greedy is enough, and when it fails"],
  scenes: [
    {
      name: "Call stack", h2: "Recursion: a function that calls itself",
      simple: "You ask the person in front of you \"which row are we in?\". They ask the next one, and so on. The first row says \"1\". Then each person adds one and passes the answer back.",
      tech: "Every recursion needs a **base case** that stops it, and a step that moves **closer** to the base case. Each call waits on the **call stack** until the call inside it returns, so depth n needs O(n) memory. With no base case you get a stack overflow. When you write one, trust it: assume the smaller call already works, and only write how to use its answer.",
      say: "I write the base case first, then assume the smaller call is correct and combine its result. The depth also counts as space.",
      draw: k => `
        ${k.code('c', -465, -300, ['function fact(n) {', '  if (n === 1) return 1;', '  return n * fact(n - 1);', '}'], 450, 26)}
        ${k.path('w', 'M110,-300 V200 H430 V-300', k.C.ink, 8)}
        ${['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)'].map((s, i) => k.box('f' + i, 130, 100 - i * 105, 280, 85, k.in(270, 153 - i * 105, s, 's36 m'), k.C.lamber, 12)).join('')}
        ${['24', '6', '2', '1'].map((s, i) => k.pill('r' + i, 40, 143 - i * 105, s, k.C.lgreen, 34)).join('')}
        ${k.t('d', -215, -60, 'calls go down', 's34 ct')}${k.t('u', -215, 10, 'answers come back up', 's34 cg')}
        ${k.t('s', 270, 250, 'call stack', 's28 cd')}${k.t('e', 0, 335, 'no base case = stack overflow', 's34 ct')}`,
      anim: a => { a.pop('c', 0.4); a.draw('w', 1, 0.7); a.fin('s', 1.5); a.fin('d', 2); for (let i = 0; i < 4; i++) { a.hl('c', i === 3 ? 1 : 2, 2.2 + i * 0.8, 26); a.pop('f' + i, 2.3 + i * 0.8); }
        a.fin('u', 5.8); [3, 2, 1, 0].forEach((x, i) => { a.pop('r' + x, 6 + i * 0.8); a.fill('f' + x, 6 + i * 0.8, 'lgreen'); if (x) a.out('f' + x, 6.6 + i * 0.8); }); a.fin('e', 9.8); }
    },
    {
      name: "Backtracking", h2: "Backtracking: try, then undo",
      simple: "You choose clothes for a trip. Put the hat in the bag and look at all options with it. Then take the hat out and look at all options without it.",
      tech: "The pattern is **choose, explore, un-choose**. Two choices for each of n items give **2ⁿ** subsets. Orders of n items give **n!** permutations. It is slow by nature, so **prune**: leave a branch as soon as it cannot work, as in N-Queens, Sudoku and combination sum. When you save a result, push a **copy** of the path, because the same array keeps changing.",
      say: "I explore a decision tree: choose, recurse, undo. The time is exponential, so I cut branches early when they break a rule.",
      draw: k => {
        const N = [[0, -270, '[ ]'], [-210, -130, '[A]'], [210, -130, '[ ]'], [-315, 20, '[A,B]'], [-105, 20, '[A]'], [105, 20, '[B]'], [315, 20, '[ ]']], E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
        return `${E.map(([x, y], i) => k.line('e' + i, N[x][0], N[x][1], N[y][0], N[y][1], k.C.ink, 5)).join('')}${N.map(([x, y, s], i) => k.pill('n' + i, x, y, s, k.C.card, 34, true)).join('')}
        ${k.t('q1', 0, -190, 'take A?', 's28 ca')}${k.t('q2', 0, -55, 'take B?', 's28 ca')}
        ${k.dot('d', 0, -330, k.C.terra, 18)}
        ${k.box('b', -330, 100, 660, 110, k.in(0, 168, 'choose   explore   undo', 's40 m'), k.C.lamber)}
        ${k.t('t', 0, 270, '2 items: 4 bags. 20 items: a million bags.', 's32')}${k.t('e', 0, 335, 'so cut a branch as soon as it cannot work', 's32 ct')}`; },
      anim: a => {
        a.pop('n0', 0.4); a.fin('q1', 1); a.draw('e0 e1', 1.2, 0.4); a.pop('n1 n2', 1.4); a.fin('q2', 2); a.draw('e2 e3 e4 e5', 2.2, 0.4); a.pop('n3 n4 n5 n6', 2.4, 0.08); a.pop('b', 3.2);
        const N = [[0, -310], [-210, -170], [210, -170], [-315, -20], [-105, -20], [105, -20], [315, -20]];
        const W = [0, 1, 3, 1, 4, 1, 0, 2, 5, 2, 6]; W.forEach((n, i) => { if (!i) return; a.fly('d', [N[W[i - 1]], N[n]], 3.8 + i * 0.42, 0.38, true); if (n > 2) a.fill('n' + n, 4.15 + i * 0.42, 'lgreen'); });
        a.fin('t', 9); a.fin('e', 9.8);
      }
    },
    {
      name: "Repeated work", h2: "The same question, asked again and again",
      simple: "You can climb 1 or 2 stairs at a time. How many ways to reach stair 5? You ask for stairs 4 and 3. But stair 4 also asks for stair 3. You solve the same thing twice.",
      tech: "ways(n) = ways(n - 1) + ways(n - 2). Plain recursion takes **exponential** time, because the same calls repeat. With **memoization**, you store each answer the first time and read it later, so it becomes **O(n)**. A problem fits DP when it has **overlapping subproblems** (the same small question returns) and **optimal substructure** (the big answer is made from small answers).",
      say: "The recursion tree repeats subproblems, so I memoize them. That brings the time from exponential down to O(n).",
      draw: k => {
        const N = [[0, -290, 5], [-190, -170, 4], [190, -170, 3], [-300, -40, 3], [-90, -40, 2], [100, -40, 2], [280, -40, 1], [-370, 90, 2], [-240, 90, 1]], E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [3, 8]];
        return `${E.map(([x, y], i) => k.line('e' + i, N[x][0], N[x][1], N[y][0], N[y][1], k.C.ink, 5)).join('')}${N.map(([x, y, s], i) => k.node('n' + i, x, y, s, 42, k.C.card, 38)).join('')}
        ${k.t('t', 170, 85, 'stair 3 is solved twice', 's30 ct')}
        ${k.t('m', -430, 215, 'notes', 's30 st')}${k.cells('c', ['1: 1', '2: 2', '3: 3', '4: 5', '5: 8'], -320, 165, 145, { h: 78, fs: 32, fill: k.C.lamber })}
        ${k.pill('p1', -200, 315, 'no notes: exponential', k.C.lterra, 30)}${k.pill('p2', 220, 315, 'with notes: O(n)', k.C.lgreen, 30)}`; },
      anim: a => { a.pop('n0', 0.4); a.draw('e0 e1', 0.9, 0.3); a.pop('n1 n2', 1.1); a.draw('e2 e3 e4 e5', 1.6, 0.3); a.pop('n3 n4 n5 n6', 1.8, 0.06); a.draw('e6 e7', 2.4, 0.3); a.pop('n7 n8', 2.6);
        a.fill('n2 n3', 3.6, 'lterra'); a.shake('n2 n3', 3.7); a.fin('t', 3.9); a.pop('p1', 4.8); a.fin('m', 5.6);
        [['n8', 0], ['n7', 1], ['n3', 2], ['n1', 3], ['n0', 4]].forEach(([n, c], i) => { a.fill(n, 5.9 + i * 0.6, 'lgreen'); a.pop('c_' + c, 6 + i * 0.6); }); a.dim('n2 n5 n6 e1 e4 e5', 8, 0.25); a.pop('p2', 9.6); }
    },
    {
      name: "Fill a table", h2: "Bottom-up: from small answers to big ones",
      simple: "Do not start with stair 5. Start with stair 1, then 2, then 3. Each new answer needs only the two before it, and they are already written down.",
      tech: "The method: 1. Say what **dp[i]** means in one sentence. 2. Write the **transition**: how dp[i] comes from smaller ones. 3. Set the **base cases**. 4. Choose the **order**. 5. Ask if you can keep only the **last few values**. For House Robber: `dp[i] = max(dp[i-1], dp[i-2] + money[i])`: skip this house, or take it and add the best up to two houses ago.",
      say: "First I define dp of i in one sentence. Then I write the transition and base cases. If only the last two values are used, I reduce the space to O(1).",
      draw: k => `
        ${k.t('h', 0, -320, 'House Robber: no two neighbours', 's36')}
        ${[2, 7, 9, 3, 1].map((v, i) => `<g id="s${k.i}_h${i}" class="pp" opacity="0"><path d="M${-380 + i * 160},-190 L${-320 + i * 160},-250 L${-260 + i * 160},-190 Z" fill="${k.C.terra}" stroke="${k.C.ink}" stroke-width="4" stroke-linejoin="round"/><rect class="bx" x="${-370 + i * 160}" y="-190" width="100" height="95" fill="${k.C.card}" stroke="${k.C.ink}" stroke-width="4"/>${k.in(-320 + i * 160, -128, v, 's40')}</g>`).join('')}
        ${k.t('l', -440, -45, 'best so far', 's28 st cd')}${k.cells('d', [2, 7, 11, 11, 12], -375, -20, 160, { w: 110, h: 90, fs: 42, fill: k.C.lamber, gap: 0 })}
        ${k.seq('m', 0, 150, ['one house: 2', 'max(2, 7) = 7', 'max(7, 2 + 9) = 11', 'max(11, 7 + 3) = 11', 'max(11, 11 + 1) = 12'], 's46 m ca')}
        ${k.box('f', -400, 195, 800, 85, k.in(0, 248, 'dp[i] = max(skip it, take it + dp[i - 2])', 's28 m'), k.C.lgreen)}
        ${k.t('e', 0, 345, 'one simple choice at each step', 's34 cg')}`,
      anim: a => { a.fin('h', 0.4); a.pop('h0 h1 h2 h3 h4', 0.7, 0.1); a.fin('l', 1.6); a.pop('f', 2.2);
        for (let i = 0; i < 5; i++) { const t = 3 + i * 1.3; a.fill('h' + i, t, 'focus'); a.seq('m', i, t + 0.1); if (i > 1) a.flash('d_' + (i - 1) + ' d_' + (i - 2), t + 0.2, 'green'); a.pop('d_' + i, t + 0.7); a.fill('h' + i, t + 1.1, 'card'); }
        a.fill('h0 h2 h4', 9.7, 'lgreen'); a.fill('d_4', 9.7, 'lgreen'); a.fin('e', 10.2); }
    },
    {
      name: "Greedy", h2: "Greedy: take the best now",
      simple: "You pay 6 with coins of 1, 3 and 4. Greedy takes the biggest coin first: 4, then 1, then 1. Three coins. But 3 and 3 is only two coins. Greedy did not look ahead.",
      tech: "A **greedy** algorithm makes the best local choice and never goes back. It is fast and simple, but it is right only when you can **prove** it. It works for activity selection (choose the meeting that **ends first**), Huffman coding, and normal currency. It fails for coin change with any coins and for 0/1 knapsack, where you need **DP**. In an interview, look for a **counterexample** before you trust it.",
      say: "Greedy is fast, but I try to break it with a small example first. If I find a counterexample, as with coins 1, 3 and 4, I use DP.",
      draw: k => `
        ${k.t('h', 0, -315, 'pay 6 with coins 1, 3, 4', 's40')}
        ${k.t('g', -240, -235, 'greedy', 's36 ct')}${k.t('d', 240, -235, 'DP', 's36 cg')}${k.line('v', 0, -270, 0, 160, k.C.depth, 4, true)}
        ${k.node('g0', -370, -120, 4, 62, k.C.amber, 46)}${k.node('g1', -230, -120, 1, 46, k.C.lamber, 40)}${k.node('g2', -120, -120, 1, 46, k.C.lamber, 40)}
        ${k.node('d0', 170, -120, 3, 56, k.C.amber, 46)}${k.node('d1', 310, -120, 3, 56, k.C.amber, 46)}
        ${k.t('t1', -240, 10, '3 coins', 's46')}${k.t('t2', 240, 10, '2 coins', 's46')}${k.no('n', -240, 85, 34)}${k.ok('y', 240, 85, 34)}
        ${k.pill('p1', -220, 215, 'greedy: one choice, no look back', k.C.lterra, 26)}${k.pill('p2', 230, 215, 'DP: compare all choices', k.C.lgreen, 26)}
        ${k.t('e', 0, 320, 'try to break greedy with a small example', 's34')}`,
      anim: a => { a.fin('h', 0.4); a.fin('g', 1); a.pop('g0', 1.5); a.pop('g1', 2.2); a.pop('g2', 2.9); a.fin('t1', 3.6); a.draw('v', 4.2, 0.5); a.fin('d', 4.5); a.pop('d0', 5); a.pop('d1', 5.6); a.fin('t2', 6.2); a.pop('n', 7); a.pop('y', 7.4); a.bump('t2', 7.5, 1.2); a.pop('p1', 8.4); a.pop('p2', 8.9); a.fin('e', 9.7); }
    },
    {
      name: "Choose", h2: "How to choose the pattern",
      simple: "Do not guess. Read the question and look for clue words, like a doctor who listens before giving medicine.",
      tech: "Sorted input: **binary search** or **two pointers**. Continuous part: **sliding window** or **prefix sums**. \"Seen before\" or counting: **hash map**. Top k: **heap**. Fewest steps: **BFS**. All combinations: **backtracking**. Number of ways, best value with choices: **DP**. Then say your plan, the brute force first and then the better idea, with time and space, **before** you write code. Test it with a small example and an edge case.",
      say: "I start with the brute force and its complexity, look for the clue that points to a pattern, explain the better approach, and only then write code.",
      draw: k => [['sorted input', 'binary search, two pointers', k.C.lblue], ['a continuous part', 'sliding window, prefix sums', k.C.lgreen], ['seen before, count', 'hash map', k.C.lamber], ['top k', 'heap', k.C.lterra], ['all combinations', 'backtracking', k.C.lpurple], ['ways, best value', 'dynamic programming', k.C.focus]].map(([q, s, c], i) => k.pill('q' + i, -250, -305 + i * 100, q, k.C.card, 30) + k.arrow('a' + i, -45, -305 + i * 100, 20, -305 + i * 100) + k.pill('s' + i, 245, -305 + i * 100, s, c, 28)).join('') + k.t('e', 0, 305, 'brute force, better idea, then code', 's36 cg') + k.t('e2', 0, 355, 'and test with a small example', 's28 cd'),
      anim: a => { for (let i = 0; i < 6; i++) { a.pop('q' + i, 0.4 + i * 1.15); a.arr('a' + i, 0.8 + i * 1.15, 0.35); a.pop('s' + i, 1.1 + i * 1.15); } a.fin('e', 8); a.fin('e2', 8.8); }
    }
  ],
  qa: [
    ["What two things does every recursion need?", "A base case, and a step that moves closer to it."],
    ["Why push a copy of the path in backtracking?", "The same array keeps changing, so all saved results would end up the same."],
    ["What are the two signs of a DP problem?", "Overlapping subproblems and optimal substructure."],
    ["What is the first step when you design a DP?", "Say in one sentence what dp[i] means."],
    ["How do you test a greedy idea?", "Look for a small counterexample, for example coins 1, 3, 4 and amount 6."]
  ]
});
