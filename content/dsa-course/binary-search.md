<callout icon="" color="blue_bg">
<b>In one line.</b> Binary search finds an answer in O(log n) by repeatedly throwing away half of the possibilities, and it works not just on sorted arrays but on any yes/no question that flips from no to yes exactly once.
</callout>

## The problem

A student is on lesson 1 to 100,000 of a video library and wants to jump to the first lesson with "recursion" in the title. The titles are in alphabetical order.

Reading from the start takes up to 100,000 steps. Opening the middle and asking "is my word before or after this?" halves the search each time. After about 17 questions you are there.

## The slow way first

```js
function findSlow(sorted, target) {
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i] === target) return i;
  }
  return -1;
}
```

O(n). Fine for 10 items, slow for 100,000 asked many times.

## The idea

Keep a range `[lo, hi]` that must contain the answer. Look at the middle. Compare. Throw away the half that cannot contain the answer. Repeat until one candidate is left. The range halves each time, so it takes log n steps. Watch it in the [binary-search in-depth visual](/deep-dive/binary-search).

## Template 1: find an exact value

```js
function binarySearch(sorted, target) {
  let lo = 0;
  let hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1;     // target is in the right half
    else hi = mid - 1;                          // target is in the left half
  }
  return -1;
}

console.log(binarySearch([1, 3, 5, 7, 9, 11], 7));   // 3
```

The invariant: <b>if the target exists, it is inside `[lo, hi]`</b>. That is why we use `mid + 1` and `mid - 1`: `mid` itself has been checked and ruled out.

## Template 2: find the first position that works (the one to memorise)

Most real problems are not "find exactly this value". They are "find the first position where a condition becomes true". This single template handles first occurrence, insert position, minimum, and "binary search on the answer".

```js
// Smallest index where isGood(index) is true, assuming the answers look like:
// false false false true true true
function firstTrue(lo, hi, isGood) {
  // search range is [lo, hi], and hi itself is a safe fallback answer
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (isGood(mid)) hi = mid;          // mid might be the answer: keep it
    else lo = mid + 1;                  // mid is bad: the answer is after it
  }
  return lo;                            // lo === hi: the first good one
}
```

Notice the two differences from template 1: the loop is `lo < hi` (not `<=`), and `hi = mid` (not `mid - 1`) because a good `mid` could be the answer.

Use it for "insert position" (LeetCode 35): the first index where `sorted[i] >= target`.

```js
function searchInsert(sorted, target) {
  return firstTrue(0, sorted.length, (i) => i === sorted.length || sorted[i] >= target);
}

console.log(searchInsert([1, 3, 5, 6], 5));   // 2
console.log(searchInsert([1, 3, 5, 6], 2));   // 1
console.log(searchInsert([1, 3, 5, 6], 7));   // 4
```

### First and last occurrence (LeetCode 34)

First occurrence: first index where `sorted[i] >= target`. Last occurrence: first index where `sorted[i] > target`, minus one.

```js
function searchRange(sorted, target) {
  const first = firstTrue(0, sorted.length, (i) => i === sorted.length || sorted[i] >= target);
  if (first === sorted.length || sorted[first] !== target) return [-1, -1];
  const after = firstTrue(0, sorted.length, (i) => i === sorted.length || sorted[i] > target);
  return [first, after - 1];
}

console.log(searchRange([5, 7, 7, 8, 8, 10], 8));   // [3, 4]
```

### Minimum in a rotated sorted array (LeetCode 153)

A sorted array was cut and swapped, like `[4, 5, 6, 7, 0, 1, 2]`. Compare the middle with the last item: if the middle is bigger, the drop is to its right.

```js
function findMin(rotated) {
  let lo = 0;
  let hi = rotated.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (rotated[mid] > rotated[hi]) lo = mid + 1;   // minimum is to the right
    else hi = mid;                                  // mid could be the minimum
  }
  return rotated[lo];
}

console.log(findMin([4, 5, 6, 7, 0, 1, 2]));   // 0
```

### Search in a rotated array (LeetCode 33)

At every step, at least one half is properly sorted. Check whether the target lies inside the sorted half. See the [search-rotated-array in-depth visual](/deep-dive/search-rotated-array).

```js
function searchRotated(rotated, target) {
  let lo = 0;
  let hi = rotated.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (rotated[mid] === target) return mid;
    if (rotated[lo] <= rotated[mid]) {                       // left half is sorted
      if (rotated[lo] <= target && target < rotated[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {                                                 // right half is sorted
      if (rotated[mid] < target && target <= rotated[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}

console.log(searchRotated([4, 5, 6, 7, 0, 1, 2], 0));   // 4
```

### Search a 2D sorted matrix (LeetCode 74)

If each row is sorted and each row starts after the previous row's end, treat it as one long sorted list of `rows * cols` items. Map a flat index to `[mid / cols, mid % cols]`.

```js
function searchMatrix(matrix, target) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  let lo = 0;
  let hi = rows * cols - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = matrix[Math.floor(mid / cols)][mid % cols];
    if (value === target) return true;
    if (value < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}

console.log(searchMatrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3));   // true
```

## Binary search on the answer

This is the big idea that makes binary search a whole category. You do not search an array. You search the <b>range of possible answers</b>, and you only need a function `canDo(x)` that says yes or no, where the answers look like `no no no yes yes yes`.

Example: Koko eats bananas (LeetCode 875). There are piles of bananas and h hours. What is the slowest eating speed that still finishes in time? A faster speed always works if a slower one does, so the answers are monotonic. See the [binary-search-on-answer in-depth visual](/deep-dive/binary-search-on-answer).

```js
function minEatingSpeed(piles, h) {
  const canFinish = (speed) => {
    let hours = 0;
    for (const pile of piles) hours += Math.ceil(pile / speed);
    return hours <= h;
  };
  return firstTrue(1, Math.max(...piles), canFinish);   // slowest speed that works
}

console.log(minEatingSpeed([3, 6, 7, 11], 8));   // 4
```

Each check costs O(n), and we do it about log(max pile) times. Total O(n log max).

The same shape solves "ship packages in D days" (LeetCode 1011), "split array largest sum" (410), "minimum days to make bouquets" (1482) and "smallest divisor" (1283). The steps are always:

1. State the question as "what is the smallest value x for which `canDo(x)` is true?"
2. Pick the range: lowest possible x and highest possible x.
3. Write `canDo(x)` with a simple loop.
4. Call `firstTrue`.

## Dry run: binarySearch([1, 3, 5, 7, 9, 11], 7)

| lo | hi | mid | sorted[mid] | Action |
| --- | --- | --- | --- | --- |
| 0 | 5 | 2 | 5 | 5 < 7, lo = 3 |
| 3 | 5 | 4 | 9 | 9 > 7, hi = 3 |
| 3 | 3 | 3 | 7 | found, return 3 |

## How to spot it

- The data is sorted, or can be sorted without ruining the question.
- "O(log n)" is asked for.
- n is huge (10 to the 9) and no array is given.
- "Find the minimum/maximum value such that ..." with a yes/no check.
- "First", "last", "smallest", "largest" something that satisfies a rule.

## Variations

- <b>Peak element</b> (LeetCode 162): compare `mid` with `mid + 1`, go uphill.
- <b>Square root</b> (LeetCode 69): search x so that x * x is at most the number.
- <b>Median of two sorted arrays</b> (LeetCode 4, hard): binary search on how many items to take from the first array.
- <b>Binary search with floats</b>: loop a fixed number of times, such as 100.

## Mistakes people make

- Writing `mid = (lo + hi) / 2` and getting a decimal. Always `Math.floor`.
- Mixing templates: using `lo <= hi` with `hi = mid`, which loops forever.
- Using `hi = sorted.length` in one template and `length - 1` in another. Pick the range that includes every possible answer.
- Forgetting that `canDo` must be monotonic, or the search gives nonsense.
- Not verifying the result after `firstTrue` (the answer may not exist).

## Complexity

- Searching a sorted array: O(log n) time, O(1) space.
- Binary search on the answer: O(log range) iterations times the cost of `canDo`.
- 100,000 items take about 17 steps. A billion items take about 30.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 704 | Binary Search | Easy | Exact match template |
| 35 | Search Insert Position | Easy | First true |
| 34 | Find First and Last Position of Element in Sorted Array | Medium | Two first-true calls |
| 153 | Find Minimum in Rotated Sorted Array | Medium | Compare with the last item |
| 33 | Search in Rotated Sorted Array | Medium | Find the sorted half |
| 74 | Search a 2D Matrix | Medium | Flat index mapping |
| 875 | Koko Eating Bananas | Medium | Search on the answer |
| 1011 | Capacity To Ship Packages Within D Days | Medium | Search on the answer |
| 4 | Median of Two Sorted Arrays | Hard | Search on the partition |

## Explain it back

<details>
<summary>1. Why is binary search O(log n)?</summary>

Each step throws away half of the remaining range, so after log n steps one candidate remains.
</details>

<details>
<summary>2. What is the loop invariant?</summary>

If the answer exists, it is always inside the current `[lo, hi]` range. Each move must keep that true.
</details>

<details>
<summary>3. Why does the first-true template use `hi = mid` instead of `mid - 1`?</summary>

A good `mid` might itself be the first good position, so we keep it in the range.
</details>

<details>
<summary>4. What does "binary search on the answer" need?</summary>

A range of possible answers and a yes/no check that flips only once from no to yes (monotonic).
</details>

<details>
<summary>5. What happens if the `canDo` function is not monotonic?</summary>

Throwing away half the range can discard valid answers, so the result is wrong.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| lo, hi | The range that must hold the answer |
| mid | `Math.floor((lo + hi) / 2)` |
| Invariant | The answer is always inside the range |
| Exact search | `lo <= hi`, `mid + 1`, `mid - 1` |
| First true | `lo < hi`, `hi = mid`, `lo = mid + 1` |
| Monotonic | no no no yes yes yes |
| Search on the answer | Binary search over possible results |
| canDo(x) | Yes/no check for a candidate answer |
| Time | O(log n), times the check cost |

Next: <b>Matrices</b>, working with 2D grids, which also prepares you for graphs.
