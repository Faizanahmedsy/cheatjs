<callout icon="" color="blue_bg">
<b>In one line.</b> Big-O is a way to count how the work of your code grows when the input grows, so you can tell before running it whether it will be fast enough.
</callout>

## The problem

You write a solution. It passes the three small examples. Then the judge feeds it 100,000 numbers and says <b>Time Limit Exceeded</b>.

Nothing was wrong with the logic. The code was simply too slow at that size. Big-O is the tool that tells you this <i>before</i> you submit, from the shape of your loops alone.

## Counting steps, not seconds

Seconds depend on the laptop. Steps do not. So we count how many basic steps the code takes for an input of size <b>n</b>, and we only care about how that count <i>grows</i>.

```js
function sumAll(numbers) {
  let total = 0;                       // 1 step
  for (const value of numbers) {       // runs n times
    total += value;                    // 1 step each time
  }
  return total;                        // 1 step
}
```

This does about n + 2 steps. Double the input and the work doubles. We call it <b>O(n)</b>, read "order n" or "linear".

Two rules make the counting simple.

- <b>Drop constants.</b> 3n steps and n steps are both O(n). The shape of the growth is what matters.
- <b>Keep only the biggest term.</b> n squared + n + 5 is O(n squared). When n is large, the smaller terms vanish.

## The common growth rates

| Name | Written | Typical code | Example |
| --- | --- | --- | --- |
| Constant | O(1) | One lookup or one arithmetic step | Read `array[5]`, push to a stack |
| Logarithmic | O(log n) | Cut the problem in half each step | Binary search |
| Linear | O(n) | One loop over the data | Find the maximum |
| Linearithmic | O(n log n) | Sort, or a loop that does a log n job | Merge sort, heap-based top k |
| Quadratic | O(n squared) | Loop inside a loop | Compare every pair |
| Exponential | O(2 to the n) | Try every subset | Naive recursive Fibonacci |
| Factorial | O(n!) | Try every ordering | All permutations |

<div class="billu-visual" data-name="growth-race"></div>

### How long for each size

Assume a laptop does about 100 million simple steps a second.

| n | O(n) | O(n log n) | O(n squared) |
| --- | --- | --- | --- |
| 1,000 | instant | instant | 0.01 s |
| 100,000 | 0.001 s | 0.02 s | 100 s |
| 1,000,000 | 0.01 s | 0.2 s | 3 hours |

That is the whole story of Time Limit Exceeded. At 1,000 items, nearly anything works. At 100,000, a nested loop is dead.

## Read the constraints to pick your target

Every problem states a limit on n. That limit tells you which complexity the problem setter expects.

| If n is at most | You can afford | What it usually means |
| --- | --- | --- |
| 10 to 12 | O(n!) | Try every ordering: permutations |
| 20 to 25 | O(2 to the n) | Try every subset: backtracking, bitmasks |
| 500 | O(n cubed) | Triple loops, some DP |
| 5,000 | O(n squared) | Pairs, 2D DP |
| 100,000 to 1,000,000 | O(n log n) or O(n) | Sorting, heaps, hashing, two pointers |
| 10 to the 9 or more | O(log n) or O(1) | Binary search or a formula |

Read the limit first. It narrows the answer before you think about the problem at all.

## Best, average and worst case

The same code can behave differently on different inputs.

```js
function findIndex(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    if (numbers[i] === target) return i;   // may stop early
  }
  return -1;
}
```

- <b>Best case</b>: the target is first. One step, O(1).
- <b>Worst case</b>: the target is last or missing. n steps, O(n).
- <b>Average case</b>: somewhere in the middle, still O(n).

Interviewers mean the <b>worst case</b> unless they say otherwise. Quick sort is the famous exception: average O(n log n), worst O(n squared). You will meet it in the sorting lesson.

## Space complexity

Space counts the <i>extra</i> memory you use, not the input itself.

```js
function doubled(numbers) {
  const result = [];                 // grows to n items: O(n) space
  for (const value of numbers) result.push(value * 2);
  return result;
}

function maxOf(numbers) {
  let best = -Infinity;              // one variable: O(1) space
  for (const value of numbers) if (value > best) best = value;
  return best;
}
```

Recursion also uses space: each waiting call sits on the call stack. A recursive function that goes n levels deep uses O(n) space even if it creates no arrays. The next lesson shows why.

## Amortised cost, in plain words

`array.push(x)` is almost always O(1). Once in a while the array is full, so JavaScript copies it into a bigger one, which costs O(n).

But that copy happens rarely, and the array doubles each time. Spread the cost across all the pushes and each push costs O(1) on average. That is <b>amortised O(1)</b>: cheap on average, even though a single call can be expensive.

## Counting loops: a quick guide

| Code shape | Complexity |
| --- | --- |
| One loop over n | O(n) |
| Two loops one after the other | O(n) (n + n is still O(n)) |
| A loop inside a loop, both over n | O(n squared) |
| A loop where the counter doubles (`i *= 2`) | O(log n) |
| A loop where you halve the range each time | O(log n) |
| A loop over n, with a sort inside | O(n times n log n) |
| Sort once, then one loop | O(n log n) |
| Recursion that calls itself twice per call | O(2 to the n) unless results are saved |

The pattern to watch: <b>nested means multiply, sequential means add</b>.

## Mistakes people make

- Calling `array.includes`, `indexOf` or `slice` inside a loop. Each is O(n), so the loop becomes O(n squared) without looking like it.
- Treating `string += char` in a loop as O(n). Each concatenation can copy the string, which makes it closer to O(n squared) for long strings.
- Forgetting that sorting costs O(n log n) when you say "I will just sort it first".
- Counting only time and forgetting the recursion stack as space.
- Saying O(2n) or O(n + 5). Say O(n).

## Practice: count the complexity

Work out each answer, then open it. Each snippet has an input of size n.

```js
// A
for (let i = 0; i < n; i++) { console.log(i); }

// B
for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) { console.log(i, j); }
}

// C
for (let i = 1; i < n; i *= 2) { console.log(i); }

// D
for (let i = 0; i < n; i++) {
  for (let j = i + 1; j < n; j++) { console.log(i, j); }
}

// E
function fib(k) { return k < 2 ? k : fib(k - 1) + fib(k - 2); }

// F
const sorted = [...numbers].sort((a, b) => a - b);
for (const v of sorted) console.log(v);
```

<details>
<summary>Answers</summary>

- A: O(n). One loop.
- B: O(n squared). Nested loops, both n.
- C: O(log n). The counter doubles, so it reaches n after log n steps.
- D: O(n squared). The inner loop runs n-1, n-2, ... 1 times. That adds up to about n squared divided by 2, and we drop the constant.
- E: O(2 to the n). Each call makes two more calls, and the tree doubles in width as it goes down.
- F: O(n log n). The sort dominates the single loop after it.
</details>

## Explain it back

<details>
<summary>1. Why do we drop constants, so 5n becomes O(n)?</summary>

Big-O describes how the work grows with n. 5n and n grow in the same straight-line way. Big-O ignores how steep the line is.
</details>

<details>
<summary>2. A problem says n is at most 100,000. Which complexities are safe?</summary>

O(n) and O(n log n). O(n squared) means about 10 billion steps, which is far too slow.
</details>

<details>
<summary>3. Why is `array.push` called amortised O(1)?</summary>

Most pushes are one step. Occasionally the array is full and gets copied, which is expensive. But the copy happens so rarely that the average cost per push is constant.
</details>

<details>
<summary>4. What is the difference between time and space complexity?</summary>

Time counts the steps taken. Space counts the extra memory used, including the recursion stack.
</details>

<details>
<summary>5. You loop over n items and inside call `indexOf` on an array of n items. What is the total?</summary>

O(n squared). `indexOf` is itself a loop, and nesting multiplies.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| n | The size of the input |
| O(1) | Same work however big the input is |
| O(log n) | Halve the problem each step |
| O(n) | One pass over the data |
| O(n log n) | Sorting-speed work |
| O(n squared) | A loop inside a loop |
| O(2 to the n) | Try every subset |
| Worst case | The input that makes your code slowest |
| Space | Extra memory, recursion stack included |
| Amortised | Average cost over many calls |
| Rule of thumb | 100 million steps is about one second |

Next: <b>Recursion and the call stack</b>, because trees, backtracking and DP all start there.
