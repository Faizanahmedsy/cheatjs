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
