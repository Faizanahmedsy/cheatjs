<callout icon="" color="blue_bg">
<b>In one line.</b> For the cheapest route in a graph, use BFS when every edge costs the same, Dijkstra's algorithm with a heap when edges have non-negative costs, and Bellman-Ford when costs can be negative or the number of steps is limited.
</callout>

## The problem

A delivery app has roads between cities, and every road has a travel time. "What is the fastest way from city A to city B?" BFS counts edges, so it treats a 5-minute road and a 5-hour road as equal. We need an algorithm that adds up the costs.

## Choosing the algorithm

| Situation | Use | Time |
| --- | --- | --- |
| All edges cost the same (or 1) | BFS | O(V + E) |
| Edges cost 0 or 1 | 0-1 BFS (deque) | O(V + E) |
| Non-negative costs | Dijkstra with a heap | O((V + E) log V) |
| Negative costs, or at most k stops | Bellman-Ford | O(V times E) |
| Shortest paths between all pairs | Floyd-Warshall | O(V cubed) |

## Dijkstra's algorithm

The idea: always expand the closest unfinished node. When you pull a node off a min-heap, no cheaper route to it can exist (as long as no edge is negative), so its distance is final. Then offer its neighbours a possibly cheaper route through it. See [dijkstra](/deep-dive/dijkstra).

Steps:

1. Distance to the start is 0. To everything else, infinity.
2. Put `[0, start]` in a min-heap ordered by distance.
3. Pop the closest `[distance, node]`. If the distance is bigger than the best known, skip it (it is stale).
4. For each neighbour, compute `distance + edgeCost`. If it beats the best known, update it and push it.
5. When the heap is empty, `best` holds the shortest distance to every node.

```js
// Uses the MinHeap class from lesson 1.3 / 3.4
function dijkstra(graph, start) {
  // graph[node] = list of [neighbour, cost]
  const best = new Array(graph.length).fill(Infinity);
  best[start] = 0;
  const heap = new MinHeap((a, b) => a[0] - b[0]);       // [distance, node]
  heap.push([0, start]);
  while (heap.size() > 0) {
    const [distance, node] = heap.pop();
    if (distance > best[node]) continue;                  // stale entry, a better one was found
    for (const [neighbour, cost] of graph[node]) {
      const newDistance = distance + cost;
      if (newDistance < best[neighbour]) {
        best[neighbour] = newDistance;
        heap.push([newDistance, neighbour]);
      }
    }
  }
  return best;
}

const roads = [
  [[1, 4], [2, 1]],       // from 0: to 1 costs 4, to 2 costs 1
  [[3, 1]],               // from 1: to 3 costs 1
  [[1, 2], [3, 5]],       // from 2: to 1 costs 2, to 3 costs 5
  [],
];
console.log(dijkstra(roads, 0));   // [0, 3, 1, 4]
```

The route to node 1 is 0 to 2 (cost 1), then 2 to 1 (cost 2) = 3, which beats the direct 4.

<b>Why it fails with negative edges</b>: a later, negative edge could make an already-finished node cheaper, but Dijkstra never revisits finished nodes.

### Network delay time (LeetCode 743)

A signal starts at node k. How long until every node receives it? Run Dijkstra and take the maximum distance. If any node is unreachable, return -1.

```js
function networkDelayTime(times, n, k) {
  const graph = Array.from({ length: n + 1 }, () => []);
  for (const [from, to, time] of times) graph[from].push([to, time]);
  const best = dijkstra(graph, k);
  let slowest = 0;
  for (let node = 1; node <= n; node++) slowest = Math.max(slowest, best[node]);
  return slowest === Infinity ? -1 : slowest;
}

console.log(networkDelayTime([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2));   // 2
```

### The "minimise the worst edge" variation (LeetCode 1631, 778)

Instead of summing, the "cost" of a path is its <b>largest</b> edge (the steepest climb, the highest water). The same Dijkstra works: use `Math.max(distance, edge)` instead of `distance + edge`. See [swim-in-rising-water](/deep-dive/swim-in-rising-water).

```js
function minimumEffortPath(heights) {
  const rows = heights.length;
  const cols = heights[0].length;
  const best = Array.from({ length: rows }, () => new Array(cols).fill(Infinity));
  best[0][0] = 0;
  const heap = new MinHeap((a, b) => a[0] - b[0]);       // [effort, row, col]
  heap.push([0, 0, 0]);
  const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (heap.size() > 0) {
    const [effort, row, col] = heap.pop();
    if (row === rows - 1 && col === cols - 1) return effort;
    if (effort > best[row][col]) continue;
    for (const [dr, dc] of directions) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
      const newEffort = Math.max(effort, Math.abs(heights[nr][nc] - heights[row][col]));
      if (newEffort < best[nr][nc]) {
        best[nr][nc] = newEffort;
        heap.push([newEffort, nr, nc]);
      }
    }
  }
  return 0;
}

console.log(minimumEffortPath([[1, 2, 2], [3, 8, 2], [5, 3, 5]]));   // 2
```

Also: Path with Maximum Probability (1514) multiplies probabilities and uses a max-heap.

## Word ladder: BFS on states (LeetCode 127)

Change one letter at a time, each step must be a dictionary word. Fewest steps from "hit" to "cog"? Every word is a node, and words differing by one letter are connected. All edges cost 1, so BFS. See [word-ladder](/deep-dive/word-ladder).

```js
function ladderLength(beginWord, endWord, wordList) {
  const words = new Set(wordList);
  if (!words.has(endWord)) return 0;
  const queue = [[beginWord, 1]];
  let head = 0;
  const visited = new Set([beginWord]);
  while (head < queue.length) {
    const [word, steps] = queue[head++];
    if (word === endWord) return steps;
    for (let i = 0; i < word.length; i++) {
      for (let code = 97; code <= 122; code++) {
        const next = word.slice(0, i) + String.fromCharCode(code) + word.slice(i + 1);
        if (words.has(next) && !visited.has(next)) {
          visited.add(next);
          queue.push([next, steps + 1]);
        }
      }
    }
  }
  return 0;
}

console.log(ladderLength("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]));   // 5
```

Trying all 26 letters at each position is O(26 times L) per word, much faster than comparing every pair of words.

## Bellman-Ford: negative edges and limited stops

Bellman-Ford relaxes <b>every edge</b>, repeated V - 1 times. After round k, the best distances using at most k edges are correct. That is exactly what "at most k stops" needs.

### Cheapest flights within k stops (LeetCode 787)

At most k stops means at most k + 1 flights. Run k + 1 rounds, each starting from a <i>copy</i> of the previous round's distances, so a round only uses one extra flight. See [cheapest-flights](/deep-dive/cheapest-flights).

```js
function findCheapestPrice(n, flights, src, dst, k) {
  let prices = new Array(n).fill(Infinity);
  prices[src] = 0;
  for (let round = 0; round <= k; round++) {
    const next = [...prices];                          // use last round's values only
    for (const [from, to, cost] of flights) {
      if (prices[from] !== Infinity && prices[from] + cost < next[to]) {
        next[to] = prices[from] + cost;
      }
    }
    prices = next;
  }
  return prices[dst] === Infinity ? -1 : prices[dst];
}

console.log(findCheapestPrice(3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1));   // 200
```

Time O(k times E). Plain Dijkstra is wrong here because the cheapest path might use too many stops.

If Bellman-Ford can still improve a distance after V - 1 rounds, there is a negative cycle.

## Floyd-Warshall: all pairs

For every pair of nodes, try going through each possible middle node. Three nested loops, with the middle node on the <b>outside</b>. See [floyd-warshall](/deep-dive/floyd-warshall).

```js
function floydWarshall(n, edges) {
  const dist = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity))
  );
  for (const [a, b, cost] of edges) dist[a][b] = Math.min(dist[a][b], cost);
  for (let via = 0; via < n; via++) {                  // the middle node is the OUTER loop
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][via] + dist[via][j] < dist[i][j]) {
          dist[i][j] = dist[i][via] + dist[via][j];
        }
      }
    }
  }
  return dist;
}
```

O(V cubed), so only for about V up to 400. Used in "City With the Smallest Number of Neighbors at a Threshold Distance" (1334).

## 0-1 BFS

When edges cost only 0 or 1, use a deque: push cost-0 neighbours to the <b>front</b> and cost-1 neighbours to the <b>back</b>. It is O(V + E) and avoids a heap.

## Dry run: Dijkstra on the example roads

| Pop | Heap after | best |
| --- | --- | --- |
| [0, node 0] | [4, 1], [1, 2] | [0, 4, 1, inf] |
| [1, node 2] | [4, 1], [3, 1], [6, 3] | [0, 3, 1, 6] |
| [3, node 1] | [4, 1], [4, 3], [6, 3] | [0, 3, 1, 4] |
| [4, node 1] | stale: 4 > 3, skip | |
| [4, node 3] | [6, 3] | final |
| [6, node 3] | stale, skip | [0, 3, 1, 4] |

## How to spot it

- "Shortest", "cheapest", "fastest", "minimum cost" in a graph or grid with costs.
- "Minimum effort", "least time", "minimise the maximum".
- "At most k stops" means Bellman-Ford style.
- Unweighted "fewest moves" means BFS.
- "All pairs" or a small graph with distances between every pair means Floyd-Warshall.

## Variations

- <b>Path reconstruction</b>: store `previous[node]` whenever you improve a distance.
- <b>Shortest path with state</b>: nodes become `(place, keysHeld)` or `(place, stopsLeft)`.
- <b>Grid with costs</b>: Dijkstra with the directions array.
- <b>A-star</b>: Dijkstra plus a guess of the remaining distance (maps, games).

## Mistakes people make

- Using BFS when edges have different costs.
- Using Dijkstra with negative edges.
- Forgetting the "stale entry" skip, which causes extra work (still correct, but slower).
- Marking nodes visited when pushed instead of when popped in Dijkstra.
- Bellman-Ford: updating in place within a round, which allows more stops than allowed.
- Using `Infinity + cost` without checking, giving wrong comparisons in a language with integer overflow.

## Complexity

- BFS: O(V + E).
- Dijkstra with a heap: O((V + E) log V).
- Bellman-Ford: O(V times E), or O(k times E) with a stop limit.
- Floyd-Warshall: O(V cubed) time, O(V squared) space.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 743 | Network Delay Time | Medium | Basic Dijkstra |
| 787 | Cheapest Flights Within K Stops | Medium | Bellman-Ford rounds |
| 1631 | Path With Minimum Effort | Medium | Dijkstra with max |
| 1514 | Path with Maximum Probability | Medium | Max-heap, multiply |
| 127 | Word Ladder | Hard | BFS on words |
| 778 | Swim in Rising Water | Hard | Minimise the maximum |
| 1334 | Find the City With the Smallest Number of Neighbors at a Threshold Distance | Medium | Floyd-Warshall |

## Explain it back

<details>
<summary>1. Why does Dijkstra pop the closest node first?</summary>

With non-negative edges, no other route can reach that node more cheaply, so its distance is final once it leaves the heap.
</details>

<details>
<summary>2. Why does Dijkstra break with negative edges?</summary>

A later negative edge could lower the cost of a node that was already finalised, but Dijkstra never goes back to fix it.
</details>

<details>
<summary>3. Why is BFS enough for unweighted graphs?</summary>

Every edge costs one, so the number of edges is the cost, and BFS reaches nodes in order of edge count.
</details>

<details>
<summary>4. Why does "at most k stops" suggest Bellman-Ford?</summary>

After round r, Bellman-Ford knows the best costs using at most r edges, which maps directly to a limit on stops.
</details>

<details>
<summary>5. What does the stale-entry check do in Dijkstra?</summary>

The heap can hold several entries for one node. When an old, larger distance is popped, the check skips it because a better one was already processed.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Relax an edge | Try to improve a distance through it |
| Dijkstra | Heap, expand the closest node |
| Stale entry | Old heap item with a worse distance |
| Bellman-Ford | Relax all edges, V - 1 rounds |
| Floyd-Warshall | Try every middle node, all pairs |
| 0-1 BFS | Deque with cost-0 at the front |
| Minimise the maximum | Dijkstra with `max` instead of `+` |
| Negative cycle | Distances keep improving forever |
| Time | O((V + E) log V) for Dijkstra |

Next: <b>Minimum spanning trees and more graph tricks</b>.
