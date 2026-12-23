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
