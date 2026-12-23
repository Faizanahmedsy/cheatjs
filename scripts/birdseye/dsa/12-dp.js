BE.chapter({
  n: 12, title: "Dynamic programming patterns", lines: ["Dynamic", "programming"],
  topics: [["take it or leave it", "paths in a grid", "knapsack"], ["coins", "edit distance", "rising line"]],
  example: "Running example: a thief, a bag, some coins and two words",
  blurb: "Four questions for every DP, then house robber, grid paths, knapsack, coin change, edit distance and the longest rising line.", lesson: "dp-1d",
  covers: "dynamic programming patterns, state, transition, base case and order, house robber, climbing stairs, unique paths, minimum path sum, 0/1 knapsack, partition equal subset sum, unbounded knapsack, coin change, longest common subsequence, edit distance, longest increasing subsequence with binary search",
  intro: "Dynamic programming feels like a trick until you ask the same four questions each time: what is the state, what are the choices, where does it start, in which order do I fill it?",
  points: ["The four questions", "Rob houses, but never two neighbours", "One line of code decides 0/1 or endless", "Change one word into another", "The longest rising line in n log n"],
  scenes: [
    {
      name: "House robber", h2: "Take it, or leave it",
      simple: "A thief walks along a street. He may never rob two neighbours. At each house he asks: take this one plus the best of two houses before, or skip it and keep the best of the last house?",
      tech: "The four questions. **State**: `dp[i]` = the best sum from the first `i` houses. **Choice**: `dp[i] = max(dp[i-1], dp[i-2] + money[i])`. **Start**: `dp[0] = 0`. **Order**: left to right. Only the last two values are needed, so two variables are enough: **O(n)** time, **O(1)** memory. **Climbing stairs** has the same shape with a plus: the number of ways is `dp[i-1] + dp[i-2]`. Houses in a **circle**: solve it twice, once without the first and once without the last. In the interview write the recursion first, then add a memo, then the table.",
      say: "I define the state, the transition, the base case and the order. For house robber: dp of i is the max of skipping it or taking it plus dp of i minus two, with two variables for constant space.",
      draw: k => `
        ${[2, 7, 9, 3, 1].map((v, i) => k.box('h' + i, -440 + i * 130, -270, 114, 100, k.in(-383 + i * 130, -205, v, 's44 m'), k.C.lblue, 8) + k.line('r' + i + 'a', -445 + i * 130, -270, -383 + i * 130, -318, k.C.ink, 6) + k.line('r' + i + 'b', -383 + i * 130, -318, -321 + i * 130, -270, k.C.ink, 6)).join('')}
        ${k.t('dt', 345, -103, 'best until here', 's28 cd')}${k.cells('d', [2, 7, 11, 11, 12], -440, -150, 130, { h: 74, fs: 38, fill: k.C.lgreen })}
        ${k.seq('c', 0, -20, ['7: max(2, 0 + 7) = 7', '9: max(7, 2 + 9) = 11', '3: max(11, 7 + 3) = 11', '1: max(11, 11 + 1) = 12'], 's40 m')}
        ${[['state', 'best of the first i'], ['choice', 'take or skip'], ['start', '0 houses: 0'], ['order', 'left to right']].map(([n, d], i) => k.box('k' + i, -460 + i * 232, 30, 220, 115, k.in(-350 + i * 232, 80, n, 's34') + k.in(-350 + i * 232, 122, d, 's23 cd'), k.C.lamber)).join('')}
        ${k.t('t', 0, 205, 'only the last two numbers are needed', 's32')}${k.t('e', 0, 285, 'max(skip it, take it + two back)', 's40 m cg')}`,
      anim: a => { for (let i = 0; i < 5; i++) { a.pop('h' + i, 0.4 + i * 0.12); a.draw(`r${i}a r${i}b`, 0.7 + i * 0.12, 0.2); } a.fin('dt', 1.6); a.pop('d_0', 1.8); [1, 2, 3, 4].forEach((i, n) => { a.seq('c', n, 2.6 + n * 1.1); a.pop('d_' + i, 2.9 + n * 1.1); }); a.fill('h0 h2 h4', 7, 'focus'); a.pop('k0 k1 k2 k3', 7.4, 0.2); a.fin('t', 8.8); a.fin('e', 9.6); }
    },
    {
      name: "Grid paths", h2: "How many ways through the grid?",
      simple: "You may only go right or down. To stand on a square, you came from above or from the left. So the number of ways is just these two numbers added.",
      tech: "`dp[r][c] = dp[r-1][c] + dp[r][c-1]`. The first row and column are all 1. **Minimum path sum**: the same, with `min(up, left) + grid[r][c]`. A **wall** gets 0. Time O(rows · cols), and one row is enough memory: `row[c] += row[c-1]`. If you may go in **all four** directions, DP does not work, because there is no order: use BFS or Dijkstra. To print the way, go back from the end. **Triangle**, **maximal square** (`min` of three neighbours + 1) and dungeon games are the same family.",
      say: "Each cell depends on the one above and the one on the left, so I fill row by row and keep a single row. With moves in all directions there is no fill order, so I use BFS or Dijkstra.",
      draw: k => {
        const D = Array.from({ length: 4 }, () => Array(5).fill(1)); for (let r = 1; r < 4; r++) for (let c = 1; c < 5; c++) D[r][c] = D[r - 1][c] + D[r][c - 1];
        return D.map((row, r) => row.map((v, c) => k.box(`g${r}${c}`, -450 + c * 100, -310 + r * 92, 94, 86, k.in(-403 + c * 100, -254 + r * 92, v, 's36 m'), k.C.card, 8)).join('')).join('') +
          k.box('f', 90, -310, 370, 170, k.in(275, -262, 'from above', 's32') + k.in(275, -215, '+ from the left', 's32') + k.in(275, -165, '10 = 4 + 6', 's36 m cg'), k.C.lgreen) + k.box('m', 90, -125, 370, 170, k.in(275, -77, 'cheapest way:', 's32') + k.in(275, -30, 'min(up, left)', 's32 m') + k.in(275, 18, '+ this square', 's30'), k.C.lblue) +
          k.box('w', -460, 95, 920, 84, k.in(-190, 149, 'four directions?', 's34') + k.in(210, 149, 'no order: BFS or Dijkstra', 's32 ct'), k.C.lterra) + k.t('e', 0, 270, 'where can I come from? add them up', 's38 cg');
      },
      anim: a => { a.pop([0, 1, 2, 3, 4].map(c => 'g0' + c).join(' '), 0.4, 0.06); a.pop('g10 g20 g30', 0.9, 0.06); let t = 1.6; for (let r = 1; r < 4; r++) for (let c = 1; c < 5; c++) { a.pop(`g${r}${c}`, t); t += 0.28; } a.fill('g12 g21', 3, 'lamber'); a.pop('f', 5.4); a.fill('g34', 6, 'lgreen'); a.pop('m', 7); a.pop('w', 8.2); a.fin('e', 9.4); }
    },
    {
      name: "Knapsack", h2: "The bag: 0/1 knapsack",
      simple: "A bag holds 5 kilos. For each thing there is one question: do I put it in or not? For every size of the bag you remember the best value.",
      tech: "`dp[w]` = best value with weight `w`. For each item: `dp[w] = max(dp[w], dp[w - weight] + value)`. With **one** array you must go through the weights **backwards**, otherwise you take the same thing twice. O(items · capacity). Many questions hide it: **partition equal subset sum** (can I reach half of the sum?), **target sum**, \"last stone weight\". There the value is only true or false. This is **pseudo-polynomial**: with a capacity of a billion it is too slow. **Greedy** by value per kilo is wrong here, only right if you may cut the things.",
      say: "0/1 knapsack: for each item iterate capacity downwards so each item is used at most once. Subset sum and partition are the boolean version. Greedy by ratio only works for the fractional case.",
      draw: k => `
        ${[['tea', 1, 1], ['pot', 3, 4], ['cake', 4, 5]].map(([n, w, v], i) => k.box('i' + i, -460, -310 + i * 82, 290, 70, k.in(-400, -264 + i * 82, n, 's30') + k.in(-315, -264 + i * 82, w + ' kg', 's27 cd') + k.in(-215, -264 + i * 82, v, 's34 m cg'), k.C.lblue, 10)).join('')}
        ${[0, 1, 2, 3, 4, 5].map((w, c) => k.t('w' + c, -92 + c * 96, -325, w + ' kg', 's23 cd')).join('')}
        ${[[0, 1, 1, 1, 1, 1], [0, 1, 1, 4, 5, 5], [0, 1, 1, 4, 5, 6]].map((row, r) => k.cells('r' + r, row, -140, -310 + r * 82, 96, { h: 70, fs: 34, fill: r === 2 ? k.C.lgreen : k.C.card })).join('')}
        ${k.box('b', -460, -40, 450, 110, k.in(-235, 8, 'backwards: 5, 4, 3 ...', 's32') + k.in(-235, 52, 'each thing once', 's28 cg'), k.C.lgreen)}${k.box('f', 10, -40, 450, 110, k.in(235, 8, 'forwards: 1, 2, 3 ...', 's32') + k.in(235, 52, 'as often as you like', 's28 ca'), k.C.lamber)}
        ${k.t('g', 0, 125, 'pot + tea = 5 in 4 kg, cake + tea = 6 in 5 kg', 's32')}
        ${k.box('h', -460, 155, 920, 80, k.in(0, 206, 'can I split the numbers into two equal halves? the same table', 's31'), k.C.lpurple, 14)}
        ${k.t('e', 0, 305, 'in or out, for every size of the bag', 's38 cg')}`,
      anim: a => { a.fin('w0 w1 w2 w3 w4 w5', 0.4); for (let r = 0; r < 3; r++) { a.pop('i' + r, 0.8 + r * 1.6); a.pop([0, 1, 2, 3, 4, 5].map(c => `r${r}_${c}`).join(' '), 1.2 + r * 1.6, 0.08); } a.flash('r2_5', 5.6, 'terra', 3); a.fin('g', 6); a.pop('b', 7); a.pop('f', 7.6); a.pop('h', 8.6); a.fin('e', 9.8); }
    },
    {
      name: "Coins", h2: "Coins: use them as often as you like",
      simple: "How do you pay 6 with coins of 1, 3 and 4? The greedy seller gives 4, 1, 1. That is three coins. But 3 and 3 are only two.",
      tech: "**Coin change**: `dp[a] = min(dp[a - coin] + 1)` over all coins, `dp[0] = 0`, all others start at infinity. O(amount · coins). Now go **forwards**, because each coin may be used again: **unbounded** knapsack. **Count the ways**: `dp[a] += dp[a - coin]`. Here the order of the loops matters. Coins **outside**: 1+3 and 3+1 count as **one** way (combinations). Amount outside: they count as two (permutations). Many people fail at this detail. Greedy works for the usual coins of a country, but not for every set.",
      say: "dp of amount is the minimum over coins of dp of amount minus coin, plus one. For counting combinations the coin loop is the outer one, for permutations the amount loop.",
      draw: k => `
        ${[0, 1, 2, 3, 4, 5, 6].map(i => k.t('a' + i, -390 + i * 110, -290, i, 's28 cd m')).join('')}${k.cells('d', [0, 1, 2, 1, 1, 2, 2], -440, -270, 100, { h: 84, fs: 42, gap: 10, fill: k.C.lgreen })}
        ${k.path('p0', 'M270,-180 C250,-110 -20,-110 -50,-178', k.C.green, 6)}${k.t('p0t', 110, -98, '+ one coin of 3', 's28 cg')}
        ${k.box('g', -460, -65, 450, 100, k.in(-235, -20, 'greedy: 4 + 1 + 1', 's34') + k.in(-235, 20, 'three coins', 's28 ct'), k.C.lterra)}${k.box('b', 10, -65, 450, 100, k.in(235, -20, 'table: 3 + 3', 's34') + k.in(235, 20, 'two coins', 's28 cg'), k.C.lgreen)}
        ${k.code('c', -460, 60, ['for (const coin of coins)            // coins outside', '  for (let a = coin; a <= n; a++)    // forwards', '    ways[a] += ways[a - coin]        // 1+3 and 3+1: one way'], 920, 24)}
        ${k.t('t', 0, 245, 'amount outside: 1+3 and 3+1 are two ways', 's32 ca')}${k.t('e', 0, 315, 'the order of the loops changes the question', 's36 cg')}`,
      anim: a => { a.fin('a0 a1 a2 a3 a4 a5 a6', 0.4); a.pop('d_0', 0.7); for (let i = 1; i < 7; i++) a.pop('d_' + i, 1.1 + i * 0.45); a.draw('p0', 4.4, 0.6); a.fin('p0t', 4.9); a.flash('d_3', 5, 'green', 1); a.pop('g', 6); a.pop('b', 6.6); a.pop('c', 7.6); a.hl('c', 0, 8, 24); a.hl('c', 1, 8.5, 24); a.hl('c', 2, 9, 24); a.fin('t', 9.5); a.fin('e', 10.2); }
    },
    {
      name: "Two words", h2: "Change one word into another",
      simple: "From \"cat\" to \"cart\": put one letter in. Each step costs one. You compare the beginnings of both words, and ask only about the last letter.",
      tech: "**Edit distance**: `dp[i][j]` = steps to change the first `i` letters into the first `j`. Same last letter: `dp[i-1][j-1]`. Different: `1 + min(` delete `dp[i-1][j]`, insert `dp[i][j-1]`, replace `dp[i-1][j-1] )`. First row and column: 0, 1, 2, 3. O(n·m). The **longest common subsequence** is the sister: same letter `1 + dp[i-1][j-1]`, otherwise `max(up, left)`. That is how `git diff` shows changes. When you see **two strings** and \"minimum\" or \"longest\", think of a table with both words on the sides.",
      say: "With two strings I use a 2D table over prefixes. Equal last characters take the diagonal, otherwise one plus the minimum of insert, delete and replace. LCS is the same table with max.",
      draw: k => {
        const A = 'cat', B = 'cart', D = [[0, 1, 2, 3, 4], [1, 0, 1, 2, 3], [2, 1, 0, 1, 2], [3, 2, 1, 1, 1]];
        return ['', ...B].map((l, c) => k.t('b' + c, -302 + c * 88, -290, l, 's38 m ca')).join('') + ['', ...A].map((l, r) => k.t('a' + r, -400, -218 + r * 82, l, 's38 m ca')).join('') + D.map((row, r) => row.map((v, c) => k.box(`d${r}${c}`, -345 + c * 88, -270 + r * 82, 82, 76, k.in(-304 + c * 88, -220 + r * 82, v, 's36 m'), k.C.card, 8)).join('')).join('') +
          [['same letter', 'take the diagonal', 'lgreen'], ['delete', '1 + above', 'lterra'], ['insert', '1 + left', 'lblue'], ['replace', '1 + diagonal', 'lamber']].map(([n, d, c], i) => k.box('k' + i, 130, -310 + i * 92, 330, 78, k.in(215, -262 + i * 92, n, i ? 's29' : 's25') + k.in(370, -262 + i * 92, d, i ? 's25 cd' : 's20 cd'), k.C[c], 12)).join('') +
          k.t('r', -130, 110, 'cat to cart: 1 step', 's34 cg') + k.t('t', 0, 190, 'git diff uses its sister: longest common part', 's32') + k.t('e', 0, 275, 'two words: put them on the sides of a table', 's38 cg');
      },
      anim: a => { a.fin('b1 b2 b3 b4 a1 a2 a3', 0.4); a.pop('d00 d01 d02 d03 d04 d10 d20 d30', 0.8, 0.05); let t = 1.8; for (let r = 1; r < 4; r++) for (let c = 1; c < 5; c++) { a.pop(`d${r}${c}`, t); t += 0.25; } a.pop('k0', 5.2); a.fill('d11 d22', 5.4, 'lgreen'); a.pop('k2', 6); a.fill('d23', 6.2, 'lblue'); a.pop('k1', 6.8); a.pop('k3', 7.3); a.fill('d34', 7.8, 'lgreen'); a.fin('r', 8); a.fin('t', 8.8); a.fin('e', 9.6); }
    },
    {
      name: "Rising line", h2: "The longest rising line",
      simple: "People stand in a row. How many can stay so that each one is taller than the one before? For each new person: put him on the first pile whose top is not smaller. Count the piles.",
      tech: "**Longest increasing subsequence.** Simple DP: `dp[i]` = 1 + the best `dp[j]` with `j < i` and a smaller value: **O(n²)**. Faster: keep `tails`, where `tails[k]` is the **smallest** possible end of a rising line with length k + 1. For each number use **binary search**: replace the first tail that is `>=` it, or add it at the end. The number of tails is the answer: **O(n log n)**. Careful: `tails` itself is **not** the line. Other questions with it: Russian doll envelopes (sort by width, then height falling), longest chain.",
      say: "The quadratic DP looks at all smaller earlier elements. With a tails array and binary search it becomes O(n log n). tails gives the length, but it is not the actual subsequence.",
      draw: k => `
        ${k.cells('c', [4, 2, 5, 3, 7], -300, -300, 116, { h: 84, fs: 42, gap: 6 })}
        ${k.t('t', -430, -110, 'tails', 's30 cd')}${k.seq('v', -60, -100, ['4', '2', '2   5', '2   3', '2   3   7'], 's56 m')}
        ${k.box('l', 200, -180, 260, 120, k.in(330, -132, 'longest', 's28 cd') + k.in(330, -80, '3', 's52 cg'), k.C.lgreen)}
        ${[['4', 'first pile'], ['2', 'replaces 4'], ['5', 'new pile'], ['3', 'replaces 5'], ['7', 'new pile']].map(([n, d], i) => k.box('k' + i, -460 + i * 186, -25, 174, 96, k.in(-373 + i * 186, 18, n, 's36 m') + k.in(-373 + i * 186, 55, d, 's23 cd'), i % 2 && i < 4 ? k.C.lamber : k.C.lblue, 12)).join('')}
        ${k.box('a', -460, 100, 450, 90, k.in(-330, 156, 'n²', 's40 m') + k.in(-140, 155, 'look at all before', 's27 cd'), k.C.lterra)}${k.box('b', 10, 100, 450, 90, k.in(130, 156, 'n log n', 's36 m') + k.in(335, 155, 'binary search', 's28 cd'), k.C.lgreen)}
        ${k.t('q', 0, 240, 'tails is only the length, not always the line itself', 's30 ct')}${k.t('e', 0, 310, 'keep each end as small as possible', 's38 cg')}`,
      anim: a => { a.pop('c_0 c_1 c_2 c_3 c_4', 0.4, 0.08); a.fin('t', 1.2); for (let i = 0; i < 5; i++) { a.flash('c_' + i, 1.6 + i * 1.1, 'terra', 1); a.seq('v', i, 1.9 + i * 1.1); a.pop('k' + i, 1.9 + i * 1.1); } a.pop('l', 7.2); a.fill('c_1 c_3 c_4', 7.4, 'lgreen'); a.pop('a', 8.2); a.pop('b', 8.7); a.fin('q', 9.4); a.fin('e', 10.1); }
    }
  ],
  qa: [
    ["Which four questions do you ask for a DP?", "State, choices, start values, and the order of filling."],
    ["Why does 0/1 knapsack go backwards with one array?", "So the same thing is not taken twice."],
    ["Coins outside or amount outside: what is the difference?", "Coins outside counts combinations. Amount outside counts orders too."],
    ["What are the three steps in edit distance?", "Insert, delete and replace. Each costs one."],
    ["How do you find the LIS length in O(n log n)?", "Keep the smallest tail for each length and use binary search."]
  ]
});
