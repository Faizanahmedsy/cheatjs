<callout icon="" color="blue_bg">
<b>In one line.</b> A few extra structures show up in harder interviews: the LRU cache (hash map plus linked list), segment trees and Fenwick trees (fast range queries with updates), string matching (KMP and rolling hash), and ordered sets; you should be able to explain what each does and when to reach for it.
</callout>

## How deep to go

This lesson is at "explain and recognise" depth. In an interview you will rarely be asked to code a segment tree from memory. You are far more likely to be asked: "What would you use for range sums with updates?" and to answer "a Fenwick tree or segment tree, O(log n) each" with a short reason. The LRU cache is the exception: it is asked often and you should be able to code it.

## 1. LRU cache (LeetCode 146)

A cache of fixed size. When it is full, it throws away the <b>least recently used</b> item. Both `get` and `put` must be O(1).

One structure is not enough:

- A hash map finds an item in O(1), but cannot tell you which is oldest.
- A linked list keeps order and can remove or move a node in O(1) if you hold the node, but cannot find a node quickly.

Combine them: the map points from a key to its node; the doubly linked list keeps nodes in order of use, newest at the front. See [lru-cache](/deep-dive/lru-cache).

JavaScript's `Map` remembers insertion order, so a shortcut exists: delete and re-insert a key to make it newest, and the first key in the Map is the oldest.

```js
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();                       // insertion order = usage order
  }
  get(key) {
    if (!this.map.has(key)) return -1;
    const value = this.map.get(key);
    this.map.delete(key);                       // move to the newest position
    this.map.set(key, value);
    return value;
  }
  put(key, value) {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      const oldest = this.map.keys().next().value;   // the first key is the least recently used
      this.map.delete(oldest);
    }
  }
}

const cache = new LRUCache(2);
cache.put(1, 1);
cache.put(2, 2);
cache.get(1);              // 1: key 1 becomes newest
cache.put(3, 3);           // evicts key 2
console.log(cache.get(2)); // -1
```

An interviewer often says "now without using Map's ordering". Then write the hand-made version: a doubly linked list with dummy head and tail nodes plus a Map from key to node.

```js
class Node {
  constructor(key, value) {
    this.key = key;
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

class LRUCacheManual {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();                         // key -> node
    this.head = new Node(0, 0);                   // dummy: most recent is just after head
    this.tail = new Node(0, 0);                   // dummy: least recent is just before tail
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }
  remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }
  addFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }
  get(key) {
    if (!this.map.has(key)) return -1;
    const node = this.map.get(key);
    this.remove(node);
    this.addFront(node);                          // now the most recent
    return node.value;
  }
  put(key, value) {
    if (this.map.has(key)) this.remove(this.map.get(key));
    const node = new Node(key, value);
    this.map.set(key, node);
    this.addFront(node);
    if (this.map.size > this.capacity) {
      const oldest = this.tail.prev;              // least recently used
      this.remove(oldest);
      this.map.delete(oldest.key);
    }
  }
}
```

This is the exact idea behind real caches such as Redis's `allkeys-lru` policy (see System Design Module 5).

## 2. Range queries with updates: Fenwick tree and segment tree

<b>The problem</b>: an array of daily sales. Two kinds of requests arrive again and again: "what was the total from day l to day r?" and "day 40's number changed to 7". A prefix sum array answers the first in O(1), but an update forces rebuilding it in O(n). A plain loop makes queries O(n). With both kinds of request mixed, we want O(log n) for each.

### Fenwick tree (binary indexed tree)

A compact array where each position stores the sum of a block of items whose size is the lowest set bit of its index. Short code, fast, and the usual choice for "prefix sum with updates" (LeetCode 307, 315).

```js
class FenwickTree {
  constructor(size) {
    this.tree = new Array(size + 1).fill(0);     // 1-indexed
  }
  update(index, delta) {                          // add delta at position index (1-based)
    for (; index < this.tree.length; index += index & -index) {
      this.tree[index] += delta;
    }
  }
  prefixSum(index) {                              // sum of positions 1..index
    let sum = 0;
    for (; index > 0; index -= index & -index) {
      sum += this.tree[index];
    }
    return sum;
  }
  rangeSum(left, right) {                         // positions left..right, 1-based
    return this.prefixSum(right) - this.prefixSum(left - 1);
  }
}

const sales = new FenwickTree(5);
[3, 1, 4, 1, 5].forEach((value, i) => sales.update(i + 1, value));
console.log(sales.rangeSum(2, 4));   // 6
sales.update(3, 10);                  // item 3 grows by 10
console.log(sales.rangeSum(2, 4));   // 16
```

The trick `index & -index` isolates the lowest set bit, which tells how far to jump. You do not need to derive it; remember the two loops (one climbing up for update, one stepping down for query).

### Segment tree

A binary tree where each node stores the answer (sum, minimum, maximum, gcd) for a range, and its children store the answers for the two halves. It is more flexible than a Fenwick tree: it handles minimum and maximum queries, and range updates with lazy propagation. See [segment-tree](/deep-dive/segment-tree).

```js
class SegmentTree {
  constructor(numbers) {
    this.size = numbers.length;
    this.tree = new Array(2 * this.size).fill(0);
    for (let i = 0; i < this.size; i++) this.tree[this.size + i] = numbers[i];   // leaves
    for (let i = this.size - 1; i > 0; i--) {
      this.tree[i] = this.tree[2 * i] + this.tree[2 * i + 1];                      // parents
    }
  }
  update(index, value) {
    let position = index + this.size;
    this.tree[position] = value;
    for (position >>= 1; position >= 1; position >>= 1) {
      this.tree[position] = this.tree[2 * position] + this.tree[2 * position + 1];
    }
  }
  query(left, right) {                            // sum of positions left..right, 0-based
    let sum = 0;
    let low = left + this.size;
    let high = right + this.size + 1;             // half-open range
    while (low < high) {
      if (low & 1) sum += this.tree[low++];
      if (high & 1) sum += this.tree[--high];
      low >>= 1;
      high >>= 1;
    }
    return sum;
  }
}

const tree = new SegmentTree([3, 1, 4, 1, 5]);
console.log(tree.query(1, 3));   // 6
tree.update(2, 14);
console.log(tree.query(1, 3));   // 16
```

| Need | Use |
| --- | --- |
| Range sum, point updates | Fenwick tree (shortest code) |
| Range min, max, gcd, point updates | Segment tree |
| Range updates and range queries | Segment tree with lazy propagation |
| No updates at all | Prefix sums (or a sparse table for min and max) |

All of the above cost O(log n) per operation and O(n) space.

## 3. String matching

<b>The problem</b>: find the first place where `needle` appears in `haystack` (LeetCode 28). The simple way tries every start and compares: O(n times m). Two clever ways reach O(n + m).

### KMP (Knuth-Morris-Pratt)

When a mismatch happens after matching some letters, the plain method throws away what it learned and restarts one letter later. KMP precomputes, for each position in the needle, the length of the longest prefix that is also a suffix (the "failure table"), so after a mismatch it knows how far to jump back inside the needle, never moving backwards in the haystack.

```js
function strStr(haystack, needle) {
  if (needle.length === 0) return 0;
  // failure[i] = length of the longest proper prefix of needle[0..i] that is also a suffix of it
  const failure = new Array(needle.length).fill(0);
  let length = 0;
  for (let i = 1; i < needle.length; i++) {
    while (length > 0 && needle[i] !== needle[length]) length = failure[length - 1];
    if (needle[i] === needle[length]) length++;
    failure[i] = length;
  }
  let matched = 0;
  for (let i = 0; i < haystack.length; i++) {
    while (matched > 0 && haystack[i] !== needle[matched]) matched = failure[matched - 1];
    if (haystack[i] === needle[matched]) matched++;
    if (matched === needle.length) return i - needle.length + 1;
  }
  return -1;
}

console.log(strStr("sadbutsad", "sad"));   // 0
console.log(strStr("leetcode", "leeto"));  // -1
```

For an interview, knowing the idea ("never go backwards in the text; use a table of prefix-suffix overlaps") is usually enough. The built-in `indexOf` is fine in real code.

### Rolling hash (Rabin-Karp)

Turn a window of text into a number (a hash), and update it in O(1) when the window slides by one letter: remove the old letter's contribution, shift, and add the new one. Compare hash numbers instead of whole strings, and only check the letters when hashes match. It is the tool for "find a repeated substring of length k" (LeetCode 187) and for binary-search-plus-hash problems like Longest Duplicate Substring (1044).

```js
function repeatedDnaSequences(text) {
  const length = 10;
  const seen = new Set();
  const repeated = new Set();
  for (let i = 0; i + length <= text.length; i++) {
    const window = text.slice(i, i + length);       // simple version: store the substring itself
    if (seen.has(window)) repeated.add(window);
    else seen.add(window);
  }
  return [...repeated];
}

console.log(repeatedDnaSequences("AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT"));
// ["AAAAACCCCC", "CCCCCAAAAA"]
```

Storing the substring costs O(k) per window; a true rolling hash makes it O(1) but is mainly needed when k is large.

## 4. Ordered sets and maps

A hash map has no order. Sometimes you need: "the smallest key greater than x", "the closest value", "all keys in a range". A balanced binary search tree (a red-black tree) keeps keys sorted with O(log n) insert, delete and neighbour lookup.

- Java: `TreeMap`, `TreeSet`. C++: `std::map`, `std::set`.
- JavaScript has no built-in ordered set. In interviews, say: "I would use an ordered set here" and explain what it needs to do. If forced to code it, a sorted array with binary search (O(n) insert) is acceptable for small inputs, or a heap if you only need the minimum.

Problems that use one: My Calendar I (729), Contains Duplicate III (220), Sliding Window Median (480), Hit Counter variations.

## Other things worth a one-line mention

| Structure | What it is for |
| --- | --- |
| Sparse table | Range minimum queries in O(1) on data that never changes |
| Skip list | Sorted linked list with express lanes; used in Redis sorted sets |
| Bloom filter | "Probably in the set / definitely not", tiny memory, no deletes |
| Disjoint set | Union-Find (earlier lesson) |
| Monotonic queue | Sliding window maximum (earlier lesson) |
| Trie | Prefix search (earlier lesson) |
| Interval tree | Which intervals contain this point |
| LFU cache | Evict the least frequently used (LeetCode 460) |

## Dry run: Fenwick update and query

For a tree of size 5, `update(3, +10)` touches indexes 3, then 3 + 1 = 4, then 4 + 4 = 8 (beyond 5, stop). So positions 3 and 4 change. `prefixSum(4)` reads index 4 (which covers items 1 to 4) and stops. That is why a query or update visits at most about log n positions.

## How to spot it

- "Cache", "evict", "least recently used": LRU.
- Many range queries mixed with updates: Fenwick or segment tree.
- "Find a pattern in text in linear time": KMP or rolling hash.
- "Closest", "next greater key", "in this range", with changing data: ordered set.

## Mistakes people make

- Forgetting to update the hash map when moving or removing a node in the LRU list.
- Off-by-one with 1-based indexes in the Fenwick tree.
- Not using dummy head and tail nodes in the manual LRU.
- Building a segment tree with the wrong size.
- Reaching for an advanced structure when prefix sums would do.

## Complexity

| Structure | Operation | Time |
| --- | --- | --- |
| LRU cache | get, put | O(1) |
| Fenwick tree | update, prefix query | O(log n) |
| Segment tree | update, range query | O(log n) |
| KMP | whole search | O(n + m) |
| Rolling hash | whole search | O(n + m) average |
| Ordered set | insert, delete, neighbour | O(log n) |

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 146 | LRU Cache | Medium | Map plus doubly linked list |
| 307 | Range Sum Query - Mutable | Medium | Fenwick or segment tree |
| 28 | Find the Index of the First Occurrence in a String | Easy | KMP |
| 460 | LFU Cache (optional) | Hard | Frequency buckets |
| 715 | Range Module (optional) | Hard | Ordered intervals |
| 187 | Repeated DNA Sequences | Medium | Fixed-length window hashing |

## Explain it back

<details>
<summary>1. Why does an LRU cache need both a hash map and a linked list?</summary>

The map finds an item in O(1), and the doubly linked list keeps usage order and moves or removes a known node in O(1). Neither can do both jobs alone.
</details>

<details>
<summary>2. When would you pick a Fenwick tree over prefix sums?</summary>

When values change between queries, because prefix sums would need an O(n) rebuild after each update, while a Fenwick tree updates in O(log n).
</details>

<details>
<summary>3. What can a segment tree do that a Fenwick tree cannot easily do?</summary>

Handle range minimum and maximum queries and range updates (with lazy propagation).
</details>

<details>
<summary>4. What is the main idea of KMP?</summary>

After a mismatch, use a precomputed table of prefix-suffix overlaps to jump back inside the pattern, so the search never moves backwards in the text.
</details>

<details>
<summary>5. When do you need an ordered set instead of a hash set?</summary>

When you need order-based queries such as the next larger key, the closest value, or all keys in a range.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| LRU | Evict the least recently used item |
| Map plus linked list | O(1) get and put |
| Fenwick tree | Prefix sums with updates, O(log n) |
| `index & -index` | Lowest set bit |
| Segment tree | Tree of range answers |
| Lazy propagation | Postpone range updates |
| KMP | Prefix-suffix table, no going back |
| Rolling hash | Slide a window hash in O(1) |
| Ordered set | Sorted keys, O(log n) |

Next: <b>The coding interview playbook</b>, how to use everything in a real 45-minute round.
