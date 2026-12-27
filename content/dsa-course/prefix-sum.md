<callout icon="" color="blue_bg">
<b>In one line.</b> A prefix sum array stores running totals, so the sum of any range is one subtraction (O(1)), and "how many subarrays add up to k" becomes a hash map lookup.
</callout>

## The problem

The manager of Billu Class keeps a list of daily sign-ups for the year. Every day someone asks: "How many sign-ups between day 40 and day 90?"

Adding up 51 numbers per question is fine for one question. For 100,000 questions on a list of 100,000 days it is 5 billion additions. We can do the adding work once and answer every question in a single step.

## The idea

Build a second array where `prefix[i]` is the sum of the first i items.

```
numbers : 3  1  4  1  5
prefix  : 0  3  4  8  9  14
```

The extra 0 at the start means "the sum of zero items". Now the sum of items from index `left` to `right` is the total up to `right` minus the total before `left`:

<b>sum(left..right) = prefix[right + 1] - prefix[left]</b>

For items 1 to 3 (1, 4, 1): `prefix[4] - prefix[1] = 9 - 3 = 6`. Correct. See it animate in the [prefix-sum in-depth visual](/deep-dive/prefix-sum).

## Template 1: range sum queries (LeetCode 303)

```js
class RangeSum {
  constructor(numbers) {
    this.prefix = [0];
    for (const value of numbers) {
      this.prefix.push(this.prefix[this.prefix.length - 1] + value);
    }
  }
  sum(left, right) {
    return this.prefix[right + 1] - this.prefix[left];
  }
}

const sums = new RangeSum([3, 1, 4, 1, 5]);
console.log(sums.sum(1, 3));   // 6
```

Build once in O(n). Every question afterwards is O(1).

## Template 2: subarray sum equals k (LeetCode 560)

Count the subarrays whose sum is exactly k. The numbers may be negative, so a sliding window will not work.

A subarray from `i + 1` to `j` has sum `prefix[j] - prefix[i]`. We want that to equal k, so `prefix[i] = prefix[j] - k`. For each position j, count how many earlier prefix sums equal `prefix[j] - k`. A Map of "prefix value to how many times seen" does exactly that.

```js
function subarraySum(numbers, k) {
  const seenCount = new Map([[0, 1]]);     // the empty prefix has sum 0, seen once
  let runningSum = 0;
  let total = 0;
  for (const value of numbers) {
    runningSum += value;
    total += seenCount.get(runningSum - k) ?? 0;       // earlier starts that make sum k
    seenCount.set(runningSum, (seenCount.get(runningSum) ?? 0) + 1);
  }
  return total;
}

console.log(subarraySum([1, 2, 3], 3));   // 2  ([1,2] and [3])
console.log(subarraySum([1, -1, 0], 0));  // 3
```

This is the combination of the last three lessons: prefix sums plus a hash map. O(n) time, O(n) space. Remember the `[0, 1]` starting entry; without it, subarrays starting at index 0 are missed.

## Template 3: find the pivot (LeetCode 724)

The pivot index has equal sums on its left and right. With a total, the left sum is built as you go.

```js
function pivotIndex(numbers) {
  const total = numbers.reduce((a, b) => a + b, 0);
  let leftSum = 0;
  for (let i = 0; i < numbers.length; i++) {
    const rightSum = total - leftSum - numbers[i];
    if (leftSum === rightSum) return i;
    leftSum += numbers[i];
  }
  return -1;
}

console.log(pivotIndex([1, 7, 3, 6, 5, 6]));   // 3
```

## Template 4: product of array except self (LeetCode 238)

The same idea works for products. `answer[i]` is the product of everything left of i times everything right of i. Two passes, no division. The [product-except-self in-depth visual](/deep-dive/product-except-self) shows it.

```js
function productExceptSelf(numbers) {
  const answer = new Array(numbers.length).fill(1);
  let leftProduct = 1;
  for (let i = 0; i < numbers.length; i++) {
    answer[i] = leftProduct;
    leftProduct *= numbers[i];
  }
  let rightProduct = 1;
  for (let i = numbers.length - 1; i >= 0; i--) {
    answer[i] *= rightProduct;
    rightProduct *= numbers[i];
  }
  return answer;
}

console.log(productExceptSelf([1, 2, 3, 4]));   // [24, 12, 8, 6]
```

## Template 5: 2D prefix sum (LeetCode 304)

For a grid, `prefix[r][c]` is the sum of the rectangle from the top-left corner to (r-1, c-1). A rectangle sum then needs four lookups: add the big one, subtract the strips, add back the overlap that was subtracted twice.

```js
class MatrixSum {
  constructor(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    this.prefix = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        this.prefix[r + 1][c + 1] =
          matrix[r][c] + this.prefix[r][c + 1] + this.prefix[r + 1][c] - this.prefix[r][c];
      }
    }
  }
  sumRegion(r1, c1, r2, c2) {
    const p = this.prefix;
    return p[r2 + 1][c2 + 1] - p[r1][c2 + 1] - p[r2 + 1][c1] + p[r1][c1];
  }
}

const grid = new MatrixSum([[1, 2], [3, 4]]);
console.log(grid.sumRegion(0, 0, 1, 1));   // 10
```

## Template 6: difference array (range updates)

The reverse problem: many updates of the form "add 5 to every item from index 2 to 6". Doing each update takes O(n). Instead, mark only the two ends: add 5 at index 2, subtract 5 at index 7. Then one prefix sum pass spreads the effect.

```js
function applyRangeAdds(length, updates) {
  const diff = new Array(length + 1).fill(0);
  for (const [left, right, amount] of updates) {
    diff[left] += amount;
    diff[right + 1] -= amount;
  }
  const result = [];
  let running = 0;
  for (let i = 0; i < length; i++) {
    running += diff[i];
    result.push(running);
  }
  return result;
}

console.log(applyRangeAdds(5, [[1, 3, 2], [2, 4, 3]]));   // [0, 2, 5, 5, 3]
```

Each update costs O(1). One final pass is O(n). This is the trick behind Car Pooling and Corporate Flight Bookings (LeetCode 1094, 1109).

## Dry run: subarraySum([1, 2, 3], 3)

| Item | runningSum | Looking for | Count found | Map after |
| --- | --- | --- | --- | --- |
| start | 0 | none | 0 | {0:1} |
| 1 | 1 | 1 - 3 = -2 | 0 | {0:1, 1:1} |
| 2 | 3 | 3 - 3 = 0 | 1 | {0:1, 1:1, 3:1} |
| 3 | 6 | 6 - 3 = 3 | 1 | {0:1, 1:1, 3:1, 6:1} |

Total = 2. Subarrays [1, 2] and [3].

## How to spot it

- Many queries of "sum of a range".
- "Number of subarrays with sum k" or "divisible by k".
- Negative numbers are allowed (rules out the sliding window).
- "Equal left and right", "balance" problems.
- Many range updates and only one read at the end (difference array).

## Variations

- <b>Prefix of remainders</b>: subarray sum divisible by k stores `prefix % k` in the Map (LeetCode 974, 523).
- <b>Prefix of counts</b>: treat 0 as -1 to find the longest subarray with equal 0s and 1s (LeetCode 525).
- <b>Prefix XOR</b>: the same trick, but with XOR instead of sum.
- <b>Prefix and suffix arrays</b>: best value before and after each position.

## Mistakes people make

- Forgetting the extra leading 0, causing an off-by-one in every range query.
- Forgetting `{0: 1}` in the Map for subarray-sum problems.
- Updating the Map before looking up, which counts a subarray of length 0 when k = 0.
- Using `prefix[right] - prefix[left]` instead of `prefix[right + 1] - prefix[left]`.
- Integer overflow in other languages; in JavaScript, very large sums lose precision past 9 quadrillion.

## Complexity

- Build: O(n) time, O(n) space.
- Each range query: O(1).
- Subarray-sum counting with a Map: O(n) time, O(n) space.
- Difference array: O(1) per update, O(n) to finish.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 303 | Range Sum Query - Immutable | Easy | Basic prefix array |
| 724 | Find Pivot Index | Easy | Left sum vs right sum |
| 238 | Product of Array Except Self | Medium | Prefix and suffix products |
| 560 | Subarray Sum Equals K | Medium | Prefix plus Map |
| 523 | Continuous Subarray Sum | Medium | Remainders in a Map |
| 974 | Subarray Sums Divisible by K | Medium | Remainders, negative modulo |
| 304 | Range Sum Query 2D - Immutable | Medium | 2D prefix |
| 1094 | Car Pooling | Medium | Difference array |

## Explain it back

<details>
<summary>1. How do you get the sum of items left to right from a prefix array?</summary>

`prefix[right + 1] - prefix[left]`, where prefix has a leading 0.
</details>

<details>
<summary>2. Why does Subarray Sum Equals K need a Map and not a sliding window?</summary>

The array can contain negative numbers, so extending a window does not always raise the sum. The Map checks every earlier prefix value directly.
</details>

<details>
<summary>3. Why start the Map with `{0: 1}`?</summary>

It represents the empty prefix, so subarrays that begin at index 0 are counted.
</details>

<details>
<summary>4. What problem does a difference array solve?</summary>

Many "add a value to a range" updates followed by one read. Each update becomes two O(1) changes, and one prefix pass finishes the job.
</details>

<details>
<summary>5. How can Product of Array Except Self avoid division?</summary>

Multiply everything to the left of each position in one pass and everything to the right in a second pass.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Prefix sum | Running total up to a position |
| Leading 0 | Sum of zero items |
| Range sum | `prefix[r + 1] - prefix[l]` |
| Prefix plus Map | Count subarrays with a target sum |
| Seen count Map | Prefix value to times seen |
| 2D prefix | Add, subtract strips, add the overlap back |
| Difference array | Mark range ends, then prefix-sum |
| Remainder trick | Store `prefix % k` for divisibility |
| Time | O(n) to build, O(1) per query |

Next: <b>Kadane and intervals</b>, two more array patterns that show up in nearly every interview.
