<callout icon="" color="blue_bg">
<b>In one line.</b> A graph is things (nodes) joined by connections (edges); store it as an adjacency list, then explore it with DFS (go deep, use a stack or recursion) or BFS (go level by level, use a queue), always remembering what you have visited.
</callout>

## The problem

Billu Class students follow each other. "Who are the friends of friends of Asha?" "Are Asha and Ravi connected through any chain of follows?" "What is the fewest hops between them?"

A tree has one root and no loops. A graph is the general case: any node can connect to any other, loops are allowed, and there may be several separate groups. Maps, networks, dependencies, social links and game boards are all graphs.

## The vocabulary

| Word | Meaning |
| --- | --- |
| Node (vertex) | A thing: a person, a city, a cell |
| Edge | A connection between two nodes |
| Undirected | Edges go both ways (friendship) |
| Directed | Edges go one way (follow, "depends on") |
| Weighted | Each edge has a cost (distance, price) |
| Neighbours | Nodes directly connected to a node |
| Path | A sequence of edges from one node to another |
| Cycle | A path that returns to its starting node |
| Connected component | A group of nodes all reachable from each other |

## Storing a graph

<b>Adjacency list</b>: for each node, a list of its neighbours. This is the default.

<b>Adjacency matrix</b>: an n by n grid where `matrix[a][b]` is 1 if an edge exists. It uses O(n squared) memory, so it only suits small, dense graphs.

| | Adjacency list | Adjacency matrix |
| --- | --- | --- |
| Memory | O(nodes + edges) | O(nodes squared) |
| Neighbours of a node | Fast: just the list | Scan a whole row |
| Is there an edge a to b? | Scan a list (or use a Set) | O(1) |
| Good for | Most problems | Small or dense graphs |

Most problems give an <b>edge list</b>, like `[[0, 1], [0, 2], [1, 2]]`. Build the adjacency list first:

```js
function buildGraph(nodeCount, edges, directed = false) {
  const graph = Array.from({ length: nodeCount }, () => []);
  for (const [a, b] of edges) {
    graph[a].push(b);
    if (!directed) graph[b].push(a);       // undirected: add both directions
  }
  return graph;
}

const graph = buildGraph(5, [[0, 1], [0, 2], [1, 2], [3, 4]]);
console.log(graph);   // [[1,2],[0,2],[0,1],[4],[3]]
```

When node names are strings, use `new Map()` of arrays instead.

## The visited set: the rule that makes graphs work

In a tree you cannot loop back. In a graph you can, so without memory your search walks around a cycle forever. Keep a `visited` Set (or a boolean array) and <b>never process a node twice</b>.

## DFS: go deep first

Pick a neighbour, then one of its neighbours, and continue until stuck, then back up. Use recursion or a stack.

```js
function dfs(graph, start) {
  const visited = new Set();
  const order = [];
  function visit(node) {
    visited.add(node);
    order.push(node);
    for (const neighbour of graph[node]) {
      if (!visited.has(neighbour)) visit(neighbour);
    }
  }
  visit(start);
  return order;
}

console.log(dfs(graph, 0));   // [0, 1, 2]
```

Iterative version with a stack:

```js
function dfsIterative(graph, start) {
  const visited = new Set([start]);
  const stack = [start];
  const order = [];
  while (stack.length > 0) {
    const node = stack.pop();
    order.push(node);
    for (const neighbour of graph[node]) {
      if (!visited.has(neighbour)) {
        visited.add(neighbour);
        stack.push(neighbour);
      }
    }
  }
  return order;
}
```

## BFS: go level by level

Visit all neighbours first, then their neighbours. The queue holds the frontier. Because it explores in rings, <b>the first time BFS reaches a node is by the fewest edges</b>. That makes BFS the tool for shortest paths in unweighted graphs.

```js
function bfs(graph, start) {
  const visited = new Set([start]);               // mark when you ADD to the queue
  const queue = [start];
  let head = 0;
  const order = [];
  while (head < queue.length) {
    const node = queue[head++];
    order.push(node);
    for (const neighbour of graph[node]) {
      if (!visited.has(neighbour)) {
        visited.add(neighbour);
        queue.push(neighbour);
      }
    }
  }
  return order;
}

console.log(bfs(graph, 0));   // [0, 1, 2]
```

Mark a node visited when you <b>add</b> it to the queue, not when you take it out. Otherwise the same node can be queued many times.

### Shortest path by BFS

```js
function shortestPath(graph, start, target) {
  const visited = new Set([start]);
  const queue = [[start, 0]];                    // pairs: node, distance
  let head = 0;
  while (head < queue.length) {
    const [node, distance] = queue[head++];
    if (node === target) return distance;
    for (const neighbour of graph[node]) {
      if (!visited.has(neighbour)) {
        visited.add(neighbour);
        queue.push([neighbour, distance + 1]);
      }
    }
  }
  return -1;                                     // unreachable
}

console.log(shortestPath(graph, 0, 2));   // 1
console.log(shortestPath(graph, 0, 4));   // -1  (a different component)
```

| | DFS | BFS |
| --- | --- | --- |
| Uses | Stack or recursion | Queue |
| Good at | Exploring everything, paths, cycles, components | Fewest steps, level by level |
| Memory | Depth of the search | Width of the search |

## Connected components

Count separate groups. Start a search from every node not yet visited; each start is a new group.

```js
function countComponents(nodeCount, edges) {
  const graph = buildGraph(nodeCount, edges);
  const visited = new Set();
  let components = 0;
  for (let node = 0; node < nodeCount; node++) {
    if (visited.has(node)) continue;
    components++;
    const stack = [node];
    visited.add(node);
    while (stack.length > 0) {
      const current = stack.pop();
      for (const neighbour of graph[current]) {
        if (!visited.has(neighbour)) {
          visited.add(neighbour);
          stack.push(neighbour);
        }
      }
    }
  }
  return components;
}

console.log(countComponents(5, [[0, 1], [0, 2], [1, 2], [3, 4]]));   // 2
```

## Grids are graphs

Every cell is a node. Its neighbours are the cells up, down, left and right. You do not build an adjacency list; you use the directions array from the matrix lesson.

### Number of islands (LeetCode 200)

Count groups of connected `"1"` cells. For each unvisited land cell, flood-fill the whole island, marking it as visited by changing it to `"0"`. See [number-of-islands](/deep-dive/number-of-islands).

```js
function numIslands(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  let islands = 0;
  function sink(row, col) {
    if (row < 0 || col < 0 || row >= rows || col >= cols || grid[row][col] !== "1") return;
    grid[row][col] = "0";                 // mark visited
    sink(row + 1, col);
    sink(row - 1, col);
    sink(row, col + 1);
    sink(row, col - 1);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === "1") {
        islands++;
        sink(r, c);
      }
    }
  }
  return islands;
}

console.log(numIslands([["1", "1", "0"], ["0", "1", "0"], ["0", "0", "1"]]));   // 2
```

The same flood fill solves Flood Fill (733), Max Area of Island (695) and Surrounded Regions (130).

### Multi-source BFS: rotting oranges (LeetCode 994)

Fresh oranges rot each minute when next to a rotten one. Put <b>all</b> rotten oranges in the queue at the start, then run BFS. Each level is one minute. See [rotting-oranges](/deep-dive/rotting-oranges).

```js
function orangesRotting(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const queue = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 2) queue.push([r, c]);
      if (grid[r][c] === 1) fresh++;
    }
  }
  const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let minutes = 0;
  let head = 0;
  while (head < queue.length && fresh > 0) {
    const levelSize = queue.length - head;
    for (let i = 0; i < levelSize; i++) {
      const [r, c] = queue[head++];
      for (const [dr, dc] of directions) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === 1) {
          grid[nr][nc] = 2;
          fresh--;
          queue.push([nr, nc]);
        }
      }
    }
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}

console.log(orangesRotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]]));   // 4
```

"Nearest zero" (542), "walls and gates" and "01 Matrix" use the same multi-source idea: start from all the targets and spread outward.

## Cloning a graph (LeetCode 133)

Use a Map from old node to its copy. Copy a node when first seen, then connect copies of the neighbours.

```js
function cloneGraph(node) {
  if (node === null) return null;
  const copies = new Map();
  function copy(original) {
    if (copies.has(original)) return copies.get(original);
    const clone = { val: original.val, neighbors: [] };
    copies.set(original, clone);                      // register before recursing: handles cycles
    for (const next of original.neighbors) clone.neighbors.push(copy(next));
    return clone;
  }
  return copy(node);
}
```

## Dry run: bfs(graph, 0) on edges 0-1, 0-2, 1-2

| Step | Queue after | Visited | Output |
| --- | --- | --- | --- |
| Start | [0] | {0} | |
| Take 0, add 1 and 2 | [1, 2] | {0, 1, 2} | 0 |
| Take 1, neighbours seen | [2] | same | 0, 1 |
| Take 2 | [] | same | 0, 1, 2 |

## How to spot it

- Nodes and edges, "connections", "network", "friends", "routes".
- A grid with "islands", "regions", "rooms", "connected".
- "Fewest steps/moves" with equal cost moves means BFS.
- "Can you reach", "is there a path", "how many groups" means DFS or BFS.
- A state puzzle where each move leads to a new state (word ladder, lock combinations): states are nodes.

## Variations

- <b>Pacific Atlantic water flow</b> (417): search backwards from the oceans.
- <b>Walls and gates, 01 Matrix</b>: multi-source BFS.
- <b>Clone graph, copy list with random pointer</b>: Map of copies.
- <b>Bipartite check</b> (later lesson): colour while exploring.

## Mistakes people make

- No visited set, so cycles cause infinite loops.
- Marking visited when taking from the queue instead of when adding.
- Mixing up row and column, or skipping the bounds check, on grids.
- Using DFS for a shortest path in an unweighted graph; it does not guarantee the fewest steps.
- Forgetting disconnected parts: one search from node 0 does not reach everything.
- Using `queue.shift()` in a large BFS, making it O(n squared).

## Complexity

- DFS and BFS: O(V + E) time (every node and edge once), O(V) space for the visited set and stack or queue.
- Grid with m rows and n columns: O(m times n) time and space.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 200 | Number of Islands | Medium | Flood fill |
| 733 | Flood Fill | Easy | DFS on a grid |
| 695 | Max Area of Island | Medium | DFS returning size |
| 133 | Clone Graph | Medium | Map of copies |
| 994 | Rotting Oranges | Medium | Multi-source BFS |
| 417 | Pacific Atlantic Water Flow | Medium | Search from the edges |
| 130 | Surrounded Regions | Medium | Mark the safe ones first |
| 547 | Number of Provinces | Medium | Count components |
| 542 | 01 Matrix | Medium | Multi-source BFS |
| 286 | Walls and Gates (Premium) | Medium | Multi-source BFS; free alternative: 542 |

## Explain it back

<details>
<summary>1. Why is an adjacency list the default way to store a graph?</summary>

It uses memory proportional to nodes plus edges and gives the neighbours of a node directly, while a matrix always uses nodes squared.
</details>

<details>
<summary>2. Why do graph searches need a visited set?</summary>

Graphs can have cycles. Without a record of visited nodes, the search would walk around a loop forever.
</details>

<details>
<summary>3. Why does BFS find the shortest path in an unweighted graph?</summary>

It explores in rings of increasing distance, so the first time it reaches a node is by the fewest edges.
</details>

<details>
<summary>4. What is multi-source BFS?</summary>

Putting several starting nodes in the queue at the same time, so the search spreads from all of them at once.
</details>

<details>
<summary>5. How do you count connected components?</summary>

Loop over every node, and each time you find an unvisited one, start a search from it, mark everything reachable, and add one to the count.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Node, edge | A thing, a connection |
| Directed | Edges go one way |
| Adjacency list | Node to list of neighbours |
| Visited set | Never process a node twice |
| DFS | Go deep, stack or recursion |
| BFS | Level by level, queue |
| Shortest (unweighted) | BFS |
| Component | A group of connected nodes |
| Multi-source BFS | Start with many nodes in the queue |
| Time | O(V + E) |

Next: <b>Topological sort</b>, putting tasks in an order that respects dependencies.
