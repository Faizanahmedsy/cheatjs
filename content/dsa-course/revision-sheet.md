<callout icon="" color="blue_bg">
<b>In one line.</b> Everything you need the night before an interview: the pattern finder, every template in short form, and the complexity table, on one page.
</callout>

## Pattern finder

| If the problem says | Think | Lesson |
| --- | --- | --- |
| Find a pair, count, "have I seen this" | Hash map or set | [Hashing](/dsa-course/hashing) |
| Sorted array, pair or triple with a sum | Two pointers | [Two pointers](/dsa-course/two-pointers) |
| Longest or shortest contiguous part | Sliding window | [Sliding window](/dsa-course/sliding-window) |
| Sum of a range, many queries | Prefix sum | [Prefix sum](/dsa-course/prefix-sum) |
| Best contiguous sum, merge ranges | Kadane, intervals | [Kadane and intervals](/dsa-course/kadane-and-intervals) |
| Sorted data, "minimum that works" | Binary search | [Binary search](/dsa-course/binary-search) |
| Matching brackets, next greater | Stack | [Stacks](/dsa-course/stacks) |
| Level by level, shortest steps | Queue and BFS | [Queues](/dsa-course/queues-deques) |
| Top K, running median | Heap | [Heaps](/dsa-course/heaps) |
| Linked list cycle, middle, reverse | Slow-fast pointers | [Linked lists](/dsa-course/linked-lists) |
| Tree depth, paths, same tree | DFS recursion | [Binary trees](/dsa-course/binary-trees) |
| Ordered tree questions | BST inorder and bounds | [BST](/dsa-course/bst) |
| Build a tree from traversals | Root plus split | [Tree construction](/dsa-course/tree-construction) |
| Prefix search, word dictionary | Trie | [Tries](/dsa-course/tries) |
| Islands, connected parts, grid walk | Graph DFS or BFS | [Graph basics](/dsa-course/graph-basics) |
| Ordering with dependencies | Topological sort | [Topological sort](/dsa-course/topological-sort) |
| Groups merging, redundant edge | Union-Find | [Union-Find](/dsa-course/union-find) |
| Cheapest route | Dijkstra, Bellman-Ford | [Shortest paths](/dsa-course/shortest-paths) |
| Connect everything cheaply | MST | [MST](/dsa-course/mst-and-advanced-graphs) |
| All subsets, permutations, placements | Backtracking | [Backtracking](/dsa-course/backtracking) |
| Count ways, min or max over choices | DP | [DP intro](/dsa-course/dp-intro) |
| Pick items under a limit | Knapsack DP | [Knapsack](/dsa-course/dp-knapsack) |
| Best local choice, sort then sweep | Greedy | [Greedy](/dsa-course/greedy) |
| Pairs cancel, powers of two | Bits | [Bits and maths](/dsa-course/bits-and-math) |
| Cache, range updates, text search | Advanced structures | [Advanced structures](/dsa-course/advanced-structures) |

## Complexity table

| Structure or algorithm | Main cost |
| --- | --- |
| Array index, push, pop | O(1) |
| Array insert or delete in the middle | O(n) |
| Hash map or set | O(1) average |
| Sort | O(n log n) |
| Binary search | O(log n) |
| Heap push, pop | O(log n); peek O(1); build O(n) |
| BST (balanced) | O(log n); skewed O(n) |
| Trie insert, search | O(length of the word) |
| BFS, DFS | O(V + E) |
| Dijkstra | O((V + E) log V) |
| Bellman-Ford | O(V times E) |
| Kruskal | O(E log E) |
| Union-Find | Almost O(1) |
| Topological sort | O(V + E) |
| Subsets | O(2 to the n) |
| Permutations | O(n factorial) |
| 2D DP | O(rows times columns) |
| Fenwick or segment tree | O(log n) |
| KMP | O(n + m) |

## Templates in short

### Two pointers on a sorted array

```js
function pairWithSum(sorted, target) {
  let left = 0;
  let right = sorted.length - 1;
  while (left < right) {
    const sum = sorted[left] + sorted[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;
    else right--;
  }
  return [-1, -1];
}
```

### Sliding window (longest valid)

```js
function longestValid(items, isValidAfterAdd) {
  let left = 0;
  let best = 0;
  const window = new Map();
  for (let right = 0; right < items.length; right++) {
    window.set(items[right], (window.get(items[right]) ?? 0) + 1);
    while (!isValidAfterAdd(window)) {                    // shrink until valid again
      window.set(items[left], window.get(items[left]) - 1);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

### Prefix sum with a map (subarray equals k)

```js
function subarraySum(numbers, k) {
  const seen = new Map([[0, 1]]);
  let running = 0;
  let count = 0;
  for (const value of numbers) {
    running += value;
    count += seen.get(running - k) ?? 0;
    seen.set(running, (seen.get(running) ?? 0) + 1);
  }
  return count;
}
```

### Binary search (first index where a condition holds)

```js
function firstTrue(low, high, isGood) {
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (isGood(middle)) high = middle;
    else low = middle + 1;
  }
  return low;
}
```

### Monotonic stack (next greater element)

```js
function nextGreater(numbers) {
  const answer = new Array(numbers.length).fill(-1);
  const stack = [];                                       // indexes, values decreasing
  for (let i = 0; i < numbers.length; i++) {
    while (stack.length && numbers[stack[stack.length - 1]] < numbers[i]) {
      answer[stack.pop()] = numbers[i];
    }
    stack.push(i);
  }
  return answer;
}
```

### BFS by levels

```js
function bfsLevels(start, neighbours) {
  const visited = new Set([start]);
  let level = [start];
  let steps = 0;
  while (level.length) {
    const next = [];
    for (const node of level) {
      for (const other of neighbours(node)) {
        if (!visited.has(other)) {
          visited.add(other);
          next.push(other);
        }
      }
    }
    level = next;
    steps++;
  }
  return steps - 1;                                       // number of edges to the last level
}
```

### DFS on a grid (flood fill)

```js
function floodFill(grid, row, col) {
  if (row < 0 || col < 0 || row >= grid.length || col >= grid[0].length) return 0;
  if (grid[row][col] !== 1) return 0;
  grid[row][col] = 2;                                     // mark visited
  return 1 + floodFill(grid, row + 1, col) + floodFill(grid, row - 1, col)
           + floodFill(grid, row, col + 1) + floodFill(grid, row, col - 1);
}
```

### Tree DFS (depth)

```js
function maxDepth(node) {
  if (node === null) return 0;
  return 1 + Math.max(maxDepth(node.left), maxDepth(node.right));
}
```

### Union-Find

```js
class UnionFind {
  constructor(size) {
    this.parent = Array.from({ length: size }, (_, i) => i);
    this.rank = new Array(size).fill(0);
  }
  find(x) {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);   // path compression
    return this.parent[x];
  }
  union(a, b) {
    let rootA = this.find(a);
    let rootB = this.find(b);
    if (rootA === rootB) return false;
    if (this.rank[rootA] < this.rank[rootB]) [rootA, rootB] = [rootB, rootA];
    this.parent[rootB] = rootA;
    if (this.rank[rootA] === this.rank[rootB]) this.rank[rootA]++;
    return true;
  }
}
```

### Topological sort (Kahn)

```js
function topoSort(count, edges) {
  const graph = Array.from({ length: count }, () => []);
  const indegree = new Array(count).fill(0);
  for (const [from, to] of edges) {
    graph[from].push(to);
    indegree[to]++;
  }
  const queue = [];
  for (let i = 0; i < count; i++) if (indegree[i] === 0) queue.push(i);
  const order = [];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    order.push(node);
    for (const next of graph[node]) {
      if (--indegree[next] === 0) queue.push(next);
    }
  }
  return order.length === count ? order : [];             // empty means a cycle
}
```

### Backtracking (subsets)

```js
function subsets(items) {
  const results = [];
  const path = [];
  function explore(start) {
    results.push([...path]);
    for (let i = start; i < items.length; i++) {
      path.push(items[i]);                                // choose
      explore(i + 1);                                     // explore
      path.pop();                                         // undo
    }
  }
  explore(0);
  return results;
}
```

### DP (0/1 knapsack, one row)

```js
function knapsack(weights, values, capacity) {
  const best = new Array(capacity + 1).fill(0);
  for (let item = 0; item < weights.length; item++) {
    for (let room = capacity; room >= weights[item]; room--) {      // backwards: use each item once
      best[room] = Math.max(best[room], best[room - weights[item]] + values[item]);
    }
  }
  return best[capacity];
}
```

### DP (coin change, unlimited)

```js
function coinChange(coins, amount) {
  const fewest = new Array(amount + 1).fill(Infinity);
  fewest[0] = 0;
  for (let total = 1; total <= amount; total++) {
    for (const coin of coins) {
      if (coin <= total) fewest[total] = Math.min(fewest[total], fewest[total - coin] + 1);
    }
  }
  return fewest[amount] === Infinity ? -1 : fewest[amount];
}
```

### Dijkstra (with the course's MinHeap idea)

```js
function dijkstra(graph, source, count) {
  const dist = new Array(count).fill(Infinity);
  dist[source] = 0;
  const queue = [[0, source]];                            // [distance, node]; use a real heap in an interview
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);                    // replace with MinHeap.pop for O(log n)
    const [distance, node] = queue.shift();
    if (distance > dist[node]) continue;
    for (const [next, weight] of graph[node]) {
      if (distance + weight < dist[next]) {
        dist[next] = distance + weight;
        queue.push([dist[next], next]);
      }
    }
  }
  return dist;
}
```

### Greedy (interval scheduling)

```js
function maxNonOverlapping(intervals) {
  intervals.sort((a, b) => a[1] - b[1]);                  // by end time
  let lastEnd = -Infinity;
  let count = 0;
  for (const [start, end] of intervals) {
    if (start >= lastEnd) {
      count++;
      lastEnd = end;
    }
  }
  return count;
}
```

### Bits

```js
const dropLowestBit = (n) => n & (n - 1);
const isPowerOfTwo = (n) => n > 0 && (n & (n - 1)) === 0;
const singleNumber = (numbers) => numbers.reduce((a, b) => a ^ b, 0);
```

## Night-before checklist

- Say the 7 steps out loud once.
- Re-read this page, then the cheat card of any pattern you feel weak on.
- Re-type three templates from memory (a window, a BFS, a DP).
- Know the complexity of everything you wrote.
- Sleep. A rested brain beats one more problem.

## Explain it back

<details>
<summary>1. What are the first questions to ask on any problem?</summary>

Input size, duplicates, negatives, sorted or not, empty input, and what exactly to return.
</details>

<details>
<summary>2. How do you choose between BFS and DFS?</summary>

BFS for shortest steps or level by level, DFS for exploring all paths, components, and tree recursion.
</details>

<details>
<summary>3. How do you choose between greedy and DP?</summary>

If a local best choice is provably safe, use greedy. If you cannot prove it, or a counter-example breaks it, use DP.
</details>

<details>
<summary>4. What is the sign that a problem is a sliding window?</summary>

It asks for the longest, shortest or best contiguous subarray or substring, and a window can be expanded and shrunk by one element at a time.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Pattern first | Find the pattern, then the template |
| Brute force | Say it, then improve it |
| Trace | Test by hand |
| Complexity | Always state it |
| Re-solve | The next day, from a blank page |

You have reached the end of the course. Next: do the 75 problems in the [playbook](/dsa-course/interview-playbook), then mock interviews.
