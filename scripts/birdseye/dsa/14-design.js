BE.chapter({
  n: 14, title: "Build your own data structure", lines: ["Build your own", "structure"],
  topics: [["LRU cache", "min stack", "the median"], ["random in O(1)", "range sums", "which structure?"]],
  example: "Running example: the memory of a small browser",
  blurb: "LRU cache, a stack that knows its minimum, the median of a stream, random access in O(1), range sums with updates, and a table for choosing.", lesson: "advanced-structures",
  covers: "LRU cache with hash map and doubly linked list, min stack, median from a data stream with two heaps, insert delete get random in O(1), Fenwick tree, segment tree, range sum queries with updates, monotonic queue, choosing a data structure by the operations",
  intro: "\"Design a structure where get and put are both O(1).\" These questions are about combining two simple things you already know, so that each one covers the weakness of the other.",
  points: ["A map and a list, hand in hand", "The minimum without searching", "The middle of a list that grows", "Delete from the middle of an array in O(1)", "Sum of a range, while the numbers change"],
  scenes: [
    {
      name: "LRU cache", h2: "LRU: throw out what was forgotten longest",
      simple: "A small table with room for three books. Every book you use goes to the front. When a fourth one comes, the one at the back leaves: nobody has touched it for the longest time.",
      tech: "`get` and `put` in **O(1)**. A **hash map** finds the node by its key. A **doubly linked list** keeps the order: front is new, back is old. On each use: cut the node out and put it at the front, four pointers. Full: remove the last node **and** its key from the map, so the node must know its key. Two dummy nodes, head and tail, save many `if`s. In JavaScript a `Map` keeps the order of insertion: delete and set again moves a key to the end, and `map.keys().next().value` is the oldest. Say this, then offer the list version. **LFU** counts uses instead.",
      say: "A hash map gives O(1) lookup and a doubly linked list gives O(1) reordering and eviction. On access I move the node to the front, and at capacity I evict the tail and delete its key from the map.",
      draw: k => `
        ${k.t('mt', -455, -285, 'map', 's30 st cd')}${['A', 'B', 'C', 'D'].map((c, i) => k.box('m' + i, -360 + i * 110, -320, 96, 60, k.in(-312 + i * 110, -278, c, 's32 m'), i === 3 ? k.C.lgreen : k.C.lblue, 8)).join('')}
        ${k.t('lt', -455, -140, 'list', 's30 st cd')}${k.t('f', -300, -205, 'new', 's27 cg')}${k.t('b', 80, -205, 'old', 's27 ct')}${[0, 1].map(i => k.line('l' + i, -235 + i * 190, -150, -175 + i * 190, -150, k.C.ink, 5)).join('')}
        ${k.box('nC', -365, -190, 130, 80, k.in(-300, -138, 'C', 's40 m'), k.C.focus, 12)}${k.box('nB', -175, -190, 130, 80, k.in(-110, -138, 'B', 's40 m'), k.C.focus, 12)}${k.box('nA', 15, -190, 130, 80, k.in(80, -138, 'A', 's40 m'), k.C.focus, 12)}${k.box('nD', -365, -190, 130, 80, k.in(-300, -138, 'D', 's40 m'), k.C.lgreen, 12)}
        ${k.seq('s', 330, -180, ['put A, B, C', 'get A: to the front', 'put D: full', 'B leaves'], 's32')}
        ${k.box('w0', -460, -50, 450, 110, k.in(-235, -2, 'map', 's34') + k.in(-235, 40, 'finds it, but knows no order', 's26 cd'), k.C.lblue)}${k.box('w1', 10, -50, 450, 110, k.in(235, -2, 'linked list', 's34') + k.in(235, 40, 'knows the order, cannot find', 's26 cd'), k.C.lamber)}
        ${k.code('c', -460, 85, ['const v = map.get(k); map.delete(k); map.set(k, v)', 'oldest = map.keys().next().value    // Map keeps the order'], 920, 25)}
        ${k.t('e', 0, 285, 'one finds, one sorts: together O(1)', 's38 cg')}`,
      anim: a => { a.fin('mt lt', 0.4); a.pop('m0 m1 m2', 0.6, 0.12); a.seq('s', 0, 0.8); a.draw('l0 l1', 1.1, 0.2); a.pop('nA', 1); a.pop('nB', 1.2); a.pop('nC', 1.4); a.fin('f b', 1.8); a.seq('s', 1, 3); a.mv('nA', 3.2, 0, -90, 0.4); a.mv('nC nB', 3.5, 190, 0, 0.5); a.mv('nA', 3.9, -380, 0, 0.5); a.seq('s', 2, 5.2); a.flash('nB', 5.5, 'terra', 3); a.seq('s', 3, 6.2); a.out('nB', 6.3); a.dim('m1', 6.3, 0.15); a.mv('nC', 6.7, 380, 0, 0.4); a.mv('nA', 6.7, -190, 0, 0.4); a.pop('nD', 7.1); a.pop('m3', 7.1); a.pop('w0', 8); a.pop('w1', 8.5); a.pop('c', 9.3); a.fin('e', 10.3); }
    },
    {
      name: "Min stack", h2: "A stack that knows its minimum",
      simple: "On every plate you write a small note: \"the smallest until here is 2\". When you take the plate away, the note goes away with it, and the plate below still has its own note.",
      tech: "`push`, `pop`, `top` and `getMin`, all in **O(1)**. One variable for the minimum is not enough: after a `pop` you would not know the last one. So save a **pair** for each element: the value, and the minimum of everything below including it. Or a second stack that takes a new value only if it is **less than or equal** to its top. Forgetting the \"equal\" is the typical bug: with 2, 2 and one pop the minimum would be lost. A **queue with a maximum** can be made from two such stacks, and a queue from two stacks costs O(1) on average.",
      say: "I store with each element the minimum so far, so getMin reads the top and pop needs no extra work. With a second stack I must push on less than or equal, otherwise duplicates break it.",
      draw: k => `
        ${[[5, 5], [2, 2], [7, 2], [1, 1]].map(([v, m], i) => k.box('p' + i, -420, 40 - i * 88, 380, 76, k.in(-320, 92 - i * 88, v, 's44 m') + k.in(-150, 90 - i * 88, 'min ' + m, 's32 m cg'), k.C.lblue, 12)).join('')}${k.line('b', -440, 126, -20, 126, k.C.ink, 7)}
        ${k.box('g', 60, -300, 400, 110, k.in(260, -254, 'getMin', 's32 m cd'), k.C.lgreen)}${k.seq('gv', 260, -208, ['5', '2', '2', '1', '2'], 's42 m ns')}
        ${k.box('x', 60, -165, 400, 130, k.in(260, -115, 'only one variable?', 's32') + k.in(260, -68, 'after a pop it is lost', 's28 ct'), k.C.lterra)}${k.box('y', 60, -10, 400, 130, k.in(260, 40, 'second stack?', 's32') + k.in(260, 87, 'push if x <= top', 's30 m cg'), k.C.lamber)}
        ${k.t('q', 0, 195, '2 and 2 again: without "equal" the minimum is lost', 's32 ct')}${k.t('e', 0, 275, 'every plate carries its own note', 's38 cg')}`,
      anim: a => { a.draw('b', 0.3, 0.3); a.pop('g', 0.5); for (let i = 0; i < 4; i++) { a.pop('p' + i, 0.9 + i * 1.1); a.seq('gv', i, 1.2 + i * 1.1); } a.mv('p3', 5.4, 0, -90, 0.4); a.out('p3', 5.7); a.seq('gv', 4, 5.9); a.pop('x', 7); a.pop('y', 7.9); a.fin('q', 8.8); a.fin('e', 9.7); }
    },
    {
      name: "The median", h2: "The middle of a growing list",
      simple: "People come into a room one by one. You make two groups: the small ones and the tall ones, equal in size. The tallest of the small and the smallest of the tall stand at the door. The middle is always right there.",
      tech: "**Median of a stream** with **two heaps**. A **max heap** holds the smaller half, a **min heap** the bigger half. Add: put it into the max heap, move its top to the min heap, and if that one is bigger now, move one back. So the sizes differ by at most one. The median is the top of the bigger heap, or the mean of both tops. Add costs **O(log n)**, reading **O(1)**. A sorted array would need O(n) for each insert. JavaScript has **no heap** built in: say so, and write a small one or use a library if it is allowed. For a **window** you must also remove old ones: lazy deletion.",
      say: "A max heap for the lower half and a min heap for the upper half, balanced to differ by at most one. Insert is O(log n) and the median is at the tops, O(1).",
      draw: k => `
        ${k.t('l', -235, -285, 'smaller half', 's32')}${k.t('r', 235, -285, 'bigger half', 's32')}
        ${k.path('t0', 'M-440,-240 L-30,-140 L-440,-40 Z', k.C.blue, 6)}${k.path('t1', 'M440,-240 L30,-140 L440,-40 Z', k.C.amber, 6)}
        ${[[1, -370, -140], [3, -250, -140], [4, -110, -140]].map(([v, x, y], i) => k.node('a' + i, x, y, v, i === 2 ? 44 : 34, i === 2 ? k.C.focus : k.C.lblue, 36)).join('')}${[[6, 110, -140], [8, 250, -140], [9, 370, -140]].map(([v, x, y], i) => k.node('b' + i, x, y, v, i ? 34 : 44, i ? k.C.lamber : k.C.focus, 36)).join('')}
        ${k.t('m0', -235, 10, 'max heap: the biggest is in front', 's26 cd')}${k.t('m1', 235, 10, 'min heap: the smallest is in front', 's26 cd')}
        ${k.box('q', -330, 40, 660, 90, k.in(0, 98, 'median = (4 + 6) / 2 = 5', 's42 m'), k.C.lgreen)}
        ${[['add', 'log n', 'lblue'], ['read', '1', 'lgreen'], ['sorted array: add', 'n', 'lterra']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 155, 296, 90, k.in(-375 + i * 310 + (i === 2 ? 25 : 0), 210, n, i === 2 ? 's25' : 's32') + k.in(-235 + i * 310 + (i === 2 ? 22 : 0), 210, d, 's34 m'), k.C[c], 12)).join('')}
        ${k.t('e', 0, 312, 'the middle always stands at the door', 's38 cg')}`,
      anim: a => { a.fin('l r', 0.4); a.draw('t0 t1', 0.6, 0.5); a.pop('a2', 1.4); a.pop('b0', 1.9); a.pop('a1', 2.5); a.pop('b1', 3); a.pop('a0', 3.6); a.pop('b2', 4.1); a.fin('m0 m1', 4.8); a.flash('a2 b0', 5.6, 'green', 3); a.pop('q', 6); a.pop('k0', 7.4); a.pop('k1', 7.8); a.pop('k2', 8.2); a.fin('e', 9.4); }
    },
    {
      name: "Random in O(1)", h2: "Insert, delete and random, all O(1)",
      simple: "A row of chairs without gaps. If somebody in the middle leaves, do not let everybody move up. The last person in the row simply takes the empty chair.",
      tech: "A **set** can insert and delete in O(1), but cannot give the \"5th\" element. An **array** can, but deleting in the middle costs O(n). Together: the array holds the values, a **map** holds value to index. Delete: copy the **last** element into the hole, change its index in the map, and `pop()` the end. The order gets lost, and that is fine here. `getRandom` picks a random index, and each element has the same chance. If **duplicates** are allowed, the map holds a set of indexes. This \"swap with the last\" trick is useful everywhere, for example in games with thousands of bullets.",
      say: "An array for O(1) random access plus a map from value to index. To delete I overwrite the element with the last one, update the map and pop, so nothing has to shift.",
      draw: k => `
        ${k.cells('c', ['tea', 'milk', 'cake', 'rice', 'dal'], -455, -290, 118, { h: 90, fs: 30, gap: 8, fill: k.C.lblue })}${[0, 1, 2, 3, 4].map(i => k.t('x' + i, -396 + i * 126, -170, i, 's22 cd m')).join('')}${k.box('m', 200, -310, 260, 230, k.in(330, -270, 'map', 's28 cd'), k.C.card)}${k.t('m0', 330, -220, 'milk: 1', 's30 m ns')}${k.seq('m1', 330, -170, ['dal: 4', 'dal: 1'], 's30 m ns')}${k.t('m2', 330, -120, '...', 's30 m ns')}
        ${k.seq('s', -150, -110, ['delete milk', 'dal takes the place', 'pop the end'], 's36')}
        ${k.box('a', -460, -50, 450, 110, k.in(-235, -2, 'array', 's34') + k.in(-235, 40, 'random: a quick index', 's27 cg'), k.C.lblue)}${k.box('b', 10, -50, 450, 110, k.in(235, -2, 'map', 's34') + k.in(235, 40, 'where does milk sit?', 's27 cg'), k.C.lamber)}
        ${k.code('q', -460, 85, ['const i = at.get(x), last = list.at(-1)', 'list[i] = last; at.set(last, i)', 'list.pop(); at.delete(x)'], 780, 28)}
        ${k.t('e', 0, 305, 'swap with the last, then cut the end', 's38 cg')}`,
      anim: a => { a.pop('c_0 c_1 c_2 c_3 c_4', 0.4, 0.08); a.fin('x0 x1 x2 x3 x4', 0.7); a.pop('m', 1.2); a.fin('m0 m2', 1.4); a.seq('m1', 0, 1.4); a.seq('s', 0, 2.4); a.flash('c_1', 2.6, 'terra', 3); a.out('c_1', 3.8); a.seq('s', 1, 4); a.hop('c_4', 4.2, -378, 0, 80, 0.9); a.seq('m1', 1, 5.1); a.seq('s', 2, 5.6); a.dim('m0', 5.7, 0.15); a.out('x4', 5.7); a.pop('a', 6.4); a.pop('b', 6.9); a.pop('q', 7.7); a.hl('q', 1, 8.4, 28); a.fin('e', 9.6); }
    },
    {
      name: "Range sums", h2: "Range sums while the numbers change",
      simple: "A company has bosses over two people, over four, over eight. For the sum of a department you ask one or two bosses, not all people. If one salary changes, only the bosses above him must write a new number.",
      tech: "**Prefix sums** answer in O(1), but one change costs O(n). A **segment tree** does both in **O(log n)**: each node holds the sum of its part. It also works for minimum, maximum and gcd, and with **lazy propagation** you can add to a whole range at once. A **Fenwick tree** (BIT) is shorter, only for sums and similar: `i += i & -i` to update, `i -= i & -i` to read. Typical question: **count smaller numbers after self**. In most interviews it is enough to know when you need it. If nothing changes, prefix sums are the right answer.",
      say: "Static data: prefix sums. With point updates and range queries: a Fenwick tree for sums or a segment tree for min, max and range updates, both O(log n) per operation.",
      draw: k => {
        const L = [3, 1, 4, 2], X = [-390, -230, -70, 90];
        return X.map((x, i) => k.line('e' + i, x, -92, i < 2 ? -310 : 10, -168, k.C.ink, 4)).join('') + k.line('f0', -310, -212, -150, -258, k.C.ink, 4) + k.line('f1', 10, -212, -150, -258, k.C.ink, 4) + L.map((v, i) => k.box('l' + i, X[i] - 55, -92, 110, 70, i === 2 ? '' : k.in(X[i], -44, v, 's36 m'), k.C.lblue, 10)).join('') + k.seq('lv', -70, -44, ['4', '9'], 's36 m ns') +
          k.box('m0', -370, -218, 120, 56, k.in(-310, -178, 4, 's34 m'), k.C.lamber, 10) + k.box('m1', -50, -218, 120, 56, '', k.C.lamber, 10) + k.seq('mv', 10, -178, ['6', '11'], 's34 m ns') + k.box('r', -215, -314, 130, 60, '', k.C.focus, 10) + k.seq('rv', -150, -271, ['10', '15'], 's36 m ns') +
          k.t('u', 320, -230, '4 becomes 9', 's32 ct') + k.t('u2', 320, -185, 'only 3 numbers', 's30') + k.t('u3', 320, -145, 'are written', 's30') +
          [['prefix sums', '1', 'n', 'lblue'], ['segment tree', 'log n', 'log n', 'lgreen'], ['simple loop', 'n', '1', 'lterra']].map(([n, q, u, c], i) => k.box('k' + i, -460, 40 + i * 72, 920, 62, k.in(-310, 82 + i * 72, n, 's31') + k.in(80, 82 + i * 72, 'ask: ' + q, 's29 m') + k.in(320, 82 + i * 72, 'change: ' + u, 's29 m'), k.C[c], 10)).join('') + k.t('e', 0, 310, 'nothing changes? prefix sums are enough', 's36 cg');
      },
      anim: a => { a.pop('l0 l1 l2 l3', 0.4, 0.1); a.seq('lv', 0, 0.7); a.draw('e0 e1 e2 e3', 1.1, 0.3); a.pop('m0 m1', 1.4, 0.1); a.seq('mv', 0, 1.7); a.draw('f0 f1', 2.1, 0.3); a.pop('r', 2.4); a.seq('rv', 0, 2.6); a.fin('u', 3.8); a.seq('lv', 1, 4); a.flash('l2', 4, 'terra', 1); a.seq('mv', 1, 4.6); a.flash('m1', 4.6, 'terra', 1); a.seq('rv', 1, 5.2); a.flash('r', 5.2, 'terra', 1); a.fin('u2 u3', 5.7); a.pop('k0', 6.8); a.pop('k1', 7.4); a.pop('k2', 8); a.fin('e', 9.2); }
    },
    {
      name: "Which structure", h2: "What must be quick? Then choose",
      simple: "Do not ask \"which tool do I like?\". Ask \"what do I do all day?\". Who cuts bread all day needs a knife, not a Swiss army tool.",
      tech: "Write down the operations and how often each comes. **Find by key**: hash map. **Order, next bigger, range**: balanced tree or sorted array. **Smallest again and again**: heap. **Last in, first out**: stack. **Both ends**: deque. **Beginning of words**: trie. **Same group?**: union find. **Range sum with changes**: Fenwick or segment tree. **Maybe in the set, tiny memory**: Bloom filter. If one structure is not enough, combine **two** and keep them in step, as in the LRU cache. JavaScript has only `Map`, `Set` and arrays, so say what you would use in a real project.",
      say: "I list the required operations with their frequency and pick the structure that makes the frequent ones cheap. If one is not enough, I combine two, such as a map with a linked list.",
      draw: k => [['find by key', 'hash map', 'lgreen'], ['next bigger, range', 'balanced tree', 'lblue'], ['the smallest, again', 'heap', 'lamber'], ['both ends', 'deque', 'lpurple'], ['beginning of words', 'trie', 'lgreen'], ['same group?', 'union find', 'lblue'], ['maybe, tiny memory', 'Bloom filter', 'lterra']].map(([q, n, c], i) => k.box('q' + i, -460, -325 + i * 78, 490, 64, k.in(-215, -283 + i * 78, q, 's31'), k.C.card, 10) + k.arrow('a' + i, 38, -293 + i * 78, 92, -293 + i * 78, k.C.ink, 4, 14) + k.box('n' + i, 102, -325 + i * 78, 358, 64, k.in(281, -283 + i * 78, n, 's32'), k.C[c], 10)).join('') + k.t('e', 0, 285, 'one is not enough? take two, and keep them in step', 's36 cg'),
      anim: a => { for (let i = 0; i < 7; i++) { a.pop('q' + i, 0.4 + i * 1.1); a.arr('a' + i, 0.7 + i * 1.1, 0.2); a.pop('n' + i, 0.9 + i * 1.1); } a.fin('e', 9); }
    }
  ],
  qa: [
    ["Which two structures make an LRU cache?", "A hash map and a doubly linked list."],
    ["Why is one variable not enough for a min stack?", "After a pop you do not know the minimum before it."],
    ["How do two heaps give the median?", "The tops are the biggest of the small half and the smallest of the big half."],
    ["How do you delete from the middle of an array in O(1)?", "Put the last element into the hole and cut the end, if the order does not matter."],
    ["When are prefix sums not enough?", "When the numbers change between the questions."]
  ]
});
