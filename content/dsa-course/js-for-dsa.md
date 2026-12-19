<callout icon="" color="blue_bg">
<b>In one line.</b> The small set of JavaScript facts, traps and ready-made helpers (queue, heap, 2D arrays) that every later lesson uses, so you never get stuck on the language instead of the idea.
</callout>

## The problem

You know the idea. You write it. The answer is wrong because `[10, 9, 1].sort()` gave `[1, 10, 9]`, or a 2D grid changed in every row at once, or `shift()` made your queue slow.

None of these are DSA mistakes. They are JavaScript habits. This page is a reference: read it once, and come back when something behaves strangely.

## Arrays: what is fast and what is slow

An array is a row of boxes in memory. Working at the end is cheap. Working at the front means moving every other item.

| Operation | Cost | Note |
| --- | --- | --- |
| `arr[i]` read or write | O(1) | Direct jump |
| `push(x)`, `pop()` | O(1) | Work at the end |
| `shift()`, `unshift(x)` | O(n) | Every item moves |
| `splice(i, 1)` | O(n) | Items after i move |
| `includes(x)`, `indexOf(x)` | O(n) | Scans the array |
| `slice()`, spread `[...arr]` | O(n) | Makes a copy |
| `sort()` | O(n log n) | See the trap below |

The rule: <b>never use `shift()` inside a loop on a big array</b>. Use a head pointer instead (shown below).

## Sorting numbers correctly

`sort()` with no argument sorts as text.

```js
console.log([10, 9, 1].sort());                 // [1, 10, 9]  wrong for numbers
console.log([10, 9, 1].sort((a, b) => a - b));  // [1, 9, 10]  ascending
console.log([10, 9, 1].sort((a, b) => b - a));  // [10, 9, 1]  descending
```

The function returns a negative number if `a` goes first, positive if `b` goes first. Also, `sort` changes the array itself. To keep the original, copy first: `[...arr].sort(...)`.

Sorting by a field or several fields:

```js
const people = [{ name: "Ravi", age: 30 }, { name: "Asha", age: 25 }];
people.sort((a, b) => a.age - b.age);                          // by age
people.sort((a, b) => a.name.localeCompare(b.name));           // by name
intervals.sort((a, b) => a[0] - b[0] || a[1] - b[1]);          // by start, then end
```

## Strings are immutable

You cannot change a character in place. `s[0] = "x"` silently does nothing. To change a string, build a new one.

```js
let text = "hello";
text[0] = "H";                 // no effect
console.log(text);             // "hello"

const letters = text.split("");   // array of characters
letters[0] = "H";
console.log(letters.join(""));    // "Hello"
```

Building a long string with `+=` in a loop can be slow. Collect pieces in an array and `join` once.

```js
const parts = [];
for (let i = 0; i < 5; i++) parts.push(String(i));
console.log(parts.join(","));     // "0,1,2,3,4"
```

Useful string facts: `charCodeAt(i)` gives a number for a letter. `'a'.charCodeAt(0)` is 97, so `ch.charCodeAt(0) - 97` maps a to z onto 0 to 25. That is how you count letters with an array of 26.

## Map, Set and plain objects

| Need | Use | Why |
| --- | --- | --- |
| Count or look up by key | `Map` | Any key type, keeps insertion order, `size` is O(1) |
| "Have I seen this?" | `Set` | `has`, `add`, `delete` are all O(1) average |
| Quick counting of small words | Plain object | Fine, but keys become strings |

```js
const counts = new Map();
for (const word of ["a", "b", "a"]) {
  counts.set(word, (counts.get(word) ?? 0) + 1);   // default of 0
}
console.log(counts.get("a"));   // 2

const seen = new Set([1, 2, 3]);
console.log(seen.has(2));       // true
```

Trap: a `Map` compares object keys by identity, not by content. `[1, 2]` and another `[1, 2]` are different keys. Turn it into a string first: `` `${a},${b}` ``.

## 2D arrays without the shared-row bug

```js
// Wrong: every row is the SAME array
const bad = new Array(3).fill(new Array(3).fill(0));
bad[0][0] = 1;
console.log(bad);   // [[1,0,0],[1,0,0],[1,0,0]]

// Right: a new array for each row
const grid = Array.from({ length: 3 }, () => new Array(3).fill(0));
grid[0][0] = 1;
console.log(grid);  // [[1,0,0],[0,0,0],[0,0,0]]
```

Copying a grid needs one more level: `grid.map(row => [...row])`.

## Numbers

- Integers are exact up to `Number.MAX_SAFE_INTEGER`, about 9 quadrillion (9 x 10 to the 15). Beyond that use `BigInt` (`123n`).
- Division gives a decimal. For the middle index use `Math.floor((lo + hi) / 2)`, or `(lo + hi) >> 1`.
- Use `Infinity` and `-Infinity` as starting values for min and max.
- `%` can be negative in JavaScript: `-1 % 5` is `-1`. For a true modulo use `((x % m) + m) % m`.

## A queue without `shift`

A queue takes from the front and adds at the back. `shift()` is O(n). Keep a `head` index and just move it forward.

```js
class Queue {
  constructor() {
    this.items = [];
    this.head = 0;
  }
  push(value) { this.items.push(value); }
  shift() {
    const value = this.items[this.head];
    this.head++;
    return value;
  }
  get length() { return this.items.length - this.head; }
}

const queue = new Queue();
queue.push("a");
queue.push("b");
console.log(queue.shift(), queue.length);   // a 1
```

For most interview problems a plain array and a head index inside the function is enough.

## A min-heap you can reuse

JavaScript has no built-in priority queue. Interviewers know this. Say "I would use a heap here" and either write this small one or state you would assume it exists. Lesson 3.4 explains how it works.

```js
class MinHeap {
  constructor(compare = (a, b) => a - b) {
    this.data = [];
    this.compare = compare;       // negative means a comes out first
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

const heap = new MinHeap();
[5, 1, 4].forEach((n) => heap.push(n));
console.log(heap.pop(), heap.pop());   // 1 4

// A max-heap is the same class with a flipped comparison
const maxHeap = new MinHeap((a, b) => b - a);
```

For pairs, pass a comparison that looks inside: `new MinHeap((a, b) => a[0] - b[0])`.

## Other handy things

```js
const [first, ...rest] = [1, 2, 3];          // destructuring
[a, b] = [b, a];                              // swap two variables
Math.max(...numbers);                         // fine for small arrays; spread fails past ~100,000 items
arr.at(-1);                                   // last item
Array.from({ length: n }, (_, i) => i);       // [0, 1, ..., n-1]
Object.entries(obj);                          // [[key, value], ...]
structuredClone(value);                       // deep copy
```

## Same thing in Java

Many interviews allow Java. This table maps the tools one to one.

| Need | JavaScript | Java |
| --- | --- | --- |
| Growable array | `[]` | `ArrayList<Integer>` |
| Hash map | `Map` | `HashMap<K, V>` |
| Hash set | `Set` | `HashSet<T>` |
| Queue or deque | array with head index | `ArrayDeque<T>` |
| Stack | array with `push`/`pop` | `ArrayDeque<T>` (use `push`/`pop`) |
| Heap | write `MinHeap` | `PriorityQueue<T>` |
| Sorted map | none built in | `TreeMap<K, V>` |
| Text builder | array and `join` | `StringBuilder` |

<details>
<summary>Same in Java: a counting map and a max-heap</summary>

```java
Map<String, Integer> counts = new HashMap<>();
counts.put("a", counts.getOrDefault("a", 0) + 1);

PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
maxHeap.add(5);
int top = maxHeap.poll();
```
</details>

## Mistakes people make

- Forgetting `(a, b) => a - b` when sorting numbers.
- Using `shift()` in a loop and wondering why 100,000 items time out.
- Using `fill` with an array inside, so all rows are the same array.
- Using an object as a Map key and expecting content comparison.
- Using `==` instead of `===`.
- Mutating the input array when the problem says not to.

## Explain it back

<details>
<summary>1. Why is `[10, 9, 1].sort()` wrong for numbers?</summary>

With no function it compares items as text, so "10" comes before "9". Pass `(a, b) => a - b` to compare numerically.
</details>

<details>
<summary>2. Why avoid `shift()` in a loop?</summary>

It moves every remaining item one place, so each call is O(n). A loop of n shifts becomes O(n squared). Use a head index.
</details>

<details>
<summary>3. How do you create a 3 by 3 grid of zeros safely?</summary>

`Array.from({ length: 3 }, () => new Array(3).fill(0))`. Each row is a new array.
</details>

<details>
<summary>4. When do you pick a Set over a Map?</summary>

When you only need to know "is it here?". A Map is for storing a value per key.
</details>

<details>
<summary>5. JavaScript has no heap. What do you do in an interview?</summary>

Say you would use a priority queue, then either write the short MinHeap class or state that you assume one exists and ask whether that is fine.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| `sort((a, b) => a - b)` | Number sort, ascending |
| `shift()` | Remove from front, O(n) |
| `Map` | Key to value, O(1) average |
| `Set` | Seen-before check, O(1) average |
| `Array.from({length:n}, () => ...)` | Safe way to make a grid |
| Head index | Cheap queue front |
| `Math.floor((lo + hi) / 2)` | Middle index |
| `Infinity` | Start value for minimum |
| `BigInt` | Integers beyond 9 quadrillion |
| `MinHeap` | The class to reuse for priority queues |

Next: <b>Arrays and strings</b>, the first data structure in detail.
