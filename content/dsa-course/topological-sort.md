<callout icon="" color="blue_bg">
<b>In one line.</b> Topological sort puts tasks in an order where every task comes after the things it depends on, and if no such order exists there is a cycle; Kahn's algorithm does it with a queue of tasks that nothing is blocking.
</callout>

## The problem

Billu Class courses have prerequisites: Algorithms needs Data Structures, Data Structures needs JavaScript Basics. A student asks: "In what order should I take all of them?" and "Is it even possible, or does some course secretly require itself?"

This is a directed graph where an edge A to B means "A must come before B". The answer is a <b>topological order</b>. It exists exactly when the graph has no cycle.

The same problem appears in build systems (compile this first), task schedulers, spreadsheets (a cell depends on other cells) and database migrations.

## Kahn's algorithm: peel off what is not blocked

1. Count the <b>in-degree</b> of each node: how many edges point into it, which means how many things it waits for.
2. Put every node with in-degree 0 in a queue. Nothing blocks them.
3. Take one from the queue, add it to the answer, and remove its outgoing edges: reduce the in-degree of each neighbour by 1.
4. Any neighbour that reaches 0 is now unblocked: add it to the queue.
5. Repeat. If the answer contains every node, you have a valid order. If not, a cycle blocks the rest.

<div class="billu-visual" data-name="kahn-topo"></div>

```js
function topologicalSort(nodeCount, edges) {
  const graph = Array.from({ length: nodeCount }, () => []);
  const inDegree = new Array(nodeCount).fill(0);
  for (const [before, after] of edges) {
    graph[before].push(after);                // before must come first
    inDegree[after]++;
  }
  const queue = [];
  for (let node = 0; node < nodeCount; node++) {
    if (inDegree[node] === 0) queue.push(node);
  }
  const order = [];
  let head = 0;
  while (head < queue.length) {
    const node = queue[head++];
    order.push(node);
    for (const next of graph[node]) {
      inDegree[next]--;
      if (inDegree[next] === 0) queue.push(next);   // all its prerequisites are done
    }
  }
  return order.length === nodeCount ? order : [];    // empty means a cycle
}

console.log(topologicalSort(4, [[0, 1], [0, 2], [1, 3], [2, 3]]));   // [0, 1, 2, 3]
```

Time O(V + E), space O(V + E). Often several valid orders exist; any one is accepted.

### Course Schedule (LeetCode 207 and 210)

207 asks only "can you finish all courses?", which is "is there no cycle?". 210 asks for an order. Prerequisites come as `[course, prerequisite]`, so the edge goes from the prerequisite to the course. See [course-schedule](/deep-dive/course-schedule).

```js
function canFinish(numCourses, prerequisites) {
  const edges = prerequisites.map(([course, prerequisite]) => [prerequisite, course]);
  return topologicalSort(numCourses, edges).length === numCourses;
}

function findOrder(numCourses, prerequisites) {
  const edges = prerequisites.map(([course, prerequisite]) => [prerequisite, course]);
  return topologicalSort(numCourses, edges);
}

console.log(canFinish(2, [[1, 0], [0, 1]]));    // false: a needs b, b needs a
console.log(findOrder(2, [[1, 0]]));            // [0, 1]
```

## Detecting a cycle with DFS (three colours)

A second way: use DFS and give each node a state.

- <b>White (0)</b>: not started.
- <b>Grey (1)</b>: on the current DFS path, still being explored.
- <b>Black (2)</b>: completely finished.

If DFS meets a <b>grey</b> node, it has walked back into its own current path: a cycle. See [course-schedule-cycle](/deep-dive/course-schedule-cycle).

```js
function hasCycle(nodeCount, edges) {
  const graph = Array.from({ length: nodeCount }, () => []);
  for (const [from, to] of edges) graph[from].push(to);
  const state = new Array(nodeCount).fill(0);     // 0 white, 1 grey, 2 black

  function visit(node) {
    if (state[node] === 1) return true;           // back on our own path: cycle
    if (state[node] === 2) return false;          // already proven safe
    state[node] = 1;
    for (const next of graph[node]) {
      if (visit(next)) return true;
    }
    state[node] = 2;
    return false;
  }

  for (let node = 0; node < nodeCount; node++) {
    if (visit(node)) return true;
  }
  return false;
}

console.log(hasCycle(3, [[0, 1], [1, 2], [2, 0]]));   // true
console.log(hasCycle(3, [[0, 1], [1, 2]]));           // false
```

A plain `visited` set is not enough for directed graphs: reaching an already-visited node does not always mean a cycle, since it might be a finished branch (a diamond shape). The grey state distinguishes the two cases.

If you record each node as it turns black, then reverse that list, you also get a topological order. That is the DFS way to sort.

## Alien dictionary (LeetCode 269, premium)

An alien language uses the English letters in an unknown order. You get a list of words sorted by the alien rules. Find a valid letter order.

Compare each pair of neighbouring words. The first position where they differ gives one fact: that letter in the first word comes before that letter in the second. Those facts are edges. Then topologically sort the letters. See [alien-dictionary](/deep-dive/alien-dictionary).

```js
function alienOrder(words) {
  const graph = new Map();
  const inDegree = new Map();
  for (const word of words) {
    for (const letter of word) {
      if (!graph.has(letter)) graph.set(letter, new Set());
      if (!inDegree.has(letter)) inDegree.set(letter, 0);
    }
  }
  for (let i = 0; i < words.length - 1; i++) {
    const first = words[i];
    const second = words[i + 1];
    if (first.length > second.length && first.startsWith(second)) return "";   // invalid input
    for (let j = 0; j < Math.min(first.length, second.length); j++) {
      if (first[j] !== second[j]) {
        if (!graph.get(first[j]).has(second[j])) {
          graph.get(first[j]).add(second[j]);
          inDegree.set(second[j], inDegree.get(second[j]) + 1);
        }
        break;                                           // only the first difference matters
      }
    }
  }
  const queue = [...inDegree.keys()].filter((letter) => inDegree.get(letter) === 0);
  let order = "";
  let head = 0;
  while (head < queue.length) {
    const letter = queue[head++];
    order += letter;
    for (const next of graph.get(letter)) {
      inDegree.set(next, inDegree.get(next) - 1);
      if (inDegree.get(next) === 0) queue.push(next);
    }
  }
  return order.length === inDegree.size ? order : "";
}

console.log(alienOrder(["wrt", "wrf", "er", "ett", "rftt"]));   // "wertf"
```

## Minimum height trees (LeetCode 310)

In an undirected tree, which root gives the shortest height? The answer is the centre of the tree, one or two nodes. Peel off leaves layer by layer (a Kahn-style process on degrees); what remains at the end is the centre. See [minimum-height-trees](/deep-dive/minimum-height-trees).

```js
function findMinHeightTrees(n, edges) {
  if (n === 1) return [0];
  const graph = Array.from({ length: n }, () => new Set());
  for (const [a, b] of edges) {
    graph[a].add(b);
    graph[b].add(a);
  }
  let leaves = [];
  for (let node = 0; node < n; node++) if (graph[node].size === 1) leaves.push(node);
  let remaining = n;
  while (remaining > 2) {
    remaining -= leaves.length;
    const nextLeaves = [];
    for (const leaf of leaves) {
      const neighbour = [...graph[leaf]][0];
      graph[neighbour].delete(leaf);
      if (graph[neighbour].size === 1) nextLeaves.push(neighbour);
    }
    leaves = nextLeaves;
  }
  return leaves;
}

console.log(findMinHeightTrees(4, [[1, 0], [1, 2], [1, 3]]));   // [1]
```

## Dry run: topologicalSort(4, [[0,1],[0,2],[1,3],[2,3]])

| Step | Queue | In-degrees (0,1,2,3) | Order |
| --- | --- | --- | --- |
| Start | [0] | 0, 1, 1, 2 | |
| Take 0 | [1, 2] | 0, 0, 0, 2 | 0 |
| Take 1 | [2] | 0, 0, 0, 1 | 0, 1 |
| Take 2 | [3] | 0, 0, 0, 0 | 0, 1, 2 |
| Take 3 | [] | | 0, 1, 2, 3 |

## How to spot it

- "Prerequisites", "dependencies", "order of tasks", "build order".
- "Is it possible to finish all?" (cycle detection).
- Ordering letters or items from pairwise rules.
- Anything described as "A must come before B".

## Variations

- <b>Parallel semesters</b> (1136, premium): count BFS levels in Kahn's algorithm.
- <b>Eventual safe states</b> (802): nodes that cannot reach a cycle.
- <b>Longest path in a DAG</b>: topological order plus a DP value per node.
- <b>Lexicographically smallest order</b>: use a min-heap instead of a queue.

## Mistakes people make

- Reversing the edge direction: for `[course, prerequisite]` the edge goes from prerequisite to course.
- Forgetting nodes with no edges, so they never enter the queue.
- Using a plain visited set instead of three states for directed cycle detection.
- Duplicate edges that inflate in-degree (use a Set per node when duplicates are possible).
- Declaring success without comparing the answer's length with the node count.

## Complexity

O(V + E) time and space for both Kahn's algorithm and the DFS version.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 207 | Course Schedule | Medium | Cycle check |
| 210 | Course Schedule II | Medium | Produce the order |
| 802 | Find Eventual Safe States | Medium | Reverse graph, Kahn |
| 310 | Minimum Height Trees | Medium | Peel leaves |
| 269 | Alien Dictionary (Premium) | Hard | Edges from word pairs; free alternative: 210 |
| 1136 | Parallel Courses (Premium) | Medium | Levels of Kahn; free alternative: 207 |

## Explain it back

<details>
<summary>1. What is a topological order?</summary>

A list of all nodes where, for every edge A to B, A appears before B.
</details>

<details>
<summary>2. When does no topological order exist?</summary>

When the directed graph contains a cycle, because the nodes on the cycle would each have to come before the others.
</details>

<details>
<summary>3. How does Kahn's algorithm detect a cycle?</summary>

If the queue empties before every node has been placed in the order, the remaining nodes all wait on each other, so there is a cycle.
</details>

<details>
<summary>4. Why is a plain visited set not enough to find cycles in a directed graph?</summary>

A node can be reached twice by different finished paths without forming a loop. You need to know whether it is on the current path (grey) or already finished (black).
</details>

<details>
<summary>5. In Course Schedule, which way does the edge point for `[course, prerequisite]`?</summary>

From the prerequisite to the course, because the prerequisite must come first.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| DAG | Directed graph with no cycle |
| In-degree | How many edges point into a node |
| Kahn | Queue of nodes with in-degree 0 |
| Topological order | Every edge goes forward in the list |
| Grey node | On the current DFS path |
| Back edge | An edge to a grey node means a cycle |
| Order shorter than n | A cycle exists |
| Time | O(V + E) |

Next: <b>Union-Find</b>, a faster way to answer "are these two things in the same group?".
