<callout icon="" color="blue_bg">
<b>In one line.</b> The same five-step recipe also handles palindromes, ranges of an array (interval DP), trees, and "which mode am I in" problems like stock trading, once you choose a state that captures exactly what the future needs to know.
</callout>

## The problem

The basic DP problems had one index or two. Real interview questions often hide the state:

- "Longest palindromic substring": the state is a range `[i, j]`.
- "Burst balloons for the most coins": the state is a range, and the choice is which balloon to burst <i>last</i>.
- "Buy and sell stock with a cooldown": the state is "do I hold a share right now?".
- "House robber on a tree": the state is a tree node and whether its parent was robbed.

All use the recipe: say what the state means, list the choices, write the recurrence, set the base cases and decide the order.

## Palindromes

### Expand around the centre (LeetCode 5)

A palindrome mirrors around its centre. There are 2n - 1 centres (each letter, and each gap between letters). From each centre, expand outward while both sides match. This is O(n squared) time and O(1) space, and it is the simplest solution to write. See [longest-palindromic-substring](/deep-dive/longest-palindromic-substring).

```js
function longestPalindrome(text) {
  let bestStart = 0;
  let bestLength = 0;
  function expand(left, right) {
    while (left >= 0 && right < text.length && text[left] === text[right]) {
      left--;
      right++;
    }
    const length = right - left - 1;                  // the loop overshoots by one on each side
    if (length > bestLength) {
      bestLength = length;
      bestStart = left + 1;
    }
  }
  for (let centre = 0; centre < text.length; centre++) {
    expand(centre, centre);                           // odd length, centred on a letter
    expand(centre, centre + 1);                       // even length, centred between letters
  }
  return text.slice(bestStart, bestStart + bestLength);
}

console.log(longestPalindrome("babad"));   // "bab" (or "aba")
```

### The DP version

<b>State</b>: `isPal[i][j]` = true if `text[i..j]` is a palindrome.

<b>Recurrence</b>: `isPal[i][j] = text[i] === text[j] && (j - i < 2 || isPal[i + 1][j - 1])`.

<b>Order</b>: shorter substrings first, so loop `i` from the end to the start.

```js
function countPalindromicSubstrings(text) {
  const n = text.length;
  const isPal = Array.from({ length: n }, () => new Array(n).fill(false));
  let count = 0;
  for (let i = n - 1; i >= 0; i--) {                  // i goes backwards so [i+1][j-1] is ready
    for (let j = i; j < n; j++) {
      if (text[i] === text[j] && (j - i < 3 || isPal[i + 1][j - 1])) {
        isPal[i][j] = true;
        count++;
      }
    }
  }
  return count;
}

console.log(countPalindromicSubstrings("aaa"));   // 6
```

(LeetCode 647. `j - i < 3` covers lengths 1, 2 and 3, whose inner part is empty or a single letter.)

### Longest Palindromic Subsequence (LeetCode 516)

Letters need not be adjacent. This equals the LCS of the string and its reverse.

```js
function longestPalindromeSubseq(text) {
  const reversed = text.split("").reverse().join("");
  const lcs = Array.from({ length: text.length + 1 }, () => new Array(text.length + 1).fill(0));
  for (let i = 1; i <= text.length; i++) {
    for (let j = 1; j <= text.length; j++) {
      if (text[i - 1] === reversed[j - 1]) lcs[i][j] = lcs[i - 1][j - 1] + 1;
      else lcs[i][j] = Math.max(lcs[i - 1][j], lcs[i][j - 1]);
    }
  }
  return lcs[text.length][text.length];
}

console.log(longestPalindromeSubseq("bbbab"));   // 4
```

## Interval DP: burst balloons (LeetCode 312)

Balloons in a row have values. Bursting balloon i gives `left * value[i] * right`, using whichever neighbours remain. Maximise the coins. A direct "which do I burst first?" is hard, because bursting changes the neighbours of the rest.

The trick: think of the <b>last</b> balloon to burst in a range. If k is last in the range `(left, right)`, then when it bursts its neighbours are exactly the two boundaries, and the balloons on each side were already handled as independent sub-ranges.

<b>State</b>: `coins[l][r]` = the most coins from bursting everything strictly between l and r.

<b>Recurrence</b>: `coins[l][r] = max over k in (l, r) of coins[l][k] + coins[k][r] + value[l] * value[k] * value[r]`.

```js
function maxCoins(balloons) {
  const values = [1, ...balloons, 1];                        // add imaginary 1s at both ends
  const n = values.length;
  const coins = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let gap = 2; gap < n; gap++) {                        // size of the range, small to large
    for (let left = 0; left + gap < n; left++) {
      const right = left + gap;
      for (let last = left + 1; last < right; last++) {      // balloon burst last in this range
        const total = coins[left][last] + coins[last][right] + values[left] * values[last] * values[right];
        coins[left][right] = Math.max(coins[left][right], total);
      }
    }
  }
  return coins[0][n - 1];
}

console.log(maxCoins([3, 1, 5, 8]));   // 167
```

O(n cubed). The shape "loop over range length, then start, then split point" is the template for all interval DP (matrix chain multiplication, merging stones, palindrome partitioning cost).

## State machines: stock problems

Stock problems have a "mode": holding a share, or not. Keep one variable per mode. Update them each day.

### Best Time to Buy and Sell Stock with Cooldown (LeetCode 309)

After you sell, you must wait one day before buying. Three modes:

- <b>hold</b>: best profit while owning a share.
- <b>sold</b>: best profit if you just sold today.
- <b>rest</b>: best profit if you own nothing and are free to buy.

```js
function maxProfitCooldown(prices) {
  let hold = -Infinity;      // owning a share
  let sold = 0;              // just sold today
  let rest = 0;              // not holding, free to buy
  for (const price of prices) {
    const previousSold = sold;
    sold = hold + price;                    // sell the share we hold
    hold = Math.max(hold, rest - price);    // keep holding, or buy (only from rest)
    rest = Math.max(rest, previousSold);    // keep resting, or cooldown after a sale ends
  }
  return Math.max(sold, rest);
}

console.log(maxProfitCooldown([1, 2, 3, 0, 2]));   // 3
```

### At most k transactions (LeetCode 123 and 188)

State: `buy[t]` = best profit when currently holding during the t-th transaction; `sell[t]` = best profit after finishing t transactions.

```js
function maxProfitK(k, prices) {
  const buy = new Array(k + 1).fill(-Infinity);
  const sell = new Array(k + 1).fill(0);
  for (const price of prices) {
    for (let t = 1; t <= k; t++) {
      buy[t] = Math.max(buy[t], sell[t - 1] - price);     // start transaction t
      sell[t] = Math.max(sell[t], buy[t] + price);        // finish transaction t
    }
  }
  return sell[k];
}

console.log(maxProfitK(2, [3, 3, 5, 0, 0, 3, 1, 4]));   // 6
```

Use `k = 2` for LeetCode 123. For unlimited transactions (122), simply add every positive daily rise.

## DP on trees: House Robber III (LeetCode 337)

Houses form a binary tree. Robbing a node means you cannot rob its children. The state for a node needs both options, so the function returns a pair: `[best if this node is robbed, best if not robbed]`.

```js
function robTree(root) {
  function solve(node) {
    if (node === null) return [0, 0];                       // [robbed, notRobbed]
    const [leftRobbed, leftSkipped] = solve(node.left);
    const [rightRobbed, rightSkipped] = solve(node.right);
    const robbed = node.value + leftSkipped + rightSkipped;           // children must be skipped
    const skipped = Math.max(leftRobbed, leftSkipped) + Math.max(rightRobbed, rightSkipped);
    return [robbed, skipped];
  }
  return Math.max(...solve(root));
}
```

This is the "return something up" pattern from the trees lesson, with a two-number return. The same idea solves the tree diameter and "binary tree cameras".

## Weighted job scheduling (LeetCode 1235)

Jobs with start, end and profit. Choose non-overlapping jobs for the maximum profit. Sort by end time. For each job, binary search the last job that ends before this one starts.

```js
function jobScheduling(startTime, endTime, profit) {
  const jobs = startTime.map((start, i) => [start, endTime[i], profit[i]]);
  jobs.sort((a, b) => a[1] - b[1]);
  const best = [0];                                          // best[i] = best profit using the first i jobs
  for (let i = 0; i < jobs.length; i++) {
    const [start, , gain] = jobs[i];
    let lo = 0;
    let hi = i;                                               // find how many earlier jobs end by `start`
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (jobs[mid][1] <= start) lo = mid + 1;
      else hi = mid;
    }
    best.push(Math.max(best[i], best[lo] + gain));            // skip this job, or take it
  }
  return best[jobs.length];
}

console.log(jobScheduling([1, 2, 3, 3], [3, 4, 5, 6], [50, 10, 40, 70]));   // 120
```

Greedy fails here (the earliest-ending-first rule ignores profit), so DP is needed.

## Bitmask DP (know it exists)

When n is at most about 20 and you must remember "which items have I used", use a number whose bits mark the used items. The state is `dp[mask]` or `dp[mask][last]`. It turns n! into n times 2 to the n. Classic uses: travelling salesman, "assign tasks to workers", partition into k subsets. In interviews, recognising the signal (n at most 20, "visit every item") is enough; the full code is rare.

## Dry run: expand around the centre for "babad"

| Centre | Expansion | Palindrome found |
| --- | --- | --- |
| b (0) | b | "b" |
| a (1) | a, then b..b | "bab" |
| b (2) | b, then a..a | "aba" |
| gap 0-1 | b vs a: stop | none |

Best length 3, starting at index 0: "bab".

## How to spot it

- "Longest/count palindromic ..." means centre expansion or a range table.
- "Best order to remove/burst/merge items", where removal changes neighbours, means interval DP.
- Stocks with limits, cooldowns or fees means state machine.
- A tree with a constraint between a node and its children means return a pair.
- n at most 20 with "visit all" means bitmask.

## Variations

- <b>Palindromic substrings count</b>: count at every expansion step.
- <b>Minimum cuts for palindrome partitioning</b> (132): combine the palindrome table with 1D DP.
- <b>Merge stones</b> (1000), <b>minimum cost to cut a stick</b> (1547): interval DP.
- <b>Stock with a fee</b> (714): subtract the fee when selling.

## Mistakes people make

- Filling the palindrome table in the wrong order (needs shorter ranges first).
- Treating "balloon burst first" instead of "burst last".
- Updating state-machine variables in the wrong order, using a value from the same day twice.
- Initialising `hold` to 0 instead of negative infinity.
- Forgetting the two cases (odd and even centres).

## Complexity

| Problem | Time | Space |
| --- | --- | --- |
| Expand around the centre | O(n squared) | O(1) |
| Palindrome table | O(n squared) | O(n squared) |
| Burst balloons | O(n cubed) | O(n squared) |
| Stock with k transactions | O(n times k) | O(k) |
| Tree DP | O(n) | O(height) |
| Weighted job scheduling | O(n log n) | O(n) |

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 5 | Longest Palindromic Substring | Medium | Expand around the centre |
| 647 | Palindromic Substrings | Medium | Count while expanding |
| 516 | Longest Palindromic Subsequence | Medium | LCS with the reverse |
| 312 | Burst Balloons | Hard | Interval DP, last choice |
| 337 | House Robber III | Medium | Return a pair |
| 309 | Best Time to Buy and Sell Stock with Cooldown | Medium | Three-mode state machine |
| 123 | Best Time to Buy and Sell Stock III | Hard | At most two transactions |
| 1235 | Maximum Profit in Job Scheduling | Hard | Sort, binary search, take or skip |

## Explain it back

<details>
<summary>1. Why does expanding around the centre need two calls per position?</summary>

Palindromes can have odd length (centred on a letter) or even length (centred between two letters), and each needs its own expansion.
</details>

<details>
<summary>2. In Burst Balloons, why think about the last balloon to burst?</summary>

If a balloon is last in a range, its neighbours at the time of bursting are fixed as the range boundaries, and the two sides become independent sub-problems.
</details>

<details>
<summary>3. What is the "state" in the stock cooldown problem?</summary>

Which mode you are in: holding a share, just sold, or resting with nothing and free to buy. Each mode keeps its best profit so far.
</details>

<details>
<summary>4. Why does House Robber III return two values from each node?</summary>

The parent needs to know the best total both when this node is robbed and when it is skipped, to avoid robbing adjacent nodes.
</details>

<details>
<summary>5. When is bitmask DP an option?</summary>

When n is small (about 20 or less) and you need to remember exactly which items have been used.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Centre expansion | Grow left and right while letters match |
| Interval DP | State is a range `[l, r]` |
| Gap loop | Range length from small to large |
| Last-choice trick | Decide what happens last in a range |
| State machine | One variable per mode |
| Return a pair | Tree DP with two options per node |
| Bitmask | Bits mark which items are used |
| Palindrome table | `isPal[i][j]` |
| Time | States times choices |

Next: <b>Greedy algorithms</b>, the simple cousin of DP that is correct only when a local choice is always safe.
