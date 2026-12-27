<callout icon="" color="blue_bg">
<b>In one line.</b> Dynamic programming solves a big problem by solving its smaller sub-problems once and remembering the answers, and the whole skill is learning a five-step recipe: state, choice, recurrence, base cases and order.
</callout>

## The problem

A student climbs the stairs of the Billu Class building. Each time they may take 1 step or 2 steps. In how many different ways can they reach the top of n stairs? (LeetCode 70)

Try small cases: 1 stair has 1 way. 2 stairs have 2 ways (1+1, 2). 3 stairs have 3 ways (1+1+1, 1+2, 2+1). To land on stair n, the last move was either from stair n-1 (a 1-step) or stair n-2 (a 2-step). So `ways(n) = ways(n - 1) + ways(n - 2)`.

That sentence is a recurrence, and turning problems into one is what dynamic programming is.

## The slow way: plain recursion

```js
function climbSlow(n) {
  if (n <= 2) return n;
  return climbSlow(n - 1) + climbSlow(n - 2);
}
```

It is correct and terribly slow: `climbSlow(40)` takes over 300 million calls, because the same sub-problems are solved over and over. `climbSlow(5)` computes `climbSlow(3)` twice, `climbSlow(2)` three times, and so on. The picture is in the [climbing-stairs in-depth visual](/deep-dive/climbing-stairs).

## The two properties that say "this is DP"

1. <b>Overlapping sub-problems</b>: the same smaller question is asked many times.
2. <b>Optimal substructure</b>: the best answer to the big problem can be built from the best answers to smaller ones.

If a problem has both, remembering answers turns an exponential solution into a polynomial one.

## Step 1 of the journey: memoization (top-down)

Keep the recursion, but save every answer in a Map. Before computing, look in the Map first. See [memoization](/deep-dive/memoization).

```js
function climbMemo(n, memo = new Map()) {
  if (n <= 2) return n;
  if (memo.has(n)) return memo.get(n);                       // already solved
  const result = climbMemo(n - 1, memo) + climbMemo(n - 2, memo);
  memo.set(n, result);                                        // remember it
  return result;
}

console.log(climbMemo(40));   // 165580141
```

Now each value of n is computed once. O(n) time, O(n) space (the Map plus the recursion).

## Step 2: tabulation (bottom-up)

Skip the recursion. Fill a table from the smallest sub-problem up to the answer.

```js
function climbTable(n) {
  if (n <= 2) return n;
  const ways = new Array(n + 1);
  ways[1] = 1;
  ways[2] = 2;
  for (let stair = 3; stair <= n; stair++) {
    ways[stair] = ways[stair - 1] + ways[stair - 2];
  }
  return ways[n];
}
```

No recursion, so no stack overflow for large n, and usually a little faster.

## Step 3: space optimisation

The recurrence only looks back two steps, so keep two variables instead of the whole table.

```js
function climbStairs(n) {
  if (n <= 2) return n;
  let twoBack = 1;      // ways(1)
  let oneBack = 2;      // ways(2)
  for (let stair = 3; stair <= n; stair++) {
    const current = oneBack + twoBack;
    twoBack = oneBack;
    oneBack = current;
  }
  return oneBack;
}

console.log(climbStairs(5));   // 8
```

O(n) time, O(1) space. The same three versions (recursion with a Map, table, rolling variables) exist for almost every DP problem. In an interview, getting to a correct memoized solution is already a pass; the rest is polish.

| Version | Time | Space | Note |
| --- | --- | --- | --- |
| Plain recursion | O(2 to the n) | O(n) | Too slow |
| Memoization | O(n) | O(n) | Easiest to write |
| Tabulation | O(n) | O(n) | No recursion |
| Rolling variables | O(n) | O(1) | Only if you look back a few steps |

## The 5-step DP recipe

Use these five steps on every DP problem. Write the answers in words before any code.

1. <b>State</b>: what does `dp[i]` (or `dp[i][j]`) mean, in one sentence? ("the number of ways to reach stair i")
2. <b>Choice</b>: at this state, what are my options? ("the last move was 1 or 2 steps")
3. <b>Recurrence</b>: how does the state combine the smaller ones? (`dp[i] = dp[i - 1] + dp[i - 2]`)
4. <b>Base cases</b>: which states have answers you know directly? (`dp[1] = 1`, `dp[2] = 2`)
5. <b>Order and answer</b>: in what order do I fill the table so that smaller states come first, and where is the final answer? (`i` from 3 up; answer is `dp[n]`)

The hardest step is the first. A clear sentence for the state usually makes the rest follow.

## Worked example: min cost climbing stairs (LeetCode 746)

Each stair has a cost to step on. You may start at stair 0 or 1 and move 1 or 2 steps. Find the cheapest way past the last stair.

1. State: `dp[i]` = the cheapest cost to <i>reach</i> stair i.
2. Choice: arrive from stair i-1 or i-2.
3. Recurrence: `dp[i] = min(dp[i-1] + cost[i-1], dp[i-2] + cost[i-2])`.
4. Base: `dp[0] = 0`, `dp[1] = 0` (you can start there for free).
5. Order: i from 2 to n; answer is `dp[n]` (the top, one past the last stair).

```js
function minCostClimbingStairs(cost) {
  const n = cost.length;
  let twoBack = 0;      // dp[0]
  let oneBack = 0;      // dp[1]
  for (let i = 2; i <= n; i++) {
    const current = Math.min(oneBack + cost[i - 1], twoBack + cost[i - 2]);
    twoBack = oneBack;
    oneBack = current;
  }
  return oneBack;
}

console.log(minCostClimbingStairs([10, 15, 20]));   // 15
```

## Another: the Tribonacci and Fibonacci family

- Fibonacci (509): `f(n) = f(n-1) + f(n-2)`.
- N-th Tribonacci (1137): `t(n) = t(n-1) + t(n-2) + t(n-3)`.

Same recipe, only the number of earlier terms changes.

## Top-down or bottom-up?

| | Top-down (memoization) | Bottom-up (tabulation) |
| --- | --- | --- |
| Feels like | Recursion plus a cache | Filling a table |
| Computes | Only the states needed | All states |
| Risk | Deep recursion (stack overflow) | Getting the fill order wrong |
| Good for | First solution, odd state shapes | Final, optimised solution |

Start top-down when you are unsure. It follows your natural thinking.

## How to spot DP

- "How many ways to ..." (count).
- "Minimum cost", "maximum profit", "longest", "shortest" (optimise).
- "Is it possible to ..." (true or false).
- A plain recursion that repeats the same calls.
- The choice at each step depends only on a small summary of what happened before (the state).

If the question asks to <i>list</i> every answer, it is backtracking. If it asks to <i>count</i> or find the <i>best</i>, think DP.

## Dry run: climbStairs(5)

| stair | twoBack | oneBack | current |
| --- | --- | --- | --- |
| start | 1 | 2 | |
| 3 | 2 | 3 | 3 |
| 4 | 3 | 5 | 5 |
| 5 | 5 | 8 | 8 |

Answer: 8.

## Variations

- <b>Climbing stairs with other step sizes</b>: sum over the allowed steps.
- <b>Min cost version</b> (above): replace the sum with a minimum plus costs.
- <b>Decode ways</b>, <b>house robber</b>: next lesson, still a 1D table.
- <b>Grid versions</b>: the state becomes `(row, col)`.

## Mistakes people make

- Jumping to code before writing what `dp[i]` means.
- Wrong base cases, especially `dp[0]`.
- Filling the table in the wrong order, so a state uses a value not yet computed.
- Forgetting that memoization needs the Map to include all the parameters that change.
- Returning `dp[n - 1]` when the answer is `dp[n]`, or the reverse.
- Optimising space too early and making the code hard to follow.

## Complexity

Time = (number of states) times (work per state). Space = the table size, or less after rolling variables.

For climbing stairs: n states, O(1) work each, so O(n) time.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 70 | Climbing Stairs | Easy | Recurrence from the last move |
| 509 | Fibonacci Number | Easy | Three versions of the same idea |
| 746 | Min Cost Climbing Stairs | Easy | Min instead of sum |
| 1137 | N-th Tribonacci Number | Easy | Three earlier terms |

## Explain it back

<details>
<summary>1. What two properties tell you a problem suits DP?</summary>

Overlapping sub-problems (the same smaller question repeats) and optimal substructure (the big answer is built from smaller best answers).
</details>

<details>
<summary>2. What is the difference between memoization and tabulation?</summary>

Memoization is recursion that saves answers in a cache (top-down). Tabulation fills a table from the smallest sub-problem upward with a loop (bottom-up).
</details>

<details>
<summary>3. What are the five steps of the DP recipe?</summary>

Define the state, list the choices, write the recurrence, set the base cases, and decide the fill order and where the answer is.
</details>

<details>
<summary>4. How can you reduce the space of the stairs solution to O(1)?</summary>

The recurrence only needs the previous two values, so keep two variables instead of the whole table.
</details>

<details>
<summary>5. How do you tell DP from backtracking?</summary>

Backtracking lists every answer. DP counts answers or finds the best one by reusing sub-problem results.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| State | What `dp[i]` means, in words |
| Recurrence | How a state is built from smaller ones |
| Base case | A state whose answer is known directly |
| Memoization | Recursion plus a cache |
| Tabulation | A loop that fills a table |
| Overlapping sub-problems | Same question asked again and again |
| Optimal substructure | Best answer built from best smaller answers |
| Rolling variables | Keep only the last few values |
| Time | States times work per state |

Next: <b>1D dynamic programming</b>, the classic one-row problems: house robber, coin change, word break and more.
