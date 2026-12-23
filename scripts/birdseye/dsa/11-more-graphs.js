BE.chapter({
  n: 11, title: "More graphs", lines: ["More", "graphs"],
  topics: [["grid as a graph", "two colours", "union find"], ["cheapest network", "negative roads", "which algorithm"]],
  example: "Running example: villages, roads and water pipes",
  blurb: "Grids and many starting points, two colours and cycles, union find, the cheapest network, negative weights, and a table for choosing.", lesson: "union-find",
  covers: "grid BFS and DFS, number of islands, multi-source BFS, rotting oranges, bipartite graph, cycle detection, union find with path compression and union by size, minimum spanning tree, Kruskal and Prim, Bellman-Ford, negative cycles, Floyd-Warshall, 0-1 BFS, A star",
  intro: "You already know BFS, DFS and Dijkstra. Interviewers now hide the graph: in a grid, in a list of friends, in currency prices. Finding the graph is half of the answer.",
  points: ["A grid is a graph without drawing it", "Fire that starts in three places", "Are these two in the same family?", "Connect all villages for the least money", "When Dijkstra gives a wrong answer"],
  scenes: [
    {
      name: "Islands", h2: "A grid is a graph: islands",
      simple: "You fly over a map. You see land, drop water colour on it, and it flows to all land that touches. Then you look for the next dry piece. Each time you pour, count one island.",
      tech: "Each cell is a node, the four neighbours are its edges. **Number of islands**: walk over all cells. If it is land and not visited, `count++` and mark the whole piece with **DFS** or **BFS**. Every cell is visited a constant number of times: **O(rows · cols)**. Mark a cell when you **put it in** the queue, not when you take it out, or it is added twice. A direction list `[[0,1],[1,0],[0,-1],[-1,0]]` keeps the code short. Ask if **diagonal** counts, and if you may **change** the input. A huge grid with DFS can overflow the call stack.",
      say: "I treat cells as nodes with four neighbours, scan the grid, and flood fill from each unvisited land cell. O(rows times columns). I mark a cell when it is enqueued, not when it is dequeued.",
      draw: k => {
        const G = ['11000', '11001', '00100', '00011'], isl = { '0,0': 0, '0,1': 0, '1,0': 0, '1,1': 0, '1,4': 1, '2,2': 2, '3,3': 3, '3,4': 3 };
        return G.map((r, y) => r.split('').map((c, x) => k.box(`c${y}${x}`, -450 + x * 88, -300 + y * 88, 82, 82, '', c === '1' ? k.C.depth : k.C.lblue, 8)).join('')).join('') + k.seq('n', 260, -190, ['1', '2', '3', '4'], 's64 cg') + k.t('nt', 260, -130, 'islands', 's32 cd') +
          k.box('d', 110, -90, 340, 130, k.in(280, -42, 'mark it when it goes', 's28') + k.in(280, 0, 'into the queue', 's28'), k.C.lamber) +
          k.code('q', -460, 80, ['for (const [dy, dx] of [[0,1],[1,0],[0,-1],[-1,0]])', '  if (grid[y + dy]?.[x + dx] === "1") visit(y + dy, x + dx)'], 920, 25) + k.t('t', 0, 228, 'does a corner count? ask', 's32 ct') + k.t('e', 0, 295, 'each new piece of land: one more island', 's36 cg');
      },
      anim: a => { a.pop([0, 1, 2, 3].flatMap(y => [0, 1, 2, 3, 4].map(x => `c${y}${x}`)).join(' '), 0.4, 0.03); a.fin('nt', 1.6); a.fill('c00', 1.8, 'lgreen'); a.fill('c01 c10', 2.1, 'lgreen'); a.fill('c11', 2.4, 'lgreen'); a.seq('n', 0, 2.4); a.fill('c14', 3.4, 'focus'); a.seq('n', 1, 3.4); a.fill('c22', 4.4, 'lpurple'); a.seq('n', 2, 4.4); a.fill('c33', 5.4, 'lterra'); a.fill('c34', 5.7, 'lterra'); a.seq('n', 3, 5.7); a.pop('d', 6.6); a.pop('q', 7.4); a.fin('t', 8.6); a.fin('e', 9.5); }
    },
    {
      name: "Many starts", h2: "Start in many places at once",
      simple: "Three fires start in a field at the same time. You do not calculate each fire alone. You look minute by minute: everything next to a fire burns now.",
      tech: "**Multi-source BFS**: put **all** starting cells into the queue at the beginning with distance 0. Then it is a normal BFS, level by level. Each cell gets the distance to its **nearest** start. **Rotting oranges**: the number of levels is the number of minutes. If something fresh is left, answer -1. **Walls and gates**, \"distance to the nearest zero\", \"how far is the nearest hospital\" are the same question. The slow way, one BFS for each start, costs O(starts · cells). This one costs **O(cells)**. Often it helps to turn the question around: start from the **goals**.",
      say: "I push all sources into the queue at distance zero and run a single BFS. Every cell gets the distance to its nearest source in O(cells) instead of one search per source.",
      draw: k => {
        const S = [[0, 0], [3, 4], [0, 5]], R = 4, C = 7, D = {}; for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) D[`${y}${x}`] = Math.min(...S.map(([a, b]) => Math.abs(a - y) + Math.abs(b - x)));
        return Object.entries(D).map(([p, d]) => k.box('c' + p, -455 + p[1] * 86, -310 + p[0] * 86, 80, 80, k.in(-415 + p[1] * 86, -258 + p[0] * 86, d, 's34 m'), k.C.card, 8)).join('') + k.seq('m', 320, -200, ['minute 0', 'minute 1', 'minute 2', 'minute 3'], 's40') + k.t('mt', 320, -140, 'three starts,', 's28 cd') + k.t('mt2', 320, -100, 'one search', 's28 cg') +
          [['oranges', 'levels = minutes'], ['gates', 'nearest zero'], ['hospitals', 'start from the goals']].map(([n, d], i) => k.box('k' + i, -460 + i * 310, 65, 296, 110, k.in(-312 + i * 310, 113, n, 's34') + k.in(-312 + i * 310, 155, d, 's27 cd'), k.C.lblue)).join('') + k.t('e', 0, 255, 'all starts into the queue, distance 0', 's40 cg');
      },
      anim: a => { const S = [[0, 0], [3, 4], [0, 5]], D = {}; for (let y = 0; y < 4; y++) for (let x = 0; x < 7; x++) (D[Math.min(...S.map(([q, w]) => Math.abs(q - y) + Math.abs(w - x)))] ||= []).push(`c${y}${x}`); a.fin(Object.values(D).flat().join(' '), 0.4, 0.45); a.fin('mt mt2', 1); [['0', 'focus'], ['1', 'lterra'], ['2', 'lamber'], ['3', 'lgreen']].forEach(([d, c], i) => { if (!D[d]) return; a.seq('m', i, 1.6 + i * 1.2); a.pop(D[d].join(' '), 1.6 + i * 1.2); a.fill(D[d].join(' '), 1.6 + i * 1.2, c); }); a.pop('k0', 6.6); a.pop('k1', 7.2); a.pop('k2', 7.8); a.fin('e', 9); }
    },
    {
      name: "Two colours", h2: "Two colours, and cycles",
      simple: "You must seat guests at two tables, and enemies must not sit together. Put the first one left, all his enemies right, their enemies left. If two enemies land at one table, it is impossible.",
      tech: "**Bipartite**: can you colour the graph with **two** colours, so that neighbours differ? BFS or DFS: give each neighbour the other colour. A conflict means no. It fails exactly when there is a cycle with an **odd** length. **Cycle, undirected**: you meet a visited node that is **not the parent**. **Cycle, directed**: that is not enough. You need three states: not visited, **on the current path**, finished. Meeting a node on the current path is a cycle. That is \"course schedule\" and a circular import. Start again for each part of the graph, because it may not be connected.",
      say: "I two-colour with BFS; an odd cycle causes a conflict. For cycles in directed graphs I use three states, and an edge to a node on the current path is a cycle. In undirected graphs I ignore the parent.",
      draw: k => {
        const P = [[-400, -230], [-240, -300], [-240, -130], [-80, -215]], Q = [[130, -250], [290, -300], [420, -190], [250, -120]];
        return [[0, 1], [0, 2], [1, 3], [2, 3]].map(([a, b], i) => k.line('l' + i, ...P[a], ...P[b], k.C.ink, 5)).join('') + P.map(([x, y], i) => k.node('p' + i, x, y, 'ABCD'[i], 38, k.C.card, 34)).join('') + k.t('pt', -240, -40, 'even circle: works', 's30 cg') +
          [[0, 1], [1, 2], [2, 3], [3, 1]].map(([a, b], i) => { const [x1, y1] = Q[a], [x2, y2] = Q[b], L = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / L, v = (y2 - y1) / L; return k.arrow('m' + i, x1 + u * 44, y1 + v * 44, x2 - u * 46, y2 - v * 46, k.C.ink, 5, 16); }).join('') + Q.map(([x, y], i) => k.node('q' + i, x, y, i + 1, 38, k.C.card, 34)).join('') + k.t('qt', 280, -40, 'arrow back to the path: a cycle', 's28 ct') +
          [['not visited', 'card'], ['on the path', 'focus'], ['finished', 'lgreen']].map(([s, c], i) => k.box('s' + i, -440 + i * 300, 15, 270, 76, k.in(-305 + i * 300, 64, s, 's32'), k.C[c], 38)).join('') +
          k.box('u', -460, 125, 450, 100, k.in(-235, 168, 'undirected', 's32') + k.in(-235, 207, 'visited, and not my parent', 's26 cd'), k.C.lblue) + k.box('d', 10, 125, 450, 100, k.in(235, 168, 'directed', 's32') + k.in(235, 207, 'still on the current path', 's26 cd'), k.C.lblue) + k.t('e', 0, 295, 'two tables work, unless a circle is odd', 's38 cg');
      },
      anim: a => { a.pop('p0 p1 p2 p3', 0.4, 0.1); a.draw('l0 l1 l2 l3', 0.8, 0.3); a.fill('p0', 1.6, 'lgreen'); a.fill('p1 p2', 2.2, 'focus'); a.fill('p3', 2.8, 'lgreen'); a.fin('pt', 3.2); a.pop('q0 q1 q2 q3', 4, 0.1); a.arr('m0 m1 m2 m3', 4.4, 0.2); a.pop('s0 s1 s2', 5.2, 0.15); a.fill('q0', 5.8, 'focus'); a.fill('q1', 6.2, 'focus'); a.fill('q2', 6.6, 'focus'); a.fill('q3', 7, 'focus'); a.flash('q1', 7.4, 'terra', 5); a.fin('qt', 7.6); a.pop('u', 8.4); a.pop('d', 8.9); a.fin('e', 9.8); }
    },
    {
      name: "Union find", h2: "Union find: the same family?",
      simple: "Everybody knows only his father. To see if two people are from one family, both go up to the oldest one. If it is the same man, they are family. To join two families, one old man gets the other as his father.",
      tech: "An array `parent`. `find(x)` goes up to the root. `union(a, b)` connects the two roots. Two tricks make it nearly **O(1)** per step: **path compression** (on the way hang everybody directly under the root) and **union by size** (the small tree under the big one). The exact name is the inverse Ackermann function, in practice below 5. Use it when edges **arrive one by one**: friend groups, \"is it connected now?\", an edge that makes a **cycle** (both ends already have the same root), merging accounts, Kruskal. It cannot **remove** an edge.",
      say: "Union find keeps a forest of parents. With path compression and union by size, find and union are almost constant. If both ends of an edge have the same root, that edge closes a cycle.",
      draw: k => {
        const A = { a: [-330, -270], b: [-410, -160], c: [-250, -160], d: [-250, -50] }, B = { x: [-20, -270], y: [-20, -160] };
        return k.line('ab', -330, -236, -410, -194, k.C.ink, 5) + k.line('ac', -330, -236, -250, -194, k.C.ink, 5) + k.line('cd', -250, -126, -250, -84, k.C.ink, 5) + k.line('xy', -20, -236, -20, -194, k.C.ink, 5) + k.path('ax', 'M-292,-280 Q-180,-330 -58,-280', k.C.green, 6) + k.path('ad', 'M-296,-248 Q-180,-160 -222,-76', k.C.green, 5) +
          Object.entries(A).map(([n, [x, y]]) => k.node('n' + n, x, y, n.toUpperCase(), 36, k.C.lblue, 32)).join('') + Object.entries(B).map(([n, [x, y]]) => k.node('n' + n, x, y, n.toUpperCase(), 36, k.C.lamber, 32)).join('') +
          k.box('q0', 110, -310, 350, 92, k.in(285, -253, 'find(D) = A', 's32 m'), k.C.lblue, 12) + k.box('q1', 110, -205, 350, 92, k.in(285, -148, 'union(D, Y)', 's32 m'), k.C.lgreen, 12) + k.box('q2', 110, -100, 350, 92, k.in(285, -43, 'edge B-X? a cycle', 's29'), k.C.lterra, 12) +
          k.code('c', -460, 25, ['const find = x => p[x] === x ? x : (p[x] = find(p[x]))', 'const union = (a, b) => { p[find(b)] = find(a) }'], 920, 27) +
          [['compress', 'hang under the root', 'lgreen'], ['by size', 'small under big', 'lgreen']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 470, 155, 450, 80, k.in(-370 + i * 470, 206, n, 's30') + k.in(-140 + i * 470, 206, d, 's25 cd'), k.C[c], 12)).join('') + k.t('e', 0, 300, 'the same root: the same family', 's38 cg');
      },
      anim: a => { a.pop('na nb nc nd', 0.4, 0.08); a.draw('ab ac cd', 0.8, 0.2); a.pop('nx ny', 1.2, 0.08); a.draw('xy', 1.5, 0.2); a.pop('q0', 2.2); a.flash('nd', 2.6, 'green', 1); a.flash('nc', 3, 'green', 1); a.flash('na', 3.4, 'green', 1); a.out('cd', 4); a.draw('ad', 4, 0.4); a.pop('q1', 5); a.draw('ax', 5.5, 0.5); a.fill('nx ny', 6, 'lblue'); a.pop('q2', 6.8); a.pop('c', 7.6); a.pop('k0', 8.4); a.pop('k1', 8.9); a.fin('e', 9.8); }
    },
    {
      name: "Cheapest network", h2: "Connect all villages for the least money",
      simple: "Five villages need water. You have a price for each possible pipe. Take the cheapest pipe first. Skip a pipe if both villages are already connected. Stop when all are connected.",
      tech: "A **minimum spanning tree** connects all `n` nodes with **n - 1** edges and the smallest sum. **Kruskal**: sort the edges, take each one if union find says \"two different groups\". O(E log E), good for few edges. **Prim**: start anywhere and always add the cheapest edge that leaves the group, with a **heap**: O(E log V), good for many edges. Both are **greedy** and still right. Careful: an MST is **not** a shortest path tree. The way between two villages can be longer than Dijkstra's way. Typical: \"min cost to connect all points\", and clusters.",
      say: "Kruskal sorts edges and uses union find to skip those that close a cycle; Prim grows one tree with a heap. An MST minimises the total weight, not the distance between two nodes.",
      draw: k => {
        const P = { A: [-400, -210], B: [-240, -300], C: [-90, -200], D: [-190, -70], E: [-360, -60] }, E = [['A', 'B', 2], ['B', 'C', 3], ['C', 'D', 4], ['D', 'E', 1], ['A', 'E', 5], ['B', 'D', 7]];
        return E.map(([a, b, w]) => k.line(a + b, ...P[a], ...P[b], k.C.depth, 5) + k.line('g' + a + b, ...P[a], ...P[b], k.C.green, 10)).join('') + E.map(([a, b, w]) => k.pill('w' + a + b, (P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2, w, k.C.card, 26)).join('') + Object.entries(P).map(([n, [x, y]]) => k.node('n' + n, x, y, n, 34, k.C.lblue, 32)).join('') +
          [['D-E', 1, 1], ['A-B', 2, 1], ['B-C', 3, 1], ['C-D', 4, 1], ['A-E', 5, 0]].map(([s, w, o], i) => k.box('r' + i, 60, -315 + i * 66, 330, 56, k.in(150, -276 + i * 66, s, 's29 m') + k.in(280, -276 + i * 66, w, 's30 m'), o ? k.C.lgreen : k.C.lterra, 10) + (o ? k.ok('o' + i, 425, -287 + i * 66, 22) : k.no('o' + i, 425, -287 + i * 66, 22))).join('') + k.t('s', 225, 60, 'sum: 10', 's38 cg') +
          [['Kruskal', 'sort, then union find', 'lblue'], ['Prim', 'grow one group, heap', 'lamber']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 470, 95, 450, 100, k.in(-375 + i * 470, 156, n, 's34') + k.in(-145 + i * 470, 155, d, 's24 cd'), k.C[c])).join('') + k.t('t', 0, 245, 'n villages: n - 1 pipes', 's32') + k.t('e', 0, 312, 'the smallest sum, not the shortest way', 's36 ct');
      },
      anim: a => { a.pop('nA nB nC nD nE', 0.4, 0.08); a.draw('AB BC CD DE AE BD', 0.9, 0.3); a.pop('wAB wBC wCD wDE wAE wBD', 1.2, 0.05); ['DE', 'AB', 'BC', 'CD'].forEach((e, i) => { a.pop('r' + i, 2.2 + i * 1); a.draw('g' + e, 2.5 + i * 1, 0.4); a.pop('o' + i, 2.7 + i * 1); }); a.pop('r4', 6.3); a.pop('o4', 6.8); a.fin('s', 7.2); a.pop('k0', 7.9); a.pop('k1', 8.4); a.fin('t', 9); a.fin('e', 9.8); }
    },
    {
      name: "Which one", h2: "Negative roads, and a table to choose",
      simple: "A road where you earn money: walk it! Dijkstra thinks that a finished village is finished. A road with a prize later can make the way cheaper, and he does not look back.",
      tech: "**Bellman-Ford**: relax **all** edges `n - 1` times: O(V·E). It allows negative weights, and if something still improves in round `n`, there is a **negative cycle**. That is also how you find **arbitrage** in currency prices (with logarithms). With \"**at most K stops**\", do only K + 1 rounds. **Floyd-Warshall**: all pairs, O(V³), three short loops, for up to about 400 nodes. **0-1 BFS**: weights only 0 and 1, use a deque: O(V + E). **A***: Dijkstra plus a guess of the remaining way, used in maps and games.",
      say: "BFS for equal weights, 0-1 BFS for zero and one, Dijkstra for non-negative weights, Bellman-Ford for negative weights or a limit on edges, and Floyd-Warshall for all pairs in small graphs.",
      draw: k => [['all roads the same', 'BFS', 'V + E', 'lgreen'], ['only 0 and 1', '0-1 BFS', 'V + E', 'lgreen'], ['prices, not negative', 'Dijkstra', 'E log V', 'lblue'], ['negative prices', 'Bellman-Ford', 'V x E', 'lterra'], ['at most K stops', 'Bellman-Ford', 'K x E', 'lamber'], ['every pair', 'Floyd-Warshall', 'V x V x V', 'lpurple'], ['a map with a goal', 'A*', 'guess helps', 'lblue']].map(([q, n, o, c], i) => k.box('q' + i, -460, -325 + i * 78, 400, 64, k.in(-260, -283 + i * 78, q, 's29'), k.C.card, 10) + k.arrow('a' + i, -52, -293 + i * 78, -8, -293 + i * 78, k.C.ink, 4, 14) + k.box('n' + i, 0, -325 + i * 78, 260, 64, k.in(130, -283 + i * 78, n, 's28'), k.C[c], 10) + k.t('o' + i, 370, -283 + i * 78, o, 's27 m cd')).join('') + k.t('e', 0, 285, 'look at the prices of the roads first', 's38 cg'),
      anim: a => { for (let i = 0; i < 7; i++) { a.pop('q' + i, 0.4 + i * 1.15); a.arr('a' + i, 0.7 + i * 1.15, 0.2); a.pop('n' + i, 0.9 + i * 1.15); a.fin('o' + i, 1.1 + i * 1.15); } a.fin('e', 9); }
    }
  ],
  qa: [
    ["When do you mark a cell as visited in BFS?", "When you put it into the queue, so it is not added twice."],
    ["How do you find the distance to the nearest of many starts?", "One BFS with all starts in the queue at distance 0."],
    ["How does union find see a cycle?", "Both ends of the new edge already have the same root."],
    ["Does an MST give the shortest way between two nodes?", "No. It gives the smallest total weight."],
    ["Which algorithm works with negative weights?", "Bellman-Ford. Dijkstra can be wrong there."]
  ]
});
