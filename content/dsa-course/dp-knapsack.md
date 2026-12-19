<callout icon="" color="blue_bg">
<b>In one line.</b> Knapsack problems pick items under a limit (weight, sum, count); the 0/1 version uses each item at most once and loops capacity downward, while the unbounded version allows repeats and loops upward, and many "partition" and "target sum" problems are knapsack in disguise.
</callout>

## The problem

A student has a bag that holds at most 10 kg for a trip. Each item has a weight and a value. Which items give the most value without breaking the bag? You cannot take half of an item, and you cannot take an item twice. This is the classic <b>0/1 knapsack</b>.

The pattern is much bigger than bags. "Can some of these numbers add up exactly to 11?" is a knapsack with weight equal to value. Splitting an array into two equal halves is a knapsack. So is "fewest coins to make an amount" (unbounded, from the last lesson).

## The 0/1 knapsack

<b>State</b>: `best[w]` = the best value using capacity w, considering the items so far.

<b>Choice</b> for each item: skip it, or take it (if it fits), which uses up its weight and adds its value.

<b>Recurrence</b>: `best[w] = max(best[w], best[w - weight] + value)`.

The 2D version, `dp[i][w]` = best using the first i items and capacity w, is easier to understand. See [knapsack-01](/deep-dive/knapsack-01).

```js
function knapsack2D(weights, values, capacity) {
  const n = weights.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      dp[i][w] = dp[i - 1][w];                                   // skip item i
      if (weights[i - 1] <= w) {
        dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - weights[i - 1]] + values[i - 1]);   // take it
      }
    }
  }
  return dp[n][capacity];
}

console.log(knapsack2D([1, 3, 4, 5], [1, 4, 5, 7], 7));   // 9  (weights 3 + 4)
```

### The rolling 1D version

Row i only needs row i - 1, so keep a single row. The loop over capacity must go <b>from high to low</b>.

```js
function knapsack(weights, values, capacity) {
  const best = new Array(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    for (let w = capacity; w >= weights[i]; w--) {          // BACKWARDS
      best[w] = Math.max(best[w], best[w - weights[i]] + values[i]);
    }
  }
  return best[capacity];
}

console.log(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7));   // 9
```

<b>Why backwards?</b> `best[w - weight]` must still hold the value from <i>before</i> this item was considered. Going downward, the smaller capacities have not been updated yet, so each item is used at most once. Going upward would let `best[w - weight]` already include this item, using it twice.

## The unbounded knapsack

If each item can be taken any number of times (coins, rods, pieces), loop capacity <b>forwards</b>. Now `best[w - weight]` may already include the same item, which is exactly what reuse means. This is Coin Change from the last lesson.

| | 0/1 knapsack | Unbounded knapsack |
| --- | --- | --- |
| Each item | At most once | Any number of times |
| Capacity loop | High to low | Low to high |
| Example | Partition equal subset sum | Coin change |

## Partition Equal Subset Sum (LeetCode 416)

Can an array be split into two groups with the same sum? The total must be even, and we need a subset that adds to half. That is a 0/1 knapsack with a yes/no answer: <b>can some subset reach the target sum?</b>

<b>State</b>: `reachable[s]` = true if some subset of the items so far adds to exactly s.

```js
function canPartition(numbers) {
  const total = numbers.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;
  const target = total / 2;
  const reachable = new Array(target + 1).fill(false);
  reachable[0] = true;                                       // the empty subset adds to 0
  for (const value of numbers) {
    for (let sum = target; sum >= value; sum--) {            // backwards: each number once
      if (reachable[sum - value]) reachable[sum] = true;
    }
  }
  return reachable[target];
}

console.log(canPartition([1, 5, 11, 5]));   // true  (11 and 1 + 5 + 5)
console.log(canPartition([1, 2, 3, 5]));    // false
```

This "subset sum" shape appears constantly. Whenever you see "can some of these reach exactly X?", think `reachable[s]` with a backwards loop.

## Target Sum (LeetCode 494)

Put a plus or minus before each number so the expression equals a target. Count the ways. Let P be the numbers with a plus and N those with a minus. Then `P - N = target` and `P + N = total`, so `P = (total + target) / 2`. Now the question is: <b>how many subsets add to P?</b>

```js
function findTargetSumWays(numbers, target) {
  const total = numbers.reduce((a, b) => a + b, 0);
  if ((total + target) % 2 !== 0 || Math.abs(target) > total) return 0;
  const goal = (total + target) / 2;
  const ways = new Array(goal + 1).fill(0);
  ways[0] = 1;
  for (const value of numbers) {
    for (let sum = goal; sum >= value; sum--) {
      ways[sum] += ways[sum - value];
    }
  }
  return ways[goal];
}

console.log(findTargetSumWays([1, 1, 1, 1, 1], 3));   // 5
```

Turning a problem with signs into "count subsets with a given sum" is a very common trick.

## Last Stone Weight II (LeetCode 1049)

Smash stones together; the result is the difference. The smallest final stone equals splitting stones into two groups with sums as close as possible. Compute which sums are reachable up to half the total, then take the largest reachable sum S: the answer is `total - 2 * S`.

```js
function lastStoneWeightII(stones) {
  const total = stones.reduce((a, b) => a + b, 0);
  const half = Math.floor(total / 2);
  const reachable = new Array(half + 1).fill(false);
  reachable[0] = true;
  for (const stone of stones) {
    for (let sum = half; sum >= stone; sum--) {
      if (reachable[sum - stone]) reachable[sum] = true;
    }
  }
  for (let sum = half; sum >= 0; sum--) {
    if (reachable[sum]) return total - 2 * sum;
  }
  return total;
}

console.log(lastStoneWeightII([2, 7, 4, 1, 8, 1]));   // 1
```

## Ones and Zeroes: two limits (LeetCode 474)

Pick the largest set of binary strings using at most m zeros and n ones. The "capacity" has <i>two</i> numbers, so the table has two capacity dimensions. Each string is an item that costs some zeros and some ones, and the value is 1.

```js
function findMaxForm(strings, maxZeros, maxOnes) {
  const best = Array.from({ length: maxZeros + 1 }, () => new Array(maxOnes + 1).fill(0));
  for (const text of strings) {
    let zeros = 0;
    for (const ch of text) if (ch === "0") zeros++;
    const ones = text.length - zeros;
    for (let z = maxZeros; z >= zeros; z--) {              // both loops go backwards
      for (let o = maxOnes; o >= ones; o--) {
        best[z][o] = Math.max(best[z][o], best[z - zeros][o - ones] + 1);
      }
    }
  }
  return best[maxZeros][maxOnes];
}

console.log(findMaxForm(["10", "0001", "111001", "1", "0"], 5, 3));   // 4
```

## Coin Change as unbounded knapsack

Reminder from the last lesson, now with a name:

```js
function coinChange(coins, amount) {
  const fewest = new Array(amount + 1).fill(Infinity);
  fewest[0] = 0;
  for (const coin of coins) {
    for (let current = coin; current <= amount; current++) {   // FORWARDS: coins can repeat
      fewest[current] = Math.min(fewest[current], fewest[current - coin] + 1);
    }
  }
  return fewest[amount] === Infinity ? -1 : fewest[amount];
}

console.log(coinChange([1, 2, 5], 11));   // 3
```

## Which loop order for counting?

| You want | Outer loop | Inner loop | Example |
| --- | --- | --- | --- |
| Combinations (order does not matter) | Items | Amount | Coin Change II |
| Permutations (order matters) | Amount | Items | Combination Sum IV (377) |
| Best value, items once | Items | Capacity, high to low | 0/1 knapsack |
| Best value, items repeat | Items | Capacity, low to high | Unbounded knapsack |

## Dry run: knapsack([1, 3, 4], [1, 4, 5], 5)

The 1D row `best[0..5]`:

| Item (weight, value) | best after |
| --- | --- |
| Start | [0, 0, 0, 0, 0, 0] |
| (1, 1): w from 5 down to 1 | [0, 1, 1, 1, 1, 1] |
| (3, 4): w from 5 down to 3 | [0, 1, 1, 4, 5, 5] |
| (4, 5): w from 5 down to 4 | [0, 1, 1, 4, 5, 6] |

Answer 6 (weights 1 and 4, values 1 + 5).

## How to spot it

- "Choose some items, each once, under a limit".
- "Can a subset add up to exactly X?", "split into two equal parts".
- "Assign plus or minus signs to reach a target".
- Two limits at once (zeros and ones), still knapsack with two dimensions.
- "Unlimited supply" of each piece means unbounded.

## Variations

- <b>Bounded knapsack</b>: each item has a limited count; treat copies as separate items.
- <b>Subset sum count</b>: replace `||` with `+` to count instead of check.
- <b>Minimum difference partition</b>: Last Stone Weight II.
- <b>Knapsack with exact capacity</b>: initialise everything but `best[0]` to `-Infinity`.

## Mistakes people make

- Looping capacity forwards in 0/1 knapsack, which allows reusing an item.
- Looping the wrong direction in unbounded knapsack.
- Forgetting the base case `reachable[0] = true` or `ways[0] = 1`.
- Mixing the loop order for combinations vs permutations.
- Forgetting the odd-total check in partition problems.
- Making the table too small when the target is negative.

## Complexity

Time O(items times capacity), space O(capacity). This is "pseudo-polynomial": it depends on the size of the number, not just how many digits it has. A capacity of one billion would be impossible.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 416 | Partition Equal Subset Sum | Medium | Subset sum, backwards loop |
| 494 | Target Sum | Medium | Signs to subset count |
| 1049 | Last Stone Weight II | Medium | Closest two halves |
| 518 | Coin Change II | Medium | Unbounded, combinations |
| 322 | Coin Change | Medium | Unbounded, minimum |
| 474 | Ones and Zeroes | Medium | Two capacities |
| 377 | Combination Sum IV | Medium | Unbounded, permutations |

## Explain it back

<details>
<summary>1. What is the difference between 0/1 and unbounded knapsack?</summary>

In 0/1 each item is used at most once. In unbounded, each item can be used any number of times.
</details>

<details>
<summary>2. Why does the 0/1 knapsack loop go from high capacity to low?</summary>

So `best[w - weight]` still reflects the situation before this item was added, preventing the same item from being used twice.
</details>

<details>
<summary>3. How is Partition Equal Subset Sum a knapsack?</summary>

It asks whether a subset of the numbers can add up to half the total, which is a yes/no subset-sum knapsack.
</details>

<details>
<summary>4. How does Target Sum become a subset count?</summary>

With P the plus group and N the minus group, P - N = target and P + N = total, so P = (total + target) / 2. Count subsets that add to P.
</details>

<details>
<summary>5. Which loop order counts combinations in coin problems?</summary>

Items (coins) on the outside and amount on the inside.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| 0/1 knapsack | Each item once, capacity loops down |
| Unbounded | Items repeat, capacity loops up |
| Subset sum | Can items reach exactly X? |
| `reachable[s]` | Boolean table of sums |
| Ways table | Count instead of check |
| Capacity | The limit: weight, sum, count |
| Backwards loop | Prevents reusing an item |
| Pseudo-polynomial | Time grows with the target's value |
| Time | O(items times capacity) |

Next: <b>Advanced DP</b>: palindromes, intervals, trees and state machines.
