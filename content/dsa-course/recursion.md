<callout icon="" color="blue_bg">
<b>In one line.</b> Recursion is a function that solves a problem by calling itself on a smaller version, until the problem is so small the answer is obvious.
</callout>

## The problem

You are asked: "How many people are in the queue in front of you?" You cannot see the front. So you ask the person ahead: "How many are in front of you?"

They ask the person ahead of them. This continues until someone at the very front says "zero". Then the answers come back down the line, each person adding one.

That is recursion. Each person solves a smaller version of the same question, and one person at the end knows the answer without asking.

## The two parts every recursion needs

1. <b>Base case</b>: the smallest problem, answered directly, with no further calls.
2. <b>Recursive case</b>: solve a smaller version of the problem and use its answer.

```js
function factorial(n) {
  if (n === 0) return 1;            // base case: stop here
  return n * factorial(n - 1);      // smaller problem, then combine
}

console.log(factorial(4));          // 24
```

If you forget the base case, or the call never gets smaller, the function calls itself forever. The program crashes with a <b>stack overflow</b>.

## The call stack

How does the computer remember where it was? It keeps a pile of <b>frames</b>, one per active call. Each frame stores that call's own `n` and where to continue. A new call puts a frame on top. A finished call removes its frame.

<div class="billu-visual" data-name="call-stack"></div>

This pile is the <b>call stack</b>. It explains three things:

- Why recursion uses memory: every waiting call holds a frame. Depth n means O(n) space.
- Why the answers come back in reverse order: last in, first out.
- Why very deep recursion crashes. JavaScript allows roughly 10,000 frames before "Maximum call stack size exceeded".

## The leap of faith

Beginners try to trace every call in their head. That does not scale. Instead, use this habit:

> Assume the function already works for smaller inputs. Write only the step that uses that answer.

For the length of a list:

```js
function listLength(node) {
  if (node === null) return 0;                // base case: empty list
  return 1 + listLength(node.next);           // trust it for the rest
}
```

You do not trace `listLength(node.next)`. You trust it returns the right length of the rest, and you add 1. This habit is what makes tree problems easy later.

## A recursion that explodes: Fibonacci

```js
function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}
```

Each call makes two more calls. Draw the calls for `fib(5)` and you see the same work repeated.

| Call | Times computed in fib(5) |
| --- | --- |
| fib(5) | 1 |
| fib(4) | 1 |
| fib(3) | 2 |
| fib(2) | 3 |
| fib(1) | 5 |
| fib(0) | 3 |

For fib(40) this is over a hundred million calls, which is O(2 to the n). The fix is to remember answers you already computed. That idea is called <b>memoization</b>, and it is the first step into dynamic programming. See the picture in the [memoization in-depth visual](/deep-dive/memoization).

## Recursion vs a loop

Anything recursive can be written as a loop, and vice versa. Which to pick?

| Use | When |
| --- | --- |
| A loop | The problem is a plain repetition: sum, search, count |
| Recursion | The problem has a tree shape: folders in folders, tree nodes, choices that branch |

Recursion shines when the problem naturally splits into smaller copies of itself. Loops win when there is a simple counter, because they use O(1) space.

## The template

```js
function solve(input) {
  // 1. Base case: smallest input, answer directly
  if (isSmallest(input)) return directAnswer(input);

  // 2. Shrink: build a smaller input
  const smaller = makeSmaller(input);

  // 3. Trust: get the answer for the smaller input
  const smallerAnswer = solve(smaller);

  // 4. Combine: turn it into the answer for this input
  return combine(input, smallerAnswer);
}
```

A worked example: raise x to the power n, using fewer multiplications.

```js
function power(x, n) {
  if (n === 0) return 1;                       // base case
  const half = power(x, Math.floor(n / 2));    // half the size: log n depth
  if (n % 2 === 0) return half * half;
  return half * half * x;
}

console.log(power(2, 10));   // 1024
```

Halving the problem each time makes this O(log n). Plain repeated multiplication would be O(n).

## Dry run: power(2, 5)

| Call | n | half | Returns |
| --- | --- | --- | --- |
| power(2, 5) | 5 | power(2, 2) | half * half * 2 |
| power(2, 2) | 2 | power(2, 1) | half * half |
| power(2, 1) | 1 | power(2, 0) | half * half * 2 |
| power(2, 0) | 0 | none | 1 |

Unwinding: power(2,0) = 1, power(2,1) = 2, power(2,2) = 4, power(2,5) = 4 * 4 * 2 = 32.

## How to spot it

- The problem contains a smaller copy of itself ("the rest of the list", "the left and right subtree").
- The data is nested: folders, JSON, trees, brackets inside brackets.
- You must try several choices at each step (leads to backtracking).
- The question says "all possible ways to...".
- A recurrence is natural: f(n) depends on f(n - 1) or f(n / 2).

## Variations

- <b>Two recursive calls</b> (trees, Fibonacci): the work branches. Cost depends on whether calls repeat.
- <b>Recursion with an accumulator</b>: pass a running value down, such as a sum so far. Useful for path problems.
- <b>Recursion with memory</b>: store results in a Map to avoid repeats (memoization).
- <b>Recursion to loop</b>: use your own stack array when depth could pass 10,000.

## Mistakes people make

- No base case, or a base case that is never reached.
- Not moving toward the base case: calling `f(n)` from inside `f(n)`.
- Forgetting to `return` the recursive call, so the result is `undefined`.
- Handling only some base cases. A function on a tree needs the `null` case.
- Modifying a shared array in recursion without undoing the change.

## Complexity

- <b>Time</b>: (number of calls) times (work per call). Fibonacci makes about 2 to the n calls. `power` makes log n calls.
- <b>Space</b>: the depth of the call stack, plus anything you store. Depth n means O(n).

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 509 | Fibonacci Number | Easy | Base case, two calls, then memoize |
| 206 | Reverse Linked List (recursive) | Easy | Trust the rest of the list |
| 344 | Reverse String (recursive) | Easy | Shrink from both ends |
| 50 | Pow(x, n) | Medium | Halving, negative exponents |
| 21 | Merge Two Sorted Lists (recursive) | Easy | Choose a head, trust the rest |
| 104 | Maximum Depth of Binary Tree | Easy | Return something up from children |

## Explain it back

<details>
<summary>1. What are the two parts every recursive function needs?</summary>

A base case that stops the calls, and a recursive case that works on a smaller problem.
</details>

<details>
<summary>2. What is the call stack?</summary>

A pile of frames, one for each active function call. New calls go on top. Finished calls are removed from the top.
</details>

<details>
<summary>3. What causes a stack overflow?</summary>

Calls nest too deep, usually because the base case is missing or never reached, so the stack runs out of room.
</details>

<details>
<summary>4. Why is naive Fibonacci O(2 to the n)?</summary>

Each call makes two more calls and the same values are recomputed many times. The call tree doubles in size at each level.
</details>

<details>
<summary>5. What does "trust the recursion" mean?</summary>

Assume the function already returns the correct answer for smaller input, and write only the step that combines that answer.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Base case | The smallest input, answered directly |
| Recursive case | Solve a smaller copy, then combine |
| Call stack | The pile of waiting function calls |
| Frame | One entry on that pile |
| Stack overflow | Too many nested calls |
| Memoization | Save answers so repeated calls are free |
| Leap of faith | Trust the smaller call, write only the combine step |
| Depth | How many calls are waiting at once |
| Space | Depth times memory per frame |

Next: <b>JavaScript for DSA</b>, the small toolkit every later lesson reuses.
