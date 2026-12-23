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
