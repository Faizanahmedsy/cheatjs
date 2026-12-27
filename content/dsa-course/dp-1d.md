<callout icon="" color="blue_bg">
<b>In one line.</b> Most one-dimensional DP problems ask, at each position, "take it or skip it?" or "which earlier position do I come from?", and the answer is a single row of numbers you fill left to right.
</callout>

## The problem

Billu Class runs a promotion in a row of shops, and the owner of each shop has a different amount of cash. You may visit shops in a line but never two neighbouring shops, or the alarm goes off. What is the most cash you can collect? That is House Robber (LeetCode 198), and it is the model problem of this lesson.

Each problem below uses the five-step recipe from the last lesson. Read each "state" sentence first. If you can write that sentence, the code follows.

## House Robber (LeetCode 198)

<b>State</b>: `best[i]` = the most money from the first i houses.

<b>Choice</b> at house i: skip it (keep `best[i-1]`) or rob it (take its money plus `best[i-2]`, since the neighbour is off limits).

<b>Recurrence</b>: `best[i] = max(best[i-1], best[i-2] + money[i])`.

See it fill in the [house-robber in-depth visual](/deep-dive/house-robber).

```js
function rob(money) {
  let twoBack = 0;      // best up to two houses ago
  let oneBack = 0;      // best up to the previous house
  for (const amount of money) {
    const current = Math.max(oneBack, twoBack + amount);   // skip or rob
    twoBack = oneBack;
    oneBack = current;
  }
  return oneBack;
}

console.log(rob([2, 7, 9, 3, 1]));   // 12  (2 + 9 + 1)
```

### House Robber II: houses in a circle (LeetCode 213)

Now the first and last houses are neighbours. Solve twice: once without the first house, once without the last. Take the better one.

```js
function robCircle(money) {
  if (money.length === 1) return money[0];
  const robLine = (houses) => {
    let twoBack = 0;
    let oneBack = 0;
    for (const amount of houses) {
      const current = Math.max(oneBack, twoBack + amount);
      twoBack = oneBack;
      oneBack = current;
    }
    return oneBack;
  };
  return Math.max(robLine(money.slice(1)), robLine(money.slice(0, -1)));
}

console.log(robCircle([2, 3, 2]));   // 3
```

## Decode Ways (LeetCode 91)

"A" is 1, "B" is 2 ... "Z" is 26. How many ways can a digit string be decoded? For "226": "2 2 6" (BBF), "22 6" (VF), "2 26" (BZ), so 3.

<b>State</b>: `ways[i]` = the number of ways to decode the first i characters.

<b>Choice</b>: the last character alone (valid if it is not "0") or the last two characters together (valid if they form 10 to 26).

```js
function numDecodings(text) {
  const n = text.length;
  const ways = new Array(n + 1).fill(0);
  ways[0] = 1;                                   // empty string: one way (do nothing)
  ways[1] = text[0] === "0" ? 0 : 1;
  for (let i = 2; i <= n; i++) {
    const oneDigit = Number(text[i - 1]);
    const twoDigits = Number(text.slice(i - 2, i));
    if (oneDigit >= 1) ways[i] += ways[i - 1];                      // last char alone
    if (twoDigits >= 10 && twoDigits <= 26) ways[i] += ways[i - 2]; // last two together
  }
  return ways[n];
}

console.log(numDecodings("226"));   // 3
console.log(numDecodings("06"));    // 0
```

## Coin Change: fewest coins (LeetCode 322)

You have coins of certain values and unlimited copies. What is the fewest coins to make an amount? Greedy (take the biggest first) fails: with coins `[1, 3, 4]` and amount 6, greedy takes 4+1+1 (3 coins) but 3+3 (2 coins) is better. See [coin-change](/deep-dive/coin-change).

<b>State</b>: `fewest[a]` = the fewest coins to make amount a.

<b>Choice</b>: which coin was used last? For each coin c, `fewest[a - c] + 1`.

<b>Recurrence</b>: `fewest[a] = min over coins of (fewest[a - c] + 1)`.

<b>Base</b>: `fewest[0] = 0`. Unreachable amounts stay at Infinity.

```js
function coinChange(coins, amount) {
  const fewest = new Array(amount + 1).fill(Infinity);
  fewest[0] = 0;
  for (let current = 1; current <= amount; current++) {
    for (const coin of coins) {
      if (coin <= current && fewest[current - coin] + 1 < fewest[current]) {
        fewest[current] = fewest[current - coin] + 1;
      }
    }
  }
  return fewest[amount] === Infinity ? -1 : fewest[amount];
}

console.log(coinChange([1, 3, 4], 6));   // 2
console.log(coinChange([2], 3));         // -1
```

O(amount times number of coins).

### Coin Change II: count the ways (LeetCode 518)

Count combinations, where order does not matter (1+2 and 2+1 are the same). The trick is the <b>loop order</b>: put the coins on the outside, so each combination is counted in only one order.

```js
function change(amount, coins) {
  const ways = new Array(amount + 1).fill(0);
  ways[0] = 1;                                   // one way to make 0: use nothing
  for (const coin of coins) {                    // coins OUTSIDE: combinations
    for (let current = coin; current <= amount; current++) {
      ways[current] += ways[current - coin];
    }
  }
  return ways[amount];
}

console.log(change(5, [1, 2, 5]));   // 4
```

If you swapped the loops (amount outside, coins inside), you would count 1+2 and 2+1 separately, which counts permutations instead.

## Word Break (LeetCode 139)

Can a string be split into dictionary words? See [word-break](/deep-dive/word-break).

<b>State</b>: `can[i]` = true if the first i characters can be split into words.

<b>Choice</b>: where did the last word start? Any j before i such that `can[j]` is true and `text.slice(j, i)` is in the dictionary.

```js
function wordBreak(text, wordList) {
  const words = new Set(wordList);
  const can = new Array(text.length + 1).fill(false);
  can[0] = true;                                  // empty prefix is fine
  for (let i = 1; i <= text.length; i++) {
    for (let j = 0; j < i; j++) {
      if (can[j] && words.has(text.slice(j, i))) {
        can[i] = true;
        break;
      }
    }
  }
  return can[text.length];
}

console.log(wordBreak("leetcode", ["leet", "code"]));   // true
console.log(wordBreak("catsandog", ["cats", "dog", "sand", "and", "cat"]));   // false
```

O(n squared) checks, each with a slice cost; fine for typical limits.

## Longest Increasing Subsequence (LeetCode 300)

Longest subsequence (not necessarily next to each other) that increases. See [longest-increasing-subsequence](/deep-dive/longest-increasing-subsequence).

<b>State</b>: `length[i]` = the longest increasing subsequence <i>ending at</i> index i.

<b>Choice</b>: extend any earlier, smaller item j.

<b>Recurrence</b>: `length[i] = 1 + max(length[j])` over j before i with `numbers[j] < numbers[i]`, or 1 if none.

```js
function lengthOfLIS(numbers) {
  const length = new Array(numbers.length).fill(1);
  let best = 1;
  for (let i = 1; i < numbers.length; i++) {
    for (let j = 0; j < i; j++) {
      if (numbers[j] < numbers[i]) length[i] = Math.max(length[i], length[j] + 1);
    }
    best = Math.max(best, length[i]);
  }
  return best;
}

console.log(lengthOfLIS([10, 9, 2, 5, 3, 7, 101, 18]));   // 4  (2, 3, 7, 18)
```

O(n squared). The faster O(n log n) version keeps an array `tails` where `tails[k]` is the smallest possible ending value of an increasing subsequence of length k + 1. For each number, binary search for the first tail that is at least the number and replace it (or append when the number is bigger than all tails).

```js
function lengthOfLISFast(numbers) {
  const tails = [];
  for (const value of numbers) {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < value) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = value;                  // replace, or append when lo === tails.length
  }
  return tails.length;
}

console.log(lengthOfLISFast([10, 9, 2, 5, 3, 7, 101, 18]));   // 4
```

`tails` is not itself the subsequence, but its length is the right answer.

## Jump Game (LeetCode 55 and 45)

55: can you reach the last index if each item is the maximum jump length? Greedy works: track the furthest index reachable.

```js
function canJump(numbers) {
  let furthest = 0;
  for (let i = 0; i < numbers.length; i++) {
    if (i > furthest) return false;                 // stuck before reaching i
    furthest = Math.max(furthest, i + numbers[i]);
  }
  return true;
}

console.log(canJump([2, 3, 1, 1, 4]));   // true
console.log(canJump([3, 2, 1, 0, 4]));   // false
```

45: the fewest jumps. Think of it as BFS: each "level" is one more jump. Track the end of the current level and the furthest reach in the next one.

```js
function jump(numbers) {
  let jumps = 0;
  let currentEnd = 0;          // end of the range reachable with `jumps` jumps
  let furthest = 0;
  for (let i = 0; i < numbers.length - 1; i++) {
    furthest = Math.max(furthest, i + numbers[i]);
    if (i === currentEnd) {    // must jump now
      jumps++;
      currentEnd = furthest;
    }
  }
  return jumps;
}

console.log(jump([2, 3, 1, 1, 4]));   // 2
```

<details>
<summary>Same in Java: house robber</summary>

```java
public int rob(int[] money) {
    int twoBack = 0, oneBack = 0;
    for (int amount : money) {
        int current = Math.max(oneBack, twoBack + amount);
        twoBack = oneBack;
        oneBack = current;
    }
    return oneBack;
}
```
</details>

## Dry run: rob([2, 7, 9, 3, 1])

| House | Amount | twoBack | oneBack | current (max of skip, rob) |
| --- | --- | --- | --- | --- |
| 1 | 2 | 0 | 0 | max(0, 0 + 2) = 2 |
| 2 | 7 | 0 | 2 | max(2, 0 + 7) = 7 |
| 3 | 9 | 2 | 7 | max(7, 2 + 9) = 11 |
| 4 | 3 | 7 | 11 | max(11, 7 + 3) = 11 |
| 5 | 1 | 11 | 11 | max(11, 11 + 1) = 12 |

## The families inside 1D DP

| Family | Question | State | Examples |
| --- | --- | --- | --- |
| Take or skip | Best total with neighbour limits | best up to i | House robber |
| Count ways | How many ways to build i | ways to reach i | Stairs, decode ways |
| Minimum or maximum pieces | Fewest items to make i | best for amount i | Coin change |
| Split a string | Can the prefix be split? | boolean for prefix i | Word break |
| Best ending here | Longest sequence ending at i | length ending at i | LIS, Kadane |

## How to spot it

- A line of items and a choice per item.
- "Cannot pick adjacent items".
- "Number of ways to make/decode/reach ...".
- "Minimum number of coins / steps / jumps".
- "Longest subsequence" (not a substring).

## Variations

- <b>Delete and earn</b> (740): becomes house robber after counting values.
- <b>Maximum product subarray</b> (152): two running states (done in the Kadane lesson).
- <b>Perfect squares</b> (279): coin change with square numbers.
- <b>Partition into palindromes</b> (132): DP on cut points.

## Mistakes people make

- Writing the recurrence without a clear meaning for `dp[i]`.
- Base cases that are one off (`dp[0]` vs `dp[1]`).
- Treating `Infinity + 1` as a valid candidate (check for unreachable).
- Swapping the loop order in Coin Change II.
- Using `dp[i - 2]` when `i < 2`.
- In decode ways, forgetting that "0" cannot stand alone.

## Complexity

| Problem | Time | Space |
| --- | --- | --- |
| House robber | O(n) | O(1) |
| Decode ways | O(n) | O(n) or O(1) |
| Coin change | O(amount times coins) | O(amount) |
| Word break | O(n squared) | O(n) |
| LIS | O(n squared), or O(n log n) | O(n) |

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 198 | House Robber | Medium | Take or skip |
| 213 | House Robber II | Medium | Two runs |
| 91 | Decode Ways | Medium | One or two digits |
| 322 | Coin Change | Medium | Fewest coins |
| 518 | Coin Change II | Medium | Counting combinations |
| 139 | Word Break | Medium | Prefix table |
| 300 | Longest Increasing Subsequence | Medium | Best ending here |
| 55 | Jump Game | Medium | Furthest reach |
| 45 | Jump Game II | Medium | Level-by-level jumps |
| 152 | Maximum Product Subarray | Medium | Two states |

## Explain it back

<details>
<summary>1. In House Robber, what are the two choices at each house?</summary>

Skip it and keep the best so far, or rob it and add its money to the best from two houses back.
</details>

<details>
<summary>2. Why does greedy fail for coin change?</summary>

Taking the biggest coin first can use more coins overall, such as 4+1+1 for amount 6 with coins 1, 3, 4, when 3+3 uses fewer.
</details>

<details>
<summary>3. Why does the loop order matter in Coin Change II?</summary>

Coins on the outer loop count each combination once. Amount on the outer loop counts different orders of the same coins separately.
</details>

<details>
<summary>4. What does `dp[i]` mean in Word Break?</summary>

Whether the first i characters of the string can be split into dictionary words.
</details>

<details>
<summary>5. What is the state in the LIS DP?</summary>

The length of the longest increasing subsequence that ends exactly at index i.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Take or skip | `max(skip, take + earlier)` |
| Count ways | Sum over the possible last moves |
| Min pieces | Min over the last piece, plus one |
| Prefix table | `dp[i]` for the first i characters |
| Ending at i | State that fixes the last item |
| Combinations | Items outside, amounts inside |
| Permutations | Amounts outside, items inside |
| LIS fast | `tails` array and binary search |
| Time | States times choices per state |

Next: <b>2D dynamic programming</b>, where the state needs two numbers.
