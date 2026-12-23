(function () {
  /* one small city map used by most scenes */
  const P = { A: [-340, -120], B: [-130, -250], C: [-130, 10], D: [110, -250], E: [110, 10], F: [330, -120] };
  const E = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'F'], ['C', 'D']];
  const edges = k => E.map(([a, b]) => k.line(a + b, P[a][0], P[a][1], P[b][0], P[b][1], k.C.ink, 5)).join('');
  const nodes = k => Object.keys(P).map(n => k.node('n' + n, P[n][0], P[n][1], n, 46, k.C.card, 38)).join('');
  const intro = a => { a.draw('AB AC BD CE DF EF CD', 0.4, 0.8); a.pop('nA nB nC nD nE nF', 0.6, 0.08); };

  BE.chapter({
    n: 6, title: "Graphs: things and connections", lines: ["Graphs: things", "and connections"],
    topics: [["nodes and edges", "adjacency list"], ["BFS", "DFS", "topological sort", "Dijkstra"]],
    example: "Running example: a small city with six places",
  blurb: "Adjacency lists, BFS, DFS, topological sort, Dijkstra, and how to pick one.", lesson: "graph-basics",
  covers: "adjacency list, BFS, DFS, topological sort with Kahn's algorithm, Dijkstra, union find, choosing the algorithm",
    intro: "Maps, friends, web links, course prerequisites and network cables are all graphs. Once you see the graph inside a question, a few algorithms solve most of it.",
    points: ["How to store a graph", "BFS for the fewest steps", "DFS for exploring everything", "Ordering tasks that depend on each other", "Dijkstra for the cheapest road"],
    scenes: [
      {
        name: "Store it", h2: "What a graph is, and how to store it",
        simple: "Places are dots and roads are lines. To store the map, write a list for each place: who are its neighbours?",
        tech: "A graph has **vertices** (nodes, V) and **edges** (E). Edges can be **directed** (one way) or undirected, and **weighted** (with a cost) or not. The **adjacency list** keeps the neighbours of each node. It uses O(V + E) memory and suits most problems. An **adjacency matrix** is a V × V table: it answers \"is there an edge?\" in O(1), but needs O(V²) memory. A grid is also a graph: each cell is joined to its neighbours.",
        say: "I store the graph as an adjacency list, because most graphs are sparse, and it uses O(V + E) memory.",
        draw: k => `${edges(k)}${nodes(k)}
          ${k.t('v', -340, -270, 'node', 's30 ct')}${k.t('e', 225, -245, 'edge', 's30 st ca')}
          ${k.code('c', -390, 110, ['A: [B, C]', 'B: [A, D]', 'C: [A, E, D]'], 370, 28)}${k.code('c2', 20, 110, ['D: [B, F, C]', 'E: [C, F]', 'F: [D, E]'], 370, 28)}
          ${k.t('t', 0, 330, 'adjacency list: each node knows its neighbours', 's32 cg')}`,
        anim: a => { intro(a); a.fin('v', 2); a.fill('nA', 2, 'lterra'); a.fin('e', 2.6); a.flash('nD nF', 2.7, 'focusD'); a.pop('c', 3.6); a.pop('c2', 4);
          [['A', 'nB nC', 'c', 0], ['B', 'nA nD', 'c', 1], ['C', 'nA nE nD', 'c', 2], ['F', 'nD nE', 'c2', 2]].forEach(([n, l, c, r], i) => { const t = 4.8 + i * 1.1; a.hl(c, r, t, 28); a.fill('n' + n, t, 'amber'); a.fill(l, t + 0.3, 'lgreen'); a.fill('n' + n + ' ' + l, t + 0.85, 'card'); }); a.fin('t', 9.6); }
      },
      {
        name: "BFS", h2: "BFS: the fewest steps",
        simple: "Drop a stone in water. The ring reaches near places first, then places farther away. So the first time it touches a place is the shortest way there.",
        tech: "**Breadth-first search** uses a **queue**. Start with the source, mark it as visited, and add its unvisited neighbours. All nodes at distance 1 come before those at distance 2. So BFS gives the **shortest path when every edge costs the same**. It takes **O(V + E)**. Mark a node as visited **when you add it** to the queue, not when you take it out, or it can be added many times.",
        say: "For fewest edges in an unweighted graph I use BFS with a queue and a visited set. It is O(V + E).",
        draw: k => `${edges(k)}<circle id="s${k.i}_w" cx="-340" cy="-120" r="10" fill="none" stroke="${k.C.blue}" stroke-width="7" opacity="0"/>${nodes(k)}
          ${k.pill('d0', -340, -45, '0', k.C.card, 28)}${k.pill('dB', -130, -325, '1', k.C.card, 28)}${k.pill('dC', -130, 88, '1', k.C.card, 28)}${k.pill('dD', 110, -325, '2', k.C.card, 28)}${k.pill('dE', 110, 88, '2', k.C.card, 28)}${k.pill('dF', 330, -45, '3', k.C.lgreen, 28)}
          ${k.t('q', -430, 190, 'queue', 's30 st')}${k.path('qb', 'M-310,145 H420 M-310,230 H420', k.C.ink, 5)}
          ${['A', 'B', 'C', 'D', 'E', 'F'].map((s, i) => k.node('q' + s, -260 + i * 110, 187, s, 35, k.C.amber, 30)).join('')}
          ${k.t('t', 0, 325, 'A to F: 3 steps is the shortest', 's36 cg')}`,
        anim: a => { intro(a); a.fin('q', 1.6); a.draw('qb', 1.6, 0.5); a.pop('qA d0', 2.2); a.fill('nA', 2.2, 'lblue');
          a.dim('qA', 3.2, 0.25); a.fill('nB nC', 3.6, 'lamber'); a.pop('dB dC', 3.6); a.pop('qB qC', 3.7, 0.15);
          a.dim('qB qC', 5, 0.25); a.fill('nD nE', 5.4, 'focus'); a.pop('dD dE', 5.4); a.pop('qD qE', 5.5, 0.15);
          a.dim('qD qE', 6.8, 0.25); a.fill('nF', 7.2, 'lgreen'); a.pop('dF qF', 7.2); a.bump('nF', 7.4, 1.25); a.fin('t', 8.2); }
      },
      {
        name: "DFS", h2: "DFS: go deep, then come back",
        simple: "You are in a maze. You follow one path until the end. If it is a dead end, you walk back to the last crossing and try another way.",
        tech: "**Depth-first search** uses recursion or a **stack**. It is also O(V + E). Use it to check **connectivity**, count islands, find **cycles**, and list all paths. It does **not** promise the shortest path. In a directed graph, a cycle exists if you reach a node that is still on the current path, so keep three states: new, in progress, done. Very deep graphs can overflow the call stack, so use your own stack there.",
        say: "I use DFS for connected components, cycles and all paths. For the shortest path in an unweighted graph I use BFS.",
        draw: k => `${edges(k)}${nodes(k)}${k.dot('d', -340, -120, k.C.terra, 20)}
          ${k.t('s', -430, 190, 'path', 's30 st')}${['A', 'B', 'D', 'F', 'E', 'C'].map((s, i) => k.node('p' + i, -290 + i * 115, 183, s, 38, k.C.lterra, 32)).join('')}
          ${k.t('t', 0, 275, 'dead end at C, so walk back', 's32 ct')}
          ${k.pill('p1', -230, 340, 'BFS: fewest steps', k.C.lblue, 28)}${k.pill('p2', 220, 340, 'DFS: explore everything', k.C.lterra, 28)}`,
        anim: a => { intro(a); a.fin('s', 1.7); const o = ['A', 'B', 'D', 'F', 'E', 'C'];
          o.forEach((n, i) => { const t = 2 + i * 0.9; if (i) a.fly('d', [P[o[i - 1]], P[n]], t - 0.55, 0.55, true); a.fill('n' + n, t, 'lterra'); a.pop('p' + i, t); });
          a.fin('t', 7.4); [5, 4, 3, 2, 1].forEach((x, i) => { a.fly('d', [P[o[x]], P[o[x - 1]]], 7.8 + i * 0.32, 0.3, true); a.dim('p' + x, 7.8 + i * 0.32, 0.25); }); a.pop('p1', 9.8); a.pop('p2', 10.2); }
      },
      {
        name: "Order", h2: "Topological sort: what comes first?",
        simple: "Socks before shoes, shirt before tie. Start with things that need nothing before them. After you do them, new things become free.",
        tech: "It works on a **directed graph without cycles** (a DAG). **Kahn's algorithm**: count the arrows coming into each node. Put all nodes with 0 in a queue. Take one, add it to the answer, and lower the count of its neighbours. When a count reaches 0, add that node. If some nodes are left at the end, there is a **cycle** and no valid order exists. It is O(V + E). Build tools and package managers use it.",
        say: "Dependencies mean topological sort. I use Kahn's algorithm with in-degree counts, and leftover nodes mean there is a cycle.",
        draw: k => {
          const Q = { HTML: [-330, -230], CSS: [-330, -20], JS: [-60, -230], React: [180, -130], App: [350, 40] };
          return `${k.arrow('a1', -245, -230, -125, -230)}${k.arrow('a2', 5, -215, 105, -160)}${k.arrow('a3', -255, -20, 280, 35)}${k.arrow('a4', 225, -90, 315, -5)}
          ${Object.keys(Q).map(n => k.pill('p' + n, Q[n][0], Q[n][1], n, k.C.card, 36)).join('')}
          ${k.t('c1', -330, -285, '0 before it', 's24 cg')}${k.t('c2', -330, 45, '0 before it', 's24 cg')}${k.t('c3', -60, -285, '1 before it', 's24 ct')}${k.t('c4', 180, -185, '1 before it', 's24 ct')}${k.t('c5', 350, 108, '2 before it', 's24 ct')}
          ${k.t('o', -440, 215, 'order', 's30 st')}${['HTML', 'CSS', 'JS', 'React', 'App'].map((n, i) => k.pill('o' + i, [-290, -150, -30, 115, 270][i], 205, n, k.C.lgreen, 34)).join('')}
          ${k.t('e', 0, 320, 'nodes left over? then there is a cycle', 's32 ct')}`; },
        anim: a => { a.pop('pHTML pCSS pJS pReact pApp', 0.4, 0.1); a.arr('a1 a2 a3 a4', 1.2); a.fin('c1 c2 c3 c4 c5', 2.2); a.fin('o', 3);
          a.fill('pHTML', 3.4, 'lgreen'); a.pop('o0', 3.6); a.dim('a1', 3.9, 0.2); a.dim('c3', 4, 0.2);
          a.fill('pCSS', 4.7, 'lgreen'); a.pop('o1', 4.9); a.dim('a3', 5.2, 0.2);
          a.fill('pJS', 6, 'lgreen'); a.pop('o2', 6.2); a.dim('a2 c4', 6.5, 0.2);
          a.fill('pReact', 7.3, 'lgreen'); a.pop('o3', 7.5); a.dim('a4 c5', 7.8, 0.2);
          a.fill('pApp', 8.6, 'lgreen'); a.pop('o4', 8.8); a.fin('e', 9.8); }
      },
      {
        name: "Dijkstra", h2: "Dijkstra: the cheapest road",
        simple: "Roads have different lengths. Always go next to the closest place you have not finished yet. When you find a shorter way to some place, write the better number.",
        tech: "**Dijkstra** keeps the best known distance to every node and a **min-heap**. Take the closest unfinished node, and **relax** its edges: if going through it is shorter, update the neighbour. With a binary heap it takes **O((V + E) log V)**. It needs **non-negative weights**. With negative edges use **Bellman-Ford**, and if every edge costs the same, plain BFS is enough. Maps use A*, which is Dijkstra plus a guess of the direction.",
        say: "For non-negative weights I use Dijkstra with a min-heap. I always expand the nearest unfinished node and relax its edges.",
        draw: k => {
          const G = { A: [-350, -90], B: [-60, -240], C: [-60, 60], D: [250, -90] };
          return `${k.line('ab', ...G.A, ...G.B, k.C.ink, 5)}${k.line('ac', ...G.A, ...G.C, k.C.ink, 5)}${k.line('cb', ...G.C, ...G.B, k.C.ink, 5)}${k.line('bd', ...G.B, ...G.D, k.C.ink, 5)}${k.line('cd', ...G.C, ...G.D, k.C.ink, 5)}
          ${k.path('best', 'M-350,-90 L-60,60 L-60,-240 L250,-90', k.C.green, 12)}
          ${Object.keys(G).map(n => k.node('n' + n, ...G[n], n, 48, k.C.card, 40)).join('')}
          ${k.pill('w1', -215, -185, '4', k.C.card, 30)}${k.pill('w2', -215, 5, '1', k.C.card, 30)}${k.pill('w3', -60, -90, '2', k.C.card, 30)}${k.pill('w4', 110, -190, '1', k.C.card, 30)}${k.pill('w5', 110, 10, '6', k.C.card, 30)}
          ${k.t('tA', -350, 0, '0', 's40 cg')}${k.seq('tB', 45, -270, ['4', '3'], 's40 ct')}${k.t('tC', -60, 160, '1', 's40 ct')}${k.seq('tD', 345, -78, ['7', '4'], 's40 ct')}
          ${k.seq('m', 0, 235, ['A is done: B = 4, C = 1', 'C is closest: B through C = 1 + 2 = 3', 'B is next: D through B = 3 + 1 = 4'], 's34')}
          ${k.pill('p', 0, 320, 'A, C, B, D costs 4', k.C.lgreen, 38)}`; },
        anim: a => { a.draw('ab ac cb bd cd', 0.4, 0.7); a.pop('nA nB nC nD', 0.6, 0.1); a.pop('w1 w2 w3 w4 w5', 1.3, 0.08);
          a.fin('tA', 2.4); a.fill('nA', 2.4, 'lgreen'); a.seq('m', 0, 2.8); a.seq('tB', 0, 3.2); a.fin('tC', 3.2);
          a.seq('m', 1, 4.8); a.fill('nC', 4.8, 'lgreen'); a.flash('w3', 5.2, 'green'); a.seq('tB', 1, 5.8); a.bump('tB_1', 5.9, 1.4); a.seq('tD', 0, 6);
          a.seq('m', 2, 7.3); a.fill('nB', 7.3, 'lgreen'); a.flash('w4', 7.7, 'green'); a.seq('tD', 1, 8.2); a.bump('tD_1', 8.3, 1.4);
          a.draw('best', 9.2, 1); a.fill('nD', 10, 'lgreen'); a.pop('p', 10.2); }
      },
      {
        name: "Which one", h2: "Which algorithm do I need?",
        simple: "Listen for the clue words in the question. They almost always tell you which tool to take out of the box.",
        tech: "\"Fewest steps\" is **BFS**. \"Cheapest\" or \"fastest\" with weights is **Dijkstra**. \"Before\" or \"depends on\" is **topological sort**. \"How many groups or islands\" is **DFS** or **union find**. **Union find** gives each group one leader, so \"are these two connected?\" is almost O(1), even while you add edges. \"Connect all places with the least cable\" is a **minimum spanning tree** (Kruskal or Prim).",
        say: "I first say what the nodes and edges are, then whether edges are directed or weighted. That choice almost picks the algorithm for me.",
        draw: k => [['fewest steps', 'BFS', k.C.lblue], ['cheapest path', 'Dijkstra', k.C.lgreen], ['this before that', 'topological sort', k.C.lamber], ['how many groups', 'DFS or union find', k.C.lterra], ['join all, least cost', 'spanning tree', k.C.lpurple]].map(([q, s, c], i) => k.pill('q' + i, -235, -270 + i * 115, q, k.C.card, 34) + k.arrow('a' + i, -30, -270 + i * 115, 60, -270 + i * 115) + k.pill('s' + i, 250, -270 + i * 115, s, c, 34)).join('') + k.t('e', 0, 320, 'first ask: what are my nodes and edges?', 's36 cg'),
        anim: a => { for (let i = 0; i < 5; i++) { a.pop('q' + i, 0.5 + i * 1.4); a.arr('a' + i, 1 + i * 1.4, 0.4); a.pop('s' + i, 1.4 + i * 1.4); } a.fin('e', 8.2); }
      }
    ],
    qa: [
      ["BFS or DFS for the fewest steps?", "BFS, when every edge costs the same."],
      ["When should you mark a node as visited in BFS?", "When you add it to the queue, so it is not added twice."],
      ["What breaks Dijkstra?", "Negative edge weights. Use Bellman-Ford."],
      ["How does Kahn's algorithm show a cycle?", "Some nodes are never processed, because their count never reaches 0."],
      ["A grid of land and water: what is the graph?", "Each cell is a node, and neighbouring cells are joined by edges."]
    ]
  });
})();
