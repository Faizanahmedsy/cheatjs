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
