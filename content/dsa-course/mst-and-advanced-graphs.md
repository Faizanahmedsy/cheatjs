<callout icon="" color="blue_bg">
<b>In one line.</b> A minimum spanning tree connects every node using the cheapest possible set of edges (Kruskal sorts edges and uses Union-Find, Prim grows from one node with a heap), and a few more graph tools check two-colouring (bipartite) and find critical links (bridges).
</callout>

## The problem

Billu Class wants to connect five office branches with internet cables. Any two branches can be linked, each link has a cost, and the goal is to connect all five as cheaply as possible, with no wasteful loops.

The cheapest set of edges that connects every node is a <b>minimum spanning tree</b> (MST). With n nodes it always has exactly n - 1 edges. It is used for network design, clustering and road planning.

## Kruskal's algorithm: cheapest edge first

1. Sort all edges by cost, cheapest first.
2. Go through them. For each edge, if its two ends are in different groups, take it and merge the groups (Union-Find from the last lesson). If they are already connected, skip it, since it would make a loop.
3. Stop after n - 1 edges.

See the picture in the [kruskal in-depth visual](/deep-dive/kruskal).

```js
// Uses the UnionFind class from the union-find lesson
function kruskal(nodeCount, edges) {
  // edges: [a, b, cost]
  const sorted = [...edges].sort((x, y) => x[2] - y[2]);
  const uf = new UnionFind(nodeCount);
  let total = 0;
  let used = 0;
  for (const [a, b, cost] of sorted) {
    if (uf.union(a, b)) {              // true only when they were in different groups
      total += cost;
      used++;
      if (used === nodeCount - 1) break;
    }
  }
  return used === nodeCount - 1 ? total : -1;      // -1 means the graph is not connected
}

console.log(kruskal(4, [[0, 1, 1], [1, 2, 2], [0, 2, 3], [2, 3, 4], [1, 3, 5]]));   // 7
```

The picks: 0-1 (1), 1-2 (2), skip 0-2 (would make a loop), 2-3 (4). Total 7. Time O(E log E) because of the sort.

### Min cost to connect all points (LeetCode 1584)

Points on a plane, cost is the Manhattan distance. Every pair is an edge, so build all edges and run Kruskal.

```js
function minCostConnectPoints(points) {
  const edges = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const distance = Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1]);
      edges.push([i, j, distance]);
    }
  }
  return kruskal(points.length, edges);
}

console.log(minCostConnectPoints([[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]));   // 20
```

## Prim's algorithm: grow from one node

Start with any node. Repeatedly add the cheapest edge that connects the tree so far to a new node. A min-heap keeps the candidate edges. It feels like Dijkstra, but the heap key is the single edge cost, not the total distance. See [prim](/deep-dive/prim).

```js
// Uses the MinHeap class
function prim(graph) {
  // graph[node] = list of [neighbour, cost]
  const n = graph.length;
  const inTree = new Array(n).fill(false);
  const heap = new MinHeap((a, b) => a[0] - b[0]);      // [edgeCost, node]
  heap.push([0, 0]);
  let total = 0;
  let count = 0;
  while (heap.size() > 0 && count < n) {
    const [cost, node] = heap.pop();
    if (inTree[node]) continue;                          // already connected
    inTree[node] = true;
    total += cost;
    count++;
    for (const [neighbour, edgeCost] of graph[node]) {
      if (!inTree[neighbour]) heap.push([edgeCost, neighbour]);
    }
  }
  return count === n ? total : -1;
}
```

| | Kruskal | Prim |
| --- | --- | --- |
| Works by | Sorting edges, merging groups | Growing one tree |
| Needs | Union-Find | Heap |
| Best when | Few edges (sparse graph) | Many edges (dense graph) |
| Time | O(E log E) | O(E log V) |

Both give the same total cost. Interviews usually accept either.

### Optimize water distribution in a village (LeetCode 1168)

A common trick: add a fake node 0 for "the water source". A well in house i is an edge from 0 to i with the well's cost. Then the answer is the MST of the graph with that extra node. Whenever a problem has "build here, or connect to a neighbour", try a virtual node. (A free similar one: "Connecting Cities With Minimum Cost", premium 1135.)

## Bipartite check: can you colour with two colours?

A graph is <b>bipartite</b> if its nodes can be split into two groups with every edge going between the groups, never inside one. Equivalent: no odd-length cycle. Practical forms: "split people into two teams so enemies are on different teams".

Method: colour the first node 0. Colour every neighbour with the opposite colour. If you ever meet a neighbour that already has the <i>same</i> colour, it fails. Do this for every component. See [is-graph-bipartite](/deep-dive/is-graph-bipartite).

```js
function isBipartite(graph) {
  const colour = new Array(graph.length).fill(-1);       // -1 means uncoloured
  for (let start = 0; start < graph.length; start++) {
    if (colour[start] !== -1) continue;
    colour[start] = 0;
    const queue = [start];
    let head = 0;
    while (head < queue.length) {
      const node = queue[head++];
      for (const neighbour of graph[node]) {
        if (colour[neighbour] === -1) {
          colour[neighbour] = 1 - colour[node];          // opposite colour
          queue.push(neighbour);
        } else if (colour[neighbour] === colour[node]) {
          return false;                                  // same colour on both ends of an edge
        }
      }
    }
  }
  return true;
}

console.log(isBipartite([[1, 3], [0, 2], [1, 3], [0, 2]]));   // true (a square)
console.log(isBipartite([[1, 2], [0, 2], [0, 1]]));           // false (a triangle)
```

### Possible bipartition (LeetCode 886)

"Dislikes" pairs: can everyone be split into two groups? Build an undirected graph of dislikes and run the same check.

## Bridges: critical connections (LeetCode 1192)

A <b>bridge</b> is an edge whose removal disconnects the graph. In a network these are the single points of failure. See [critical-connections](/deep-dive/critical-connections).

Use DFS and give each node a discovery time `disc` and a `low` value: the earliest discovery time reachable from that node's subtree using at most one back edge. An edge from `parent` to `child` is a bridge if `low[child] > disc[parent]`, which means the child's subtree cannot reach back to the parent or above any other way.

```js
function criticalConnections(n, connections) {
  const graph = Array.from({ length: n }, () => []);
  for (const [a, b] of connections) {
    graph[a].push(b);
    graph[b].push(a);
  }
  const disc = new Array(n).fill(-1);
  const low = new Array(n).fill(-1);
  const bridges = [];
  let time = 0;

  function dfs(node, parent) {
    disc[node] = low[node] = time++;
    for (const next of graph[node]) {
      if (next === parent) continue;
      if (disc[next] === -1) {
        dfs(next, node);
        low[node] = Math.min(low[node], low[next]);
        if (low[next] > disc[node]) bridges.push([node, next]);    // no other way back
      } else {
        low[node] = Math.min(low[node], disc[next]);               // back edge
      }
    }
  }

  dfs(0, -1);
  return bridges;
}

console.log(criticalConnections(4, [[0, 1], [1, 2], [2, 0], [1, 3]]));   // [[1, 3]]
```

This is advanced, and interviewers expect only the idea unless the role is graph-heavy. The same `low` trick finds articulation points (nodes whose removal disconnects the graph).

## Dry run: Kruskal on the example

| Edge (cost) | Different groups? | Action | Total |
| --- | --- | --- | --- |
| 0-1 (1) | yes | take | 1 |
| 1-2 (2) | yes | take | 3 |
| 0-2 (3) | no, both in {0,1,2} | skip | 3 |
| 2-3 (4) | yes | take, 3 edges done | 7 |

## How to spot it

- "Connect all ... with minimum total cost", "cheapest network", "fewest cables".
- Exactly n - 1 edges needed.
- "Split into two groups with no conflicts" means bipartite.
- "Single points of failure", "critical links" means bridges.

## Variations

- <b>Maximum spanning tree</b>: sort descending.
- <b>Second-best MST</b> and clustering: stop Kruskal early at k groups.
- <b>MST with some edges forced</b>: union those edges first.
- <b>Graph colouring with 3+ colours</b>: harder, backtracking.

## Mistakes people make

- Running Kruskal on a directed graph. MST is for undirected graphs.
- Forgetting to check that the result has n - 1 edges (the graph may be disconnected).
- Not checking every component in the bipartite check.
- Confusing Prim's heap key (edge cost) with Dijkstra's (total distance).
- Rewriting Union-Find badly. Reuse the class.

## Complexity

- Kruskal: O(E log E) time, O(V) space.
- Prim with a heap: O(E log V).
- Bipartite check: O(V + E).
- Bridges: O(V + E).

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 1584 | Min Cost to Connect All Points | Medium | Kruskal or Prim |
| 1135 | Connecting Cities With Minimum Cost (Premium) | Medium | Kruskal; free alternative: 1584 |
| 785 | Is Graph Bipartite? | Medium | Two-colour BFS |
| 886 | Possible Bipartition | Medium | Build a graph, then two-colour |
| 1192 | Critical Connections in a Network | Hard | DFS with `low` values |
| 1168 | Optimize Water Distribution in a Village (Premium) | Hard | Virtual node plus MST |

## Explain it back

<details>
<summary>1. How many edges does a minimum spanning tree of n nodes have?</summary>

Exactly n - 1. Fewer would leave a node disconnected and more would create a loop.
</details>

<details>
<summary>2. Why does Kruskal skip an edge whose ends are already connected?</summary>

Adding it would close a loop, which wastes cost, since those two nodes are already joined by cheaper edges.
</details>

<details>
<summary>3. How does Prim differ from Dijkstra?</summary>

Both use a heap, but Prim orders by the cost of a single edge to join the tree, while Dijkstra orders by the total distance from the start.
</details>

<details>
<summary>4. What does it mean for a graph to be bipartite?</summary>

Its nodes can be split into two groups so every edge connects the two groups. It is the same as having no odd-length cycle.
</details>

<details>
<summary>5. What is a bridge?</summary>

An edge whose removal disconnects the graph, so it is a single point of failure.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Spanning tree | Connects all nodes, no loops, n - 1 edges |
| MST | The spanning tree with the lowest total cost |
| Kruskal | Sort edges, add if groups differ |
| Prim | Grow one tree with a heap |
| Bipartite | Two-colourable |
| Odd cycle | Makes a graph non-bipartite |
| Bridge | Edge that disconnects the graph |
| `disc`, `low` | Discovery time and lowest reachable time |
| Virtual node | Fake node 0 to model an outside source |

Next: <b>Backtracking</b>, the first lesson of Part 6, where we try choices and undo them.
