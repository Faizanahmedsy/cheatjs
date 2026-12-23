BE.chapter({
  n: 9, title: "Windows, pairs and intervals", lines: ["Windows, pairs", "and intervals"],
  topics: [["growing window", "three numbers", "merge intervals"], ["meeting rooms", "monotonic stack", "window maximum"]],
  example: "Running example: the calendar and the bills of Billu's shop",
  blurb: "A window that grows and shrinks, 3Sum, merging intervals, meeting rooms, the monotonic stack, and the maximum of each window.", lesson: "sliding-window",
  covers: "variable size sliding window, longest substring without repeating characters, three sum, sorting and two pointers, merge intervals, insert interval, meeting rooms with a sweep line, monotonic stack, next greater element, daily temperatures, monotonic deque and sliding window maximum",
  intro: "These six patterns answer a large part of the medium questions. Each one replaces a double loop by one walk, because it remembers just the right thing.",
  points: ["When a window grows and when it shrinks", "Three numbers with the sum zero", "Sort by start, then look only at the last one", "How many rooms do we need?", "Who is the next taller person?"],
  scenes: [
    {
      name: "Growing window", h2: "Longest part without a repeat",
      simple: "You collect different stamps in a row. As long as each one is new, the row gets longer. When one comes twice, you throw away from the left until it is unique again.",
      tech: "**Longest substring without repeating characters.** Two borders, `left` and `right`. `right` always moves on. If the new letter is already inside, move `left` until it is gone. Keep the best length. With a map \"letter to its last place\" you can jump: `left = max(left, last + 1)`. Each border moves only forward, so it is **O(n)**. The general shape: **grow** with right, while the window is **broken**, **shrink** with left, then update the answer. For \"the **shortest** window that contains ...\" it is the other way: shrink while it is still **good**.",
      say: "Right expands, left shrinks while the window is invalid, and I update the best after each step. Both pointers only move forward, so it is O(n), with a map or set for what is inside.",
      draw: k => {
        const S = 'abcabd'.split('');
        return k.cells('c', S, -330, -250, 104, { h: 96, fs: 44, gap: 6 }) + k.ring('w1', -338, -260, 334, 116, k.C.green, 8) + k.ring('w2', -228, -260, 334, 116, k.C.green, 8) + k.ring('w3', -118, -260, 334, 116, k.C.green, 8) + k.ring('w4', -118, -260, 444, 116, k.C.green, 8) +
          k.seq('t', 0, -90, ['a b c: length 3', 'a again: drop the first a', 'b again: drop the first b', 'c a b d: length 4'], 's36') +
          k.seq('b', 380, -190, ['3', '3', '3', '4'], 's64 cg') + k.t('bt', 380, -140, 'best', 's28 cd') +
          k.code('q', -460, -45, ['for (let r = 0; r < s.length; r++) {', '  while (seen.has(s[r])) seen.delete(s[l++])', '  seen.add(s[r])', '  best = Math.max(best, r - l + 1)', '}'], 780, 28) + k.t('e', 0, 285, 'right grows, left repairs', 's40 cg');
      },
      anim: a => { a.pop('c_0 c_1 c_2 c_3 c_4 c_5', 0.4, 0.08); a.draw('w1', 1.4, 0.4); a.seq('t', 0, 1.6); a.fin('bt', 1.8); a.seq('b', 0, 1.8); a.out('w1', 3); a.draw('w2', 3, 0.3); a.seq('t', 1, 3); a.seq('b', 1, 3); a.dim('c_0', 3.1); a.out('w2', 4.4); a.draw('w3', 4.4, 0.3); a.seq('t', 2, 4.4); a.seq('b', 2, 4.4); a.dim('c_1', 4.5); a.out('w3', 5.8); a.draw('w4', 5.8, 0.3); a.seq('t', 3, 5.8); a.seq('b', 3, 5.8); a.pop('q', 7); a.hl('q', 1, 7.8, 28); a.hl('q', 3, 8.6, 28); a.fin('e', 9.4); }
    },
    {
      name: "Three numbers", h2: "3Sum: hold one, search two",
      simple: "Three friends must weigh exactly zero together (some have balloons). You choose the first one. Then two searchers walk towards each other: too light, the left one moves. Too heavy, the right one moves.",
      tech: "**Sort** first: O(n log n). Take each number as `a`. In the rest use **two pointers** for `b + c = -a`. Sum too small: `left++`. Too big: `right--`. Found: save it and move both. **Duplicates**: skip `a` if it is the same as the number before, and skip equal `b` after a hit. This detail is where most people lose the point. Total **O(n²)** instead of O(n³), with O(1) extra memory. If `a > 0` you can stop. \"Closest to a target\" and \"4Sum\" work the same way.",
      say: "I sort, fix one number and use two pointers for the rest, so O(n squared). To avoid duplicate triples I skip equal values for the fixed element and after each match.",
      draw: k => `
        ${k.cells('c', [-4, -1, -1, 0, 1, 2], -330, -270, 104, { h: 92, fs: 40, gap: 6 })}
        ${k.ptr('a', -168, -160, 'a', false, k.C.green)}${k.ptr('l', -58, -160, 'left', false)}${k.ptr('r', 272, -160, 'right', false)}
        ${k.seq('s', 0, -30, ['-1 + -1 + 2 = 0', '-1 + 0 + 1 = 0'], 's48 m')}${k.ok('o0', 270, -46, 28)}
        ${[['too small', 'left goes right', 'lblue'], ['too big', 'right goes left', 'lamber'], ['zero', 'save, move both', 'lgreen']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 20, 296, 110, k.in(-312 + i * 310, 68, n, 's34') + k.in(-312 + i * 310, 110, d, 's28 cd'), k.C[c])).join('')}
        ${k.box('d', -460, 160, 920, 80, k.in(0, 211, 'the same a again? skip it, or you get doubles', 's34'), k.C.lterra, 14)}
        ${k.t('e', 0, 305, 'sorting makes both pointers clever', 's38 cg')}`,
      anim: a => { a.pop('c_0 c_1 c_2 c_3 c_4 c_5', 0.4, 0.08); a.fin('a', 1.4); a.fill('c_1', 1.5, 'lgreen'); a.fin('l r', 1.9); a.seq('s', 0, 2.6); a.pop('o0', 3); a.mv('l', 4, 110, 0, 0.5); a.mv('r', 4, -110, 0, 0.5); a.seq('s', 1, 4.6); a.bump('o0', 4.7); a.pop('k0', 5.8); a.pop('k1', 6.3); a.pop('k2', 6.8); a.pop('d', 7.8); a.flash('c_2', 8, 'terra', 3); a.fin('e', 9.2); }
    },
    {
      name: "Merge intervals", h2: "Merge intervals: look at the last one",
      simple: "You paint times on a wall. First sort them by the start. Then, for each new one: does it touch the last painted piece? Make it longer. If not, start a new piece.",
      tech: "Sort by **start**. Keep a result list. If `cur.start <= last.end`, they overlap: `last.end = max(last.end, cur.end)`. Otherwise push `cur`. The `max` is important: `[1, 10]` and `[2, 3]` give `[1, 10]`. Time O(n log n) for the sort. Two intervals overlap when `a.start < b.end` **and** `b.start < a.end`. Ask if **touching** ones (`[1,2]` and `[2,3]`) count as an overlap. **Insert interval** into a sorted list needs no sort: O(n). For \"remove as few as possible so that none overlap\", sort by the **end** (greedy).",
      say: "I sort by start and compare each interval only with the last merged one, extending its end with max. Sorting dominates, O(n log n). For the maximum number of non-overlapping intervals I sort by end instead.",
      draw: k => {
        const I = [[1, 4], [3, 6], [8, 10], [9, 12]], X = t => -420 + t * 66;
        return Array.from({ length: 13 }, (_, i) => k.t('n' + i, X(i), -290, i, 's22 cd m')).join('') + I.map(([a, b], i) => k.box('i' + i, X(a), -265 + i * 58, (b - a) * 66, 46, k.in(X((a + b) / 2), -232 + i * 58, a + ' to ' + b, 's25'), [k.C.lblue, k.C.lamber, k.C.lblue, k.C.lamber][i], 8)).join('') +
          k.box('m0', X(1), 0, 330, 60, k.in(X(3.5), 41, '1 to 6', 's30'), k.C.lgreen, 8) + k.box('m1', X(8), 0, 264, 60, k.in(X(10), 41, '8 to 12', 's30'), k.C.lgreen, 8) +
          k.code('c', -460, 90, ['if (cur.start <= last.end)', '  last.end = Math.max(last.end, cur.end)', 'else out.push(cur)'], 720, 28) + k.box('w', 285, 100, 175, 130, k.in(372, 142, '1 to 10,', 's27') + k.in(372, 177, '2 to 3?', 's27') + k.in(372, 215, 'max!', 's30 ct'), k.C.focus) + k.t('e', 0, 300, 'sorted by start, only the last one matters', 's36 cg');
      },
      anim: a => { a.fin(Array.from({ length: 13 }, (_, i) => 'n' + i).join(' '), 0.3); a.pop('i0', 0.8); a.pop('i1', 1.4); a.pop('i2', 2); a.pop('i3', 2.6); a.flash('i0 i1', 3.6, 'green', 1); a.pop('m0', 4); a.flash('i2 i3', 5, 'green', 1); a.pop('m1', 5.4); a.pop('c', 6.4); a.hl('c', 1, 7.2, 28); a.pop('w', 7.8); a.fin('e', 9); }
    },
    {
      name: "Meeting rooms", h2: "How many meeting rooms?",
      simple: "Stand at the door with a counter. Somebody goes in: plus one. Somebody goes out: minus one. The highest number you ever saw is the number of rooms you need.",
      tech: "Make two sorted lists: all **starts** and all **ends**. Walk with two pointers. If the next start is before the next end: `rooms++`. Otherwise one room is free again: move the end. The **maximum** is the answer. This is a **sweep line**: turn intervals into events +1 and -1, sort by time, and add them up. When an end and a start have the same time, handle the **end first**, if a room can be used again at once. The other way: a **min heap** of end times. Both are O(n log n). The same idea finds the busiest hour or the needed servers.",
      say: "I turn each interval into plus one at the start and minus one at the end, sort the events and track the running maximum. Equivalent is a min heap of end times. Both O(n log n).",
      draw: k => {
        const I = [[0, 6], [1, 3], [2, 5], [7, 9]], X = t => -420 + t * 88;
        return I.map(([a, b], i) => k.box('i' + i, X(a), -300 + i * 50, (b - a) * 88, 40, '', [k.C.lblue, k.C.lamber, k.C.lpurple, k.C.lblue][i], 8)).join('') + k.line('s', X(0), -315, X(0), 70, k.C.terra, 6) +
          [1, 2, 3, 2, 1, 0, 1, 0].map((v, i) => { const t = [0, 1, 2, 3, 5, 6, 7, 9][i], n = [1, 2, 3, 5, 6, 7, 9, 9.6][i]; return k.box('b' + i, X(t), 40 - v * 34, (n - t) * 88, v * 34 + 4, '', v === 3 ? k.C.focus : k.C.lgreen, 0) + (v ? k.t('v' + i, X((t + n) / 2), 30 - v * 34, v, 's28') : ''); }).join('') +
          [['start', '+1', 'lgreen'], ['end', '-1', 'lterra'], ['same time', 'end first', 'lamber']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 95, 296, 90, k.in(-385 + i * 310, 150, n, i === 2 ? 's25' : 's30') + k.in(-240 + i * 310, 151, d, i === 2 ? 's25' : 's32'), k.C[c])).join('') + k.t('e', 0, 270, 'the highest point is the answer: 3 rooms', 's38 cg');
      },
      anim: a => { a.pop('i0 i1 i2 i3', 0.4, 0.12); a.draw('s', 1.4, 0.3); a.mv('s', 1.9, 792, 0, 5); [0, 1, 2, 3, 5, 6, 7, 9].forEach((t, i) => { a.fin('b' + i, 1.9 + t * 0.55); if (![5, 7].includes(i)) a.fin('v' + i, 2 + t * 0.55); }); a.pop('k0', 7.4); a.pop('k1', 7.8); a.pop('k2', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "Monotonic stack", h2: "Who is the next taller one?",
      simple: "People stand in a row. Each one asks: who in front of me is the first taller person? The short ones wait in a line. When a tall man comes, he answers all the shorter ones at once, and they leave.",
      tech: "**Next greater element**, **daily temperatures**, the largest rectangle in a histogram. Keep a stack of **indexes** whose answer is still open. Their values go **down** from bottom to top. For a new value: while it is bigger than the top, pop, and the new one is the answer for it. Then push. Each index goes in once and out once: **O(n)**, although there is a loop inside a loop. What stays at the end has no answer. For \"next smaller\" turn the comparison around. For a **circle**, walk through the array twice.",
      say: "I keep a stack of unresolved indices with decreasing values. A larger element pops and resolves them. Every index is pushed and popped at most once, so it is O(n).",
      draw: k => {
        const T = [73, 71, 69, 72, 76];
        return T.map((v, i) => k.box('t' + i, -450 + i * 112, -60 - (v - 60) * 14, 96, (v - 60) * 14, k.in(-402 + i * 112, -76, v, 's32 m'), k.C.lblue, 6)).join('') + [4, 2, 1, 1, '-'].map((v, i) => k.pill('a' + i, -402 + i * 112, 5, v, k.C.lgreen, 30, true)).join('') + k.t('at', -170, 65, 'how many days until it is warmer', 's28 cd') +
          k.box('s', 190, -310, 180, 330, '', k.C.card) + k.t('st', 280, 55, 'stack: still open', 's28 cd') + [[73, 0], [71, 1], [69, 2]].map(([v, i]) => k.box('p' + i, 205, -55 - i * 72, 150, 62, k.in(280, -14 - i * 72, v, 's34 m'), k.C.focus, 8)).join('') + k.box('p3', 205, -127, 150, 62, k.in(280, -86, 72, 's34 m'), k.C.focus, 8) + k.box('p4', 205, -55, 150, 62, k.in(280, -14, 76, 's34 m'), k.C.focus, 8) +
          k.code('c', -460, 100, ['while (stack.length && T[top()] < T[i])', '  ans[top()] = i - stack.pop()', 'stack.push(i)'], 720, 28) + k.t('e', 0, 305, 'in once, out once: O(n)', 's38 cg');
      },
      anim: a => { a.pop('t0 t1 t2 t3 t4', 0.4, 0.1); a.pop('s', 1); a.fin('st at', 1.2); a.pop('p0', 1.8); a.pop('p1', 2.4); a.pop('p2', 3); a.flash('t3', 3.8, 'terra', 1); a.out('p2', 4.1); a.pop('a2', 4.2); a.out('p1', 4.6); a.pop('a1', 4.7); a.pop('p3', 5.1); a.flash('t4', 5.9, 'terra', 1); a.out('p3', 6.2); a.pop('a3', 6.3); a.out('p0', 6.7); a.pop('a0', 6.8); a.pop('p4', 7.2); a.pop('a4', 7.4); a.pop('c', 8); a.fin('e', 9.4); }
    },
    {
      name: "Window maximum", h2: "The maximum of each window",
      simple: "A team always needs its strongest player. If a younger and stronger one joins, the older weaker ones will never be the best again. So send them home at once.",
      tech: "**Sliding window maximum.** Looking through each window costs O(n·k). A heap costs O(n log n). The best: a **deque** of indexes with falling values. Before you add a new one, remove all **smaller** ones from the back: they are older and weaker, so they can never win. Remove the front if it has left the window. The **front** is always the maximum. O(n) in total. The same trick helps for \"shortest subarray with a sum of at least K\" and speeds up some DP. In JavaScript do not use `shift()` on a big array: keep a head index.",
      say: "I use a deque with decreasing values. New elements remove smaller ones from the back, the front leaves when it is out of the window, and the front is the maximum. Amortised O(n).",
      draw: k => {
        const V = [1, 3, -1, -3, 5, 3];
        return k.cells('c', V, -400, -290, 100, { h: 88, fs: 38, gap: 6 }) + k.ring('w', -408, -298, 328, 104, k.C.green, 8) + k.t('d', 330, -290, 'deque', 's30 cd') + k.box('dq', 250, -270, 210, 80, '', k.C.card, 12) + k.seq('dv', 355, -216, ['3, -1', '3, -1, -3', '5', '5, 3'], 's36 m ns') +
          k.t('mt', -430, -110, 'max', 's30 st cd') + [3, 3, 5, 5].map((v, i) => k.pill('m' + i, -290 + i * 130, -120, v, k.C.focus, 40, true)).join('') +
          [['new one comes', 'throw out all smaller ones at the back', 'lblue'], ['window moves', 'throw out the front if it is too old', 'lamber'], ['the answer', 'is always the front', 'lgreen']].map(([n, d, c], i) => k.box('k' + i, -460, -50 + i * 92, 920, 78, k.in(-310, 0 + i * 92, n, 's32') + k.in(120, -1 + i * 92, d, 's29 cd'), k.C[c], 12)).join('') + k.t('e', 0, 290, 'older and weaker: never the best again', 's38 cg');
      },
      anim: a => { a.pop('c_0 c_1 c_2 c_3 c_4 c_5', 0.4, 0.08); a.draw('w', 1.2, 0.4); a.fin('d', 1.3); a.pop('dq', 1.4); a.seq('dv', 0, 1.8); a.fin('mt', 2); a.pop('m0', 2.2); a.mv('w', 3, 106, 0, 0.4); a.seq('dv', 1, 3.4); a.pop('m1', 3.6); a.mv('w', 4.4, 212, 0, 0.4); a.seq('dv', 2, 4.8); a.pop('m2', 5); a.mv('w', 5.8, 318, 0, 0.4); a.seq('dv', 3, 6.2); a.pop('m3', 6.4); a.pop('k0', 7.2); a.pop('k1', 7.8); a.pop('k2', 8.4); a.fin('e', 9.4); }
    }
  ],
  qa: [
    ["Why is the sliding window O(n) with a while inside a for?", "Both borders only move forward, so each element enters once and leaves once."],
    ["How does 3Sum avoid double answers?", "Sort, then skip a value that is the same as the one before."],
    ["By what do you sort to merge intervals?", "By the start. Then compare only with the last merged one."],
    ["What does the stack hold in \"next greater element\"?", "Indexes that still wait for a bigger value, with falling values."],
    ["Why may the deque drop smaller older values?", "They leave the window earlier and are smaller, so they can never be the maximum."]
  ]
});
