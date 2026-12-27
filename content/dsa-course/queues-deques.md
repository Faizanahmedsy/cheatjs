<callout icon="" color="blue_bg">
<b>In one line.</b> A queue serves things in the order they arrived (first in, first out), a deque lets you add and remove at both ends, and a monotonic deque finds the maximum of every sliding window in O(n).
</callout>

## The problem

A Billu Class doubt-solving counter serves students in the order they joined the line. Nobody should skip ahead. This is a queue, and it is also the exact structure that makes breadth-first search work in graphs.

Sometimes you also need to remove from the other end: when a student leaves the line early, or when you slide a window and the oldest item expires. That needs a deque (double-ended queue).

## The picture

```
front  [ a  b  c  d ]  back
   take from here      add here
```

| Operation | Meaning | Cost (done well) |
| --- | --- | --- |
| `enqueue(x)` | Add at the back | O(1) |
| `dequeue()` | Remove from the front | O(1) |
| `peek()` | Look at the front | O(1) |

## A queue in JavaScript

The trap: `array.shift()` removes the front but moves every other item, so it costs O(n). In a loop of n removals that is O(n squared). Use a head index.

```js
class Queue {
  constructor() {
    this.items = [];
    this.head = 0;
  }
  enqueue(value) { this.items.push(value); }
  dequeue() {
    if (this.isEmpty()) return undefined;
    const value = this.items[this.head];
    this.head++;
    if (this.head > 1000 && this.head * 2 > this.items.length) {   // drop old, used slots
      this.items = this.items.slice(this.head);
      this.head = 0;
    }
    return value;
  }
  peek() { return this.items[this.head]; }
  isEmpty() { return this.head >= this.items.length; }
  size() { return this.items.length - this.head; }
}

const line = new Queue();
line.enqueue("Asha");
line.enqueue("Ravi");
console.log(line.dequeue(), line.size());   // Asha 1
```

In interviews, a plain array with a head pointer is enough, and saying "shift is O(n), so I use an index" shows you know the cost.

<details>
<summary>Same in Java</summary>

```java
Queue<Integer> queue = new ArrayDeque<>();
queue.offer(5);          // add at the back
int front = queue.poll(); // remove from the front
```
</details>

## Where queues appear

- <b>Breadth-first search</b> on graphs, trees and grids (Parts 4 and 5).
- <b>Task scheduling</b>, request queues, printer queues, message queues in system design.
- <b>Streaming problems</b>: a counter of "requests in the last 3000 ms" (LeetCode 933).

```js
class RecentCounter {
  constructor() {
    this.times = [];
    this.head = 0;
  }
  ping(time) {
    this.times.push(time);
    while (this.times[this.head] < time - 3000) this.head++;    // drop old requests
    return this.times.length - this.head;
  }
}

const counter = new RecentCounter();
console.log(counter.ping(1), counter.ping(100), counter.ping(3001), counter.ping(3002));   // 1 2 3 3
```

## Building one structure from the other

### Queue using two stacks (LeetCode 232)

The input stack receives pushes. When you need to dequeue and the output stack is empty, pour everything from input to output. That reverses the order, so the oldest item ends up on top.

```js
class MyQueue {
  constructor() {
    this.input = [];
    this.output = [];
  }
  push(value) { this.input.push(value); }
  pop() {
    this.peek();
    return this.output.pop();
  }
  peek() {
    if (this.output.length === 0) {
      while (this.input.length > 0) this.output.push(this.input.pop());   // pour over
    }
    return this.output[this.output.length - 1];
  }
  empty() { return this.input.length === 0 && this.output.length === 0; }
}
```

Each item is moved at most twice, so every operation is O(1) amortised.

### Stack using a queue (LeetCode 225)

After each push, rotate the queue so the new item comes to the front: move the older items behind it one by one. Push costs O(n), but pop is O(1).

### Circular queue (LeetCode 622)

A fixed-size array where the head and tail wrap around with `% capacity`, reusing the empty space at the front.

```js
class CircularQueue {
  constructor(capacity) {
    this.items = new Array(capacity);
    this.capacity = capacity;
    this.head = 0;
    this.count = 0;
  }
  enQueue(value) {
    if (this.count === this.capacity) return false;
    this.items[(this.head + this.count) % this.capacity] = value;
    this.count++;
    return true;
  }
  deQueue() {
    if (this.count === 0) return false;
    this.head = (this.head + 1) % this.capacity;
    this.count--;
    return true;
  }
  Front() { return this.count === 0 ? -1 : this.items[this.head]; }
  Rear() { return this.count === 0 ? -1 : this.items[(this.head + this.count - 1) % this.capacity]; }
  isEmpty() { return this.count === 0; }
  isFull() { return this.count === this.capacity; }
}
```

## The deque

A <b>deque</b> (say "deck") allows push and pop at both the front and the back. In JavaScript, arrays give you O(1) at the back (`push`, `pop`) but not at the front, so for deque problems store <b>indexes</b> in an array and use a head pointer, or use two pointers over the array.

Why would you want it? One famous problem.

## The monotonic deque: sliding window maximum (LeetCode 239)

Given an array and a window size k, return the maximum of every window.

<b>Slow</b>: scan each window for its max. O(n times k).

<b>Idea</b>: keep a deque of indexes whose values are in decreasing order. The front is always the maximum of the current window. For each new item:

1. Remove from the <b>back</b> every item that is smaller than the new one. They can never be a maximum again (the new one is bigger and will stay longer).
2. Add the new index at the back.
3. Remove from the <b>front</b> if that index has left the window.
4. The front is the window's maximum.

See it in the [sliding-window-maximum in-depth visual](/deep-dive/sliding-window-maximum).

```js
function maxSlidingWindow(numbers, k) {
  const result = [];
  const deque = [];            // indexes; values decrease from front to back
  let head = 0;                // deque starts at this position of the array
  for (let i = 0; i < numbers.length; i++) {
    while (deque.length > head && numbers[deque[deque.length - 1]] <= numbers[i]) {
      deque.pop();                                   // smaller items at the back are useless
    }
    deque.push(i);
    if (deque[head] <= i - k) head++;                // front index fell out of the window
    if (i >= k - 1) result.push(numbers[deque[head]]);
  }
  return result;
}

console.log(maxSlidingWindow([1, 3, -1, -3, 5, 3, 6, 7], 3));   // [3, 3, 5, 5, 6, 7]
```

Each index enters the deque once and leaves once, so the work is O(n).

## Dry run: maxSlidingWindow([1, 3, -1], 3)

| i | Value | Deque (indexes) | Result |
| --- | --- | --- | --- |
| 0 | 1 | [0] | |
| 1 | 3 | pop 0 (1 <= 3), push 1: [1] | |
| 2 | -1 | push 2: [1, 2] | front is index 1, value 3: output 3 |

## Longest subarray with a limit (LeetCode 1438)

Longest subarray where the max minus the min is at most `limit`. Use two monotonic deques inside a sliding window: one for the maximum, one for the minimum.

```js
function longestSubarray(numbers, limit) {
  const maxDeque = [];    // decreasing values
  const minDeque = [];    // increasing values
  let maxHead = 0;
  let minHead = 0;
  let left = 0;
  let best = 0;
  for (let right = 0; right < numbers.length; right++) {
    while (maxDeque.length > maxHead && numbers[maxDeque[maxDeque.length - 1]] <= numbers[right]) maxDeque.pop();
    while (minDeque.length > minHead && numbers[minDeque[minDeque.length - 1]] >= numbers[right]) minDeque.pop();
    maxDeque.push(right);
    minDeque.push(right);
    while (numbers[maxDeque[maxHead]] - numbers[minDeque[minHead]] > limit) {
      left++;                                           // shrink the window
      if (maxDeque[maxHead] < left) maxHead++;
      if (minDeque[minHead] < left) minHead++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}

console.log(longestSubarray([8, 2, 4, 7], 4));   // 2
```

## How to spot it

- "First come, first served", "process in order of arrival".
- BFS: level by level, shortest path in an unweighted graph.
- "Last k requests", "within a time window".
- Window maximum or minimum, "max minus min" conditions.
- Implement a queue or stack from the other.

## Variations

- <b>Priority queue</b>: serve by importance instead of arrival (next lesson).
- <b>Multi-source BFS</b>: start the queue with many nodes at once.
- <b>Level-by-level processing</b>: take `queue.length` items per round.
- <b>Hit counter and rate limiter</b>: queue of timestamps.

## Mistakes people make

- Using `shift()` in a loop and getting O(n squared).
- Mixing indexes and values in the deque.
- Forgetting to remove the expired front index in window problems.
- Using `<` and `<=` inconsistently: equal items should usually be popped, since the newer one lasts longer.
- Not checking for emptiness before `dequeue`.

## Complexity

- Queue operations with a head index: O(1).
- Two-stack queue: O(1) amortised.
- Monotonic deque window maximum: O(n) time, O(k) space.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 232 | Implement Queue using Stacks | Easy | Pour from input to output |
| 225 | Implement Stack using Queues | Easy | Rotate after push |
| 622 | Design Circular Queue | Medium | Wrap-around with modulo |
| 933 | Number of Recent Calls | Easy | Queue of timestamps |
| 239 | Sliding Window Maximum | Hard | Monotonic deque |
| 1438 | Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit | Medium | Two deques |

## Explain it back

<details>
<summary>1. What is the difference between a stack and a queue?</summary>

A stack removes the newest item first (last in, first out). A queue removes the oldest item first (first in, first out).
</details>

<details>
<summary>2. Why is `shift()` a problem in a loop?</summary>

It moves all remaining items one place, so each call is O(n). A head index avoids moving anything.
</details>

<details>
<summary>3. How can two stacks act as a queue?</summary>

Push into an input stack. When you need the front, pour the input stack into an output stack, which reverses the order, and pop from the output stack.
</details>

<details>
<summary>4. Why does the monotonic deque drop smaller items from the back?</summary>

A smaller older item can never be the window maximum again, because the newer bigger item stays in the window longer.
</details>

<details>
<summary>5. Why is sliding window maximum O(n) and not O(n times k)?</summary>

Each index enters the deque once and leaves once, so total work is proportional to n.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| FIFO | First in, first out |
| Enqueue, dequeue | Add at back, remove from front |
| Head index | Cheap alternative to `shift` |
| Deque | Add and remove at both ends |
| Monotonic deque | Indexes whose values only go one way |
| Front of deque | Current window's max |
| Circular queue | Wrap with `% capacity` |
| Amortised O(1) | Two-stack queue |
| BFS | Queue-driven level-by-level search |

Next: <b>Heaps</b>, a queue where the most important item always comes out first.
