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
