<callout icon="" color="blue_bg">
<b>In one line.</b> A heap always gives you the smallest (or largest) item in O(1) and lets you add or remove in O(log n), which makes "top k", "k-th largest", "merge k lists" and "running median" fast.
</callout>

## The problem

Billu Class has 1,000,000 quiz scores. The homepage must show the top 10 students.

Sorting all one million scores costs O(n log n). But you only need 10. A heap of size 10 gives the top 10 in O(n log 10), which is nearly O(n). When the question says "k largest", "k closest" or "next most urgent", think heap.

## The picture

A heap is a binary tree with one rule. In a <b>min-heap</b>, every parent is smaller than or equal to its children. So the smallest item is always at the top (the root). A <b>max-heap</b> is the opposite.

```
        1
      /   \
     3     2
    / \   /
   7   5 4
```

The clever part: it is stored in a plain array, with no pointers.

| Position i | Where it is |
| --- | --- |
| Parent of i | `Math.floor((i - 1) / 2)` |
| Left child | `2 * i + 1` |
| Right child | `2 * i + 2` |

The array for the tree above is `[1, 3, 2, 7, 5, 4]`.

## The two moves

- <b>Push</b>: add the item at the end, then "bubble it up": while it is smaller than its parent, swap them. At most log n swaps.
- <b>Pop</b>: take the root. Move the last item to the root, then "sink it down": swap with the smaller child until the rule holds again. At most log n swaps.

Step through both in the [heap-push-pop in-depth visual](/deep-dive/heap-push-pop).

| Operation | Cost |
| --- | --- |
| Peek the top | O(1) |
| Push | O(log n) |
| Pop | O(log n) |
| Build a heap from n items | O(n) |

A <b>priority queue</b> is the idea ("always serve the most important"). A <b>heap</b> is the usual way to build it.

## The MinHeap class

JavaScript has no built-in heap. This is the same class from lesson 1.3. Copy it into your solutions.

```js
class MinHeap {
  constructor(compare = (a, b) => a - b) {
    this.data = [];
    this.compare = compare;
  }
  size() { return this.data.length; }
  peek() { return this.data[0]; }
  push(value) {
    this.data.push(value);
    let i = this.data.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.compare(this.data[i], this.data[parent]) >= 0) break;
      [this.data[i], this.data[parent]] = [this.data[parent], this.data[i]];
      i = parent;
    }
  }
  pop() {
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0) {
      this.data[0] = last;
      let i = 0;
      while (true) {
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        let smallest = i;
        if (left < this.data.length && this.compare(this.data[left], this.data[smallest]) < 0) smallest = left;
        if (right < this.data.length && this.compare(this.data[right], this.data[smallest]) < 0) smallest = right;
        if (smallest === i) break;
        [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
        i = smallest;
      }
    }
    return top;
  }
}
```

Flip the comparison for a max-heap: `new MinHeap((a, b) => b - a)`. For pairs, compare inside: `(a, b) => a[0] - b[0]`.

## Pattern 1: top k with a heap of size k (LeetCode 215, 703)

To keep the k <b>largest</b> items, use a <b>min</b>-heap of size k. The smallest of the "top k" sits on top. If a new item beats it, replace it.

```js
function findKthLargest(numbers, k) {
  const heap = new MinHeap();
  for (const value of numbers) {
    heap.push(value);
    if (heap.size() > k) heap.pop();      // drop the smallest: it is not in the top k
  }
  return heap.peek();                      // the k-th largest
}

console.log(findKthLargest([3, 2, 1, 5, 6, 4], 2));   // 5
```

It feels backwards, so remember: <b>k largest, use a min-heap</b>. The top of a size-k min-heap is exactly the boundary. O(n log k) time, O(k) space. Compare the [kth-largest in-depth visual](/deep-dive/kth-largest).

### Top k frequent elements (LeetCode 347)

Count with a Map, then keep a min-heap of size k ordered by count.

```js
function topKFrequent(numbers, k) {
  const counts = new Map();
  for (const value of numbers) counts.set(value, (counts.get(value) ?? 0) + 1);
  const heap = new MinHeap((a, b) => a[1] - b[1]);      // pairs: [value, count]
  for (const entry of counts) {
    heap.push(entry);
    if (heap.size() > k) heap.pop();
  }
  return heap.data.map((pair) => pair[0]);
}

console.log(topKFrequent([1, 1, 1, 2, 2, 3], 2));   // [2, 1] (order may vary)
```

### K closest points to the origin (LeetCode 973)

For the k <b>closest</b>, use a <b>max</b>-heap of size k by distance. Pop the farthest whenever the heap grows beyond k.

```js
function kClosest(points, k) {
  const heap = new MinHeap((a, b) => b[0] - a[0]);       // max-heap by distance
  for (const [x, y] of points) {
    heap.push([x * x + y * y, [x, y]]);                  // squared distance is enough
    if (heap.size() > k) heap.pop();
  }
  return heap.data.map((entry) => entry[1]);
}

console.log(kClosest([[1, 3], [-2, 2]], 1));   // [[-2, 2]]
```

## Pattern 2: merge k sorted lists (LeetCode 23)

Put the first node of each list in a min-heap. Pop the smallest, attach it to the answer, and push that node's next. The heap always holds at most k items. See [merge-k-sorted-lists](/deep-dive/merge-k-sorted-lists).

```js
function mergeKLists(lists) {
  const heap = new MinHeap((a, b) => a.value - b.value);
  for (const node of lists) if (node !== null) heap.push(node);
  const dummy = { value: 0, next: null };
  let tail = dummy;
  while (heap.size() > 0) {
    const smallest = heap.pop();
    tail.next = smallest;
    tail = smallest;
    if (smallest.next !== null) heap.push(smallest.next);
  }
  return dummy.next;
}
```

O(N log k), where N is the total number of nodes.

## Pattern 3: running median with two heaps (LeetCode 295)

Keep the smaller half of the numbers in a max-heap and the larger half in a min-heap. The median is at one or both tops. Keep the halves balanced in size. See [median-two-heaps](/deep-dive/median-two-heaps).

```js
class MedianFinder {
  constructor() {
    this.low = new MinHeap((a, b) => b - a);     // max-heap: smaller half
    this.high = new MinHeap();                   // min-heap: larger half
  }
  addNum(value) {
    this.low.push(value);
    this.high.push(this.low.pop());              // move the largest of the small half up
    if (this.high.size() > this.low.size()) {
      this.low.push(this.high.pop());            // keep low as the same size or one bigger
    }
  }
  findMedian() {
    if (this.low.size() > this.high.size()) return this.low.peek();
    return (this.low.peek() + this.high.peek()) / 2;
  }
}

const finder = new MedianFinder();
[1, 2, 3].forEach((n) => finder.addNum(n));
console.log(finder.findMedian());   // 2
```

Adding is O(log n); the median is O(1).

## Pattern 4: scheduling and "always take the best next"

Task Scheduler (621), Last Stone Weight (1046), Reorganize String (767), Meeting Rooms II: each time, you take the most important item, do something with it, and maybe put a changed item back. That loop is "pop, process, push".

```js
function lastStoneWeight(stones) {
  const heap = new MinHeap((a, b) => b - a);             // max-heap
  stones.forEach((s) => heap.push(s));
  while (heap.size() > 1) {
    const heaviest = heap.pop();
    const second = heap.pop();
    if (heaviest !== second) heap.push(heaviest - second);
  }
  return heap.size() === 0 ? 0 : heap.peek();
}

console.log(lastStoneWeight([2, 7, 4, 1, 8, 1]));   // 1
```

Dijkstra's shortest path (Part 5) is also this pattern: always expand the closest unvisited node.

<details>
<summary>Same in Java: k-th largest</summary>

```java
public int findKthLargest(int[] numbers, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();   // min-heap by default
    for (int value : numbers) {
        heap.add(value);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}
```
</details>

## Dry run: findKthLargest([3, 2, 1, 5, 6, 4], 2)

| Item | Heap after push | Size > 2? | Heap after |
| --- | --- | --- | --- |
| 3 | [3] | no | [3] |
| 2 | [2, 3] | no | [2, 3] |
| 1 | [1, 3, 2] | yes, pop 1 | [2, 3] |
| 5 | [2, 3, 5] | yes, pop 2 | [3, 5] |
| 6 | [3, 5, 6] | yes, pop 3 | [5, 6] |
| 4 | [4, 6, 5] | yes, pop 4 | [5, 6] |

Top is 5, the second largest.

## How to spot it

- "K largest", "k smallest", "k most frequent", "k closest".
- "Merge k sorted ..." (lists or arrays).
- "Median of a stream".
- "Always process the most urgent or cheapest first".
- You keep sorting the same array again and again in a loop.

## Heap or sort?

| Situation | Better choice |
| --- | --- |
| You need all items in order, once | Sort |
| You need only k items out of n, k is small | Heap, O(n log k) |
| Items keep arriving and you need the best so far | Heap |
| Only the k-th element, one time | Quickselect (O(n) average) |

## Mistakes people make

- Using a max-heap for k largest, which keeps the wrong items.
- Forgetting to cap the heap at size k.
- Popping when the heap is empty.
- Comparing only the first value of a pair when ties need a rule.
- Expecting `heap.data` to be sorted. It is only partly ordered. The top is the smallest, and the rest is not in order.
- Writing a heap from scratch when you could state "I assume a priority queue" and move on.

## Complexity

- Push and pop: O(log n). Peek: O(1).
- Top k from n items: O(n log k) time, O(k) space.
- Merge k lists with N total nodes: O(N log k).
- Two-heap median: O(log n) per insert, O(1) per median.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 703 | Kth Largest Element in a Stream | Easy | Min-heap of size k |
| 215 | Kth Largest Element in an Array | Medium | Same, or quickselect |
| 1046 | Last Stone Weight | Easy | Max-heap loop |
| 973 | K Closest Points to Origin | Medium | Max-heap of size k |
| 347 | Top K Frequent Elements | Medium | Counts, then heap |
| 621 | Task Scheduler | Medium | Greedy with a heap |
| 23 | Merge k Sorted Lists | Hard | Heap of list heads |
| 295 | Find Median from Data Stream | Hard | Two heaps |
| 767 | Reorganize String | Medium | Always take the most frequent |

## Explain it back

<details>
<summary>1. Why is a heap stored in an array?</summary>

A heap is a complete binary tree, so parent and child positions follow simple index rules. No pointers are needed.
</details>

<details>
<summary>2. Why is pushing O(log n)?</summary>

The new item bubbles up at most the height of the tree, which is about log n levels.
</details>

<details>
<summary>3. To get the k largest items, why use a min-heap?</summary>

The min-heap of size k keeps the k biggest seen so far, and its top is the smallest of them. A new item that beats the top replaces it.
</details>

<details>
<summary>4. How do two heaps give a running median?</summary>

A max-heap holds the smaller half and a min-heap the larger half. The median is on top of one heap, or the average of both tops.
</details>

<details>
<summary>5. When would you not use a heap?</summary>

When you need everything sorted once (just sort), or only one k-th value (quickselect), or the data is tiny.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Heap | Tree where a parent beats its children |
| Min-heap | Smallest on top |
| Max-heap | Largest on top |
| Priority queue | "Serve the most important first" |
| Bubble up, sink down | The two repair moves |
| Parent of i | `(i - 1) >> 1` |
| Children of i | `2i + 1`, `2i + 2` |
| k largest | Min-heap of size k |
| k smallest | Max-heap of size k |
| Time | O(log n) per push or pop |

Next: <b>Binary trees</b>, where recursion and the "return something up" habit become your main tool.
