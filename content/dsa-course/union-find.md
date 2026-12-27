<callout icon="" color="blue_bg">
<b>In one line.</b> Union-Find (disjoint set union) keeps track of groups that merge over time, and answers "are these two in the same group?" in nearly O(1) using a forest of parent pointers with path compression.
</callout>

## The problem

Billu Class students form study groups. Asha joins Ravi's group. Ravi's group merges with Meera's. The question that keeps coming: "Are Asha and Meera in the same group right now?"

A graph search can answer it, but it must run again after every merge. Union-Find keeps the groups up to date as they merge, and each question takes a few steps.

## The idea

Every item points to a parent. Following parents leads to a <b>root</b>, and the root names the group. Two items are in the same group when they have the same root.

```
Start: each item is its own group      1   2   3   4   5

union(1, 2): point 2's root at 1's     1<-2   3   4   5

union(3, 4); union(2, 4):              1<-2     and   3<-4   then the roots join:
                                       1 <- 2, 1 <- 3 <- 4     (one group: 1, 2, 3, 4)
```

Two operations:

- <b>find(x)</b>: follow parents up to the root.
- <b>union(a, b)</b>: find both roots; if different, attach one root under the other.

See it in the [union-find in-depth visual](/deep-dive/union-find).

## Two speed-ups that make it almost O(1)

<b>Path compression</b>: while finding the root, make every node on the way point directly to the root. Later finds are one step.

<b>Union by size (or rank)</b>: attach the smaller tree under the larger one, so trees stay shallow.

With both, each operation costs O(alpha of n), where alpha is the inverse Ackermann function, which is at most 4 for any input you will ever see. Treat it as constant.

## The template

```js
class UnionFind {
  constructor(size) {
    this.parent = Array.from({ length: size }, (_, i) => i);   // everyone is their own root
    this.size = new Array(size).fill(1);                        // size of each group
    this.components = size;                                     // number of groups
  }

  find(x) {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);               // path compression
    }
    return this.parent[x];
  }

  union(a, b) {
    let rootA = this.find(a);
    let rootB = this.find(b);
    if (rootA === rootB) return false;                          // already together
    if (this.size[rootA] < this.size[rootB]) [rootA, rootB] = [rootB, rootA];
    this.parent[rootB] = rootA;                                 // smaller under larger
    this.size[rootA] += this.size[rootB];
    this.components--;
    return true;                                                // a merge happened
  }

  connected(a, b) {
    return this.find(a) === this.find(b);
  }
}

const groups = new UnionFind(5);
groups.union(0, 1);
groups.union(1, 2);
console.log(groups.connected(0, 2));   // true
console.log(groups.connected(0, 4));   // false
console.log(groups.components);        // 3
```

Memorise this class. About 20 lines, and it solves a whole family of problems. The return value of `union` (true when it merged) is the key to several of them.

## Problem 1: number of provinces (LeetCode 547)

`isConnected[i][j] = 1` means city i and j are directly connected. Count the groups of cities.

```js
function findCircleNum(isConnected) {
  const n = isConnected.length;
  const uf = new UnionFind(n);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (isConnected[i][j] === 1) uf.union(i, j);
    }
  }
  return uf.components;
}

console.log(findCircleNum([[1, 1, 0], [1, 1, 0], [0, 0, 1]]));   // 2
```

DFS also works here (graph lesson). Union-Find shines when edges arrive one at a time.

## Problem 2: number of connected components in a graph (LeetCode 323, premium)

Given n nodes and a list of edges, count the components. The same loop: union each edge, return `components`.

```js
function countComponents(n, edges) {
  const uf = new UnionFind(n);
  for (const [a, b] of edges) uf.union(a, b);
  return uf.components;
}
```

## Problem 3: redundant connection (LeetCode 684)

A tree with one extra edge has a cycle. Return the edge that, when added, closed the loop. Add edges in order. If `union` returns false, the two nodes were already connected, so this edge creates a cycle.

```js
function findRedundantConnection(edges) {
  const uf = new UnionFind(edges.length + 1);
  for (const [a, b] of edges) {
    if (!uf.union(a, b)) return [a, b];       // already connected: this edge makes a cycle
  }
  return [];
}

console.log(findRedundantConnection([[1, 2], [1, 3], [2, 3]]));   // [2, 3]
```

This is also the standard way to detect a cycle in an <i>undirected</i> graph.

## Problem 4: accounts merge (LeetCode 721)

Accounts are lists of a name plus emails. Two accounts belong to the same person if they share an email. Treat each account as an item. Union accounts that share an email, then group the emails by root.

```js
function accountsMerge(accounts) {
  const uf = new UnionFind(accounts.length);
  const emailOwner = new Map();                         // email -> first account that had it
  accounts.forEach((account, index) => {
    for (let i = 1; i < account.length; i++) {
      const email = account[i];
      if (emailOwner.has(email)) uf.union(index, emailOwner.get(email));
      else emailOwner.set(email, index);
    }
  });
  const groups = new Map();                              // root account -> set of emails
  for (const [email, index] of emailOwner) {
    const root = uf.find(index);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(email);
  }
  const result = [];
  for (const [root, emails] of groups) {
    result.push([accounts[root][0], ...emails.sort()]);
  }
  return result;
}
```

## Problem 5: satisfiability of equations (LeetCode 990)

Equations like `a==b` and `b!=a`. First union all the `==` pairs. Then every `!=` pair must be in <i>different</i> groups.

```js
function equationsPossible(equations) {
  const uf = new UnionFind(26);
  for (const equation of equations) {
    if (equation[1] === "=") {
      uf.union(equation.charCodeAt(0) - 97, equation.charCodeAt(3) - 97);
    }
  }
  for (const equation of equations) {
    if (equation[1] === "!") {
      if (uf.connected(equation.charCodeAt(0) - 97, equation.charCodeAt(3) - 97)) return false;
    }
  }
  return true;
}

console.log(equationsPossible(["a==b", "b!=a"]));   // false
```

## Problem 6: making a network connected (LeetCode 1319)

n computers and cables. What is the least number of cable moves to connect everyone? You need `components - 1` cables to join the groups, and you have spare cables whenever `union` fails (a redundant cable). If total cables are fewer than `n - 1`, it is impossible.

```js
function makeConnected(n, connections) {
  if (connections.length < n - 1) return -1;            // not enough cables at all
  const uf = new UnionFind(n);
  for (const [a, b] of connections) uf.union(a, b);
  return uf.components - 1;
}

console.log(makeConnected(4, [[0, 1], [0, 2], [1, 2]]));   // 1
```

## Union-Find or DFS?

| Situation | Better choice |
| --- | --- |
| One static graph, count components | DFS or BFS, equally simple |
| Edges arrive one at a time and you ask after each | Union-Find |
| Undirected cycle detection | Union-Find |
| You need the path between nodes | DFS or BFS |
| Directed graph | Not Union-Find (it ignores direction) |
| Kruskal's minimum spanning tree | Union-Find (next lessons) |

## Dry run: union(0,1), union(1,2) on 5 items

| Step | parent array | components |
| --- | --- | --- |
| Start | [0, 1, 2, 3, 4] | 5 |
| union(0, 1): roots 0 and 1, sizes equal, 1 under 0 | [0, 0, 2, 3, 4] | 4 |
| union(1, 2): find(1) = 0, root of 2 is 2, 2 under 0 | [0, 0, 0, 3, 4] | 3 |
| connected(0, 2)? roots 0 and 0 | true | 3 |

## How to spot it

- "Connected", "same group", "merge", "share something".
- Edges given as a stream, or updates over time.
- "Does adding this edge create a cycle?" in an undirected graph.
- Equivalence relations: "a equals b", "similar strings".
- Minimum spanning tree (Kruskal).

## Variations

- <b>Weighted Union-Find</b>: store a ratio to the parent (Evaluate Division, LeetCode 399).
- <b>Union-Find on a grid</b>: map `(row, col)` to `row * cols + col` (Number of Islands II).
- <b>Undo (rollback)</b>: union by size without path compression, advanced offline problems.
- <b>Largest component size</b>: read `size` of the root.

## Mistakes people make

- Calling `union` with the items instead of the roots, or forgetting to `find` both first.
- Forgetting `components--` only when a real merge happens.
- Writing `parent[x] = parent[parent[x]]` once instead of full path compression (works but weaker).
- Using it for directed graphs.
- Off-by-one: node labels starting at 1 need an array of size `n + 1`.
- Counting groups by counting distinct `parent[i]` without calling `find` first.

## Complexity

- Time: nearly O(1) per operation (inverse Ackermann). Building from E edges: O(E times alpha).
- Space: O(n) for the parent and size arrays.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 547 | Number of Provinces | Medium | Count components |
| 684 | Redundant Connection | Medium | Failed union means cycle |
| 323 | Number of Connected Components in an Undirected Graph (Premium) | Medium | Union all edges; free alternative: 547 |
| 721 | Accounts Merge | Medium | Group by shared item |
| 1319 | Number of Operations to Make Network Connected | Medium | Spare edges |
| 990 | Satisfiability of Equality Equations | Medium | Union, then check |
| 399 | Evaluate Division | Medium | Weighted version |

## Explain it back

<details>
<summary>1. What do `find` and `union` do?</summary>

`find` follows parent pointers to the root that names the item's group. `union` joins the groups of two items by attaching one root under the other.
</details>

<details>
<summary>2. What is path compression?</summary>

During `find`, every node visited is pointed straight at the root, so later finds on those nodes take one step.
</details>

<details>
<summary>3. Why union by size?</summary>

Attaching the smaller tree under the larger keeps trees shallow, so finds stay fast.
</details>

<details>
<summary>4. How does Union-Find detect a cycle in an undirected graph?</summary>

If an edge connects two nodes that already have the same root, adding it would close a loop. A union that returns false signals this.
</details>

<details>
<summary>5. Why is it not used for directed graphs?</summary>

It only models "same group", which has no direction, so it cannot tell which way an edge points.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| parent[] | Each item's parent; roots point to themselves |
| Root | Name of the group |
| find | Go up to the root, compress the path |
| union | Join two roots |
| connected | Same root |
| Path compression | Point visited nodes at the root |
| Union by size | Smaller tree under larger |
| components | Starts at n, drops on each real merge |
| Time | About O(1) per operation |

Next: <b>Shortest paths</b>, when edges have costs.
