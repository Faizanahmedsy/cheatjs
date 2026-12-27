<callout icon="" color="blue_bg">
<b>In one line.</b> A stack lets you add and remove only at the top (last in, first out), which fits anything with matching pairs, undo, or "the most recent unfinished thing", and a monotonic stack finds the next bigger or smaller item in O(n).
</callout>

## The problem

A code editor must check that every `(`, `[` and `{` is closed in the right order. A text editor must undo your last action first, not your first one. A browser needs to go back to the previous page.

In each case the most recent thing is the one you deal with first. That is a stack.

## The picture

A stack of plates. You put a plate on top and take a plate from the top. You never pull from the middle.

| Operation | Meaning | Cost |
| --- | --- | --- |
| `push(x)` | Put x on top | O(1) |
| `pop()` | Remove and return the top | O(1) |
| `peek()` | Look at the top | O(1) |
| `isEmpty()` | Is it empty? | O(1) |

In JavaScript, a plain array is a stack: `push` and `pop` work at the end, both O(1). The top is `stack[stack.length - 1]`.

## Pattern 1: matching pairs (LeetCode 20)

Open brackets go on the stack. A closing bracket must match the top.

```js
function isValid(text) {
  const stack = [];
  const pairs = { ")": "(", "]": "[", "}": "{" };
  for (const ch of text) {
    if (ch === "(" || ch === "[" || ch === "{") {
      stack.push(ch);
    } else {
      if (stack.length === 0 || stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;      // nothing left open
}

console.log(isValid("{[()]}"));   // true
console.log(isValid("([)]"));     // false
```

See it step by step in the [valid-parentheses in-depth visual](/deep-dive/valid-parentheses).

## Pattern 2: evaluate expressions (LeetCode 150)

In reverse Polish notation, `["2", "1", "+", "3", "*"]` means (2 + 1) * 3. Push numbers; when you see an operator, pop two, calculate, push the result.

```js
function evalRPN(tokens) {
  const stack = [];
  for (const token of tokens) {
    if (["+", "-", "*", "/"].includes(token)) {
      const right = stack.pop();           // right operand comes off first
      const left = stack.pop();
      if (token === "+") stack.push(left + right);
      else if (token === "-") stack.push(left - right);
      else if (token === "*") stack.push(left * right);
      else stack.push(Math.trunc(left / right));
    } else {
      stack.push(Number(token));
    }
  }
  return stack[0];
}

console.log(evalRPN(["2", "1", "+", "3", "*"]));   // 9
```

## Pattern 3: min stack (LeetCode 155)

A stack that also returns the minimum in O(1). Store, with each item, the smallest value seen up to that point. See [min-stack](/deep-dive/min-stack).

```js
class MinStack {
  constructor() {
    this.stack = [];                              // pairs: [value, minimumSoFar]
  }
  push(value) {
    const currentMin = this.stack.length === 0 ? value : Math.min(value, this.getMin());
    this.stack.push([value, currentMin]);
  }
  pop() { this.stack.pop(); }
  top() { return this.stack[this.stack.length - 1][0]; }
  getMin() { return this.stack[this.stack.length - 1][1]; }
}
```

## Pattern 4: decode and simplify (LeetCode 394, 71)

Nested structure ("3[a2[c]]" means "accaccacc") or path simplification ("/a/./b/../c" means "/a/c") both need "remember the outer state while handling the inner one". A stack stores the outer state.

```js
function simplifyPath(path) {
  const stack = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;       // nothing to do
    if (part === "..") stack.pop();                   // go up one folder
    else stack.push(part);
  }
  return "/" + stack.join("/");
}

console.log(simplifyPath("/a/./b/../../c/"));   // "/c"
```

## Pattern 5: the monotonic stack (the big one)

<b>Problem</b>: for each day, how many days until a warmer temperature? (LeetCode 739). In other words, for each item, find the next bigger item to its right.

Slow way: for each day, scan forward. O(n squared).

<b>Idea</b>: keep a stack of the days still waiting for a warmer day. Their temperatures are always in non-increasing order from bottom to top, which is why it is called a monotonic stack. When a new warmer day arrives, it answers all the waiting days that are colder, popping them. Watch it in the [monotonic-stack in-depth visual](/deep-dive/monotonic-stack).

```js
function dailyTemperatures(temps) {
  const answer = new Array(temps.length).fill(0);
  const waiting = [];                                 // indexes of days still waiting
  for (let day = 0; day < temps.length; day++) {
    while (waiting.length > 0 && temps[day] > temps[waiting[waiting.length - 1]]) {
      const colderDay = waiting.pop();
      answer[colderDay] = day - colderDay;            // found their warmer day
    }
    waiting.push(day);
  }
  return answer;
}

console.log(dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73]));
// [1, 1, 4, 2, 1, 1, 0, 0]
```

Each index is pushed once and popped at most once, so the loop is O(n) even though there is a `while` inside a `for`. Store <b>indexes</b>, not values, so you can compute distances and look up values.

### Next greater element (LeetCode 496, 503)

Same loop, with the answer being the value. For a circular array (503), loop twice as far with `index % n`.

```js
function nextGreaterElements(numbers) {
  const n = numbers.length;
  const answer = new Array(n).fill(-1);
  const waiting = [];
  for (let i = 0; i < 2 * n; i++) {                   // two laps to simulate a circle
    const value = numbers[i % n];
    while (waiting.length > 0 && numbers[waiting[waiting.length - 1]] < value) {
      answer[waiting.pop()] = value;
    }
    if (i < n) waiting.push(i);
  }
  return answer;
}

console.log(nextGreaterElements([1, 2, 1]));   // [2, -1, 2]
```

### Largest rectangle in a histogram (LeetCode 84)

For each bar, how far can a rectangle of that bar's height stretch? It stretches until a shorter bar on each side. A monotonic stack of increasing heights finds both limits at once. See [largest-rectangle-histogram](/deep-dive/largest-rectangle-histogram).

```js
function largestRectangleArea(heights) {
  const stack = [];                                   // indexes with increasing heights
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const currentHeight = i === heights.length ? 0 : heights[i];   // 0 flushes the stack
    while (stack.length > 0 && heights[stack[stack.length - 1]] >= currentHeight) {
      const height = heights[stack.pop()];
      const leftEdge = stack.length === 0 ? -1 : stack[stack.length - 1];
      const width = i - leftEdge - 1;
      best = Math.max(best, height * width);
    }
    stack.push(i);
  }
  return best;
}

console.log(largestRectangleArea([2, 1, 5, 6, 2, 3]));   // 10
```

When a bar is popped, the bar now on top of the stack is the first shorter bar on its left, and the current bar is the first shorter bar on its right. The width in between is its reach.

<details>
<summary>Same in Java: daily temperatures</summary>

```java
public int[] dailyTemperatures(int[] temps) {
    int[] answer = new int[temps.length];
    Deque<Integer> waiting = new ArrayDeque<>();
    for (int day = 0; day < temps.length; day++) {
        while (!waiting.isEmpty() && temps[day] > temps[waiting.peek()]) {
            int colder = waiting.pop();
            answer[colder] = day - colder;
        }
        waiting.push(day);
    }
    return answer;
}
```
</details>

## Dry run: isValid("([)]")

| Char | Action | Stack after |
| --- | --- | --- |
| ( | push | ( |
| [ | push | ( [ |
| ) | pop gives [, but ) needs ( : mismatch | return false |

## How to spot it

- Pairs of opening and closing things (brackets, tags).
- "Undo", "most recent", "last unfinished".
- Nested structures, paths, expression evaluation.
- "Next greater", "next smaller", "previous greater", "span", "how many days until".
- Histogram or "largest area" problems.
- A recursion you want to turn into a loop (the stack replaces the call stack).

## Variations

- <b>Stack of counts</b>: remove adjacent duplicates (LeetCode 1047, 1209).
- <b>Two stacks as a queue</b> (LeetCode 232): see the queues lesson.
- <b>Iterative DFS</b>: a stack of nodes (trees and graphs lessons).
- <b>Monotonic decreasing vs increasing</b>: decreasing finds the next greater item; increasing finds the next smaller.

## Mistakes people make

- Popping from an empty stack. Always check `stack.length > 0` first.
- Not checking that the stack is empty at the end of the bracket check.
- Pushing values when you needed indexes in a monotonic stack.
- Using `>` vs `>=` incorrectly, which breaks ties in histogram problems.
- Forgetting the final flush in the histogram problem.

## Complexity

All the push and pop operations are O(1). Monotonic stack problems are O(n) total because each item is pushed once and popped once. Space is O(n) in the worst case.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 20 | Valid Parentheses | Easy | Matching pairs |
| 155 | Min Stack | Medium | Extra info per item |
| 150 | Evaluate Reverse Polish Notation | Medium | Operators pop operands |
| 739 | Daily Temperatures | Medium | Monotonic stack |
| 496 | Next Greater Element I | Easy | Monotonic stack plus Map |
| 503 | Next Greater Element II | Medium | Circular, two laps |
| 84 | Largest Rectangle in Histogram | Hard | Previous and next smaller |
| 394 | Decode String | Medium | Stack of states |
| 71 | Simplify Path | Medium | Stack of folders |

## Explain it back

<details>
<summary>1. What does "last in, first out" mean?</summary>

The most recently added item is the first one removed, like the top plate in a pile.
</details>

<details>
<summary>2. Why does bracket matching need a stack?</summary>

A closing bracket must match the most recent unclosed opening one, and the stack keeps exactly that order.
</details>

<details>
<summary>3. How does a monotonic stack find the next greater element?</summary>

It holds items still waiting for a greater one. When a bigger item arrives, it pops and answers every smaller waiting item.
</details>

<details>
<summary>4. Why is a monotonic stack O(n) even with a `while` inside the `for`?</summary>

Each item is pushed once and popped at most once, so the total pops cannot exceed n.
</details>

<details>
<summary>5. How does Min Stack return the minimum in O(1)?</summary>

Each stack entry stores the minimum of everything below and including it, so the top entry always knows the current minimum.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| LIFO | Last in, first out |
| push, pop, peek | Add, remove, look at the top |
| Top | `stack[stack.length - 1]` |
| Monotonic stack | Items kept in increasing or decreasing order |
| Next greater | Pop smaller items when a bigger one arrives |
| Store indexes | So you can get both value and distance |
| Flush | Push a 0 at the end to empty the stack |
| Time | O(1) per operation, O(n) for monotonic passes |

Next: <b>Queues and deques</b>, the first-in first-out partner of the stack.
