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
