<callout icon="" color="blue_bg">
<b>In one line.</b> Use two index variables that move through the data in a planned way, so a search that needed a nested loop (O(n squared)) takes one pass (O(n)).
</callout>

## The problem

You have the prices of Billu Class courses, sorted from cheapest to dearest. A student has exactly 1,000 rupees and wants two courses that cost exactly that together.

Checking every pair is O(n squared). But the list is sorted, and sorted data carries information. Two pointers use that information to throw away many pairs at once.

## The slow way first

```js
function pairWithSumSlow(sorted, target) {
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      if (sorted[i] + sorted[j] === target) return [i, j];
    }
  }
  return null;
}
```

For n = 100,000 that is around 5 billion checks.

## The idea

Put one pointer at each end. Look at the sum.

- Sum too small? The left value is too small to ever work with anything to its left of the right pointer, so move `left` up for a bigger value.
- Sum too big? The right value is too big for anything remaining, so move `right` down.
- Equal? Done.

Each step discards one whole value, so the pointers meet after at most n steps. The picture is in the [two-pointers in-depth visual](/deep-dive/two-pointers).

## Template 1: opposite ends (sorted data)

```js
function pairWithSum(sorted, target) {
  let left = 0;
  let right = sorted.length - 1;
  while (left < right) {
    const sum = sorted[left] + sorted[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;       // need a bigger sum
    else right--;                   // need a smaller sum
  }
  return null;
}

console.log(pairWithSum([1, 3, 4, 6, 8, 11], 10));   // [2, 3]  (4 + 6)
```

O(n) time and O(1) space. Compare with the hash map solution from the last lesson: same speed, no extra memory, but it needs sorted input.

## Template 2: same direction (slow and fast)

Both pointers start at the left. A fast one explores and a slow one marks the finished part. Remove duplicates from a sorted array (LeetCode 26):

```js
function removeDuplicates(sorted) {
  if (sorted.length === 0) return 0;
  let slow = 0;                                  // last unique value's position
  for (let fast = 1; fast < sorted.length; fast++) {
    if (sorted[fast] !== sorted[slow]) {
      slow++;
      sorted[slow] = sorted[fast];
    }
  }
  return slow + 1;                               // count of unique values
}

const nums = [1, 1, 2, 2, 3];
const length = removeDuplicates(nums);
console.log(nums.slice(0, length));              // [1, 2, 3]
```

You met this as the read and write pointer in the arrays lesson. It is the same idea.

## Template 3: three sum (sort, fix one, two pointers)

Find all triplets that add to zero (LeetCode 15). Sort first. Fix the first number, then run the opposite-ends template on the rest.

```js
function threeSum(numbers) {
  numbers.sort((a, b) => a - b);
  const result = [];
  for (let i = 0; i < numbers.length - 2; i++) {
    if (i > 0 && numbers[i] === numbers[i - 1]) continue;       // skip duplicate first
    let left = i + 1;
    let right = numbers.length - 1;
    while (left < right) {
      const sum = numbers[i] + numbers[left] + numbers[right];
      if (sum === 0) {
        result.push([numbers[i], numbers[left], numbers[right]]);
        left++;
        right--;
        while (left < right && numbers[left] === numbers[left - 1]) left++;     // skip duplicates
        while (left < right && numbers[right] === numbers[right + 1]) right--;
      } else if (sum < 0) {
        left++;
      } else {
        right--;
      }
    }
  }
  return result;
}

console.log(threeSum([-1, 0, 1, 2, -1, -4]));   // [[-1,-1,2],[-1,0,1]]
```

Sorting costs O(n log n). The loops cost O(n squared). Total O(n squared), which beats O(n cubed) for the naive triple loop.

## Template 4: container with most water

Two vertical lines and the ground make a container. Which pair holds the most water? (LeetCode 11)

```js
function maxArea(heights) {
  let left = 0;
  let right = heights.length - 1;
  let best = 0;
  while (left < right) {
    const width = right - left;
    const height = Math.min(heights[left], heights[right]);
    best = Math.max(best, width * height);
    if (heights[left] < heights[right]) left++;     // the shorter side limits us
    else right--;
  }
  return best;
}

console.log(maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]));   // 49
```

Why move the shorter side? The water level is limited by it. Keeping it and shrinking the width can only make things worse, so we move it to look for a taller one.

## Template 5: partition by color (Dutch flag)

Sort an array of 0s, 1s and 2s in one pass (LeetCode 75). Keep three zones: zeros on the left, twos on the right, unknown in the middle. See the [sort-colors in-depth visual](/deep-dive/sort-colors).

```js
function sortColors(colors) {
  let low = 0;                       // next spot for a 0
  let mid = 0;                       // the one we are examining
  let high = colors.length - 1;      // next spot for a 2
  while (mid <= high) {
    if (colors[mid] === 0) {
      [colors[low], colors[mid]] = [colors[mid], colors[low]];
      low++;
      mid++;
    } else if (colors[mid] === 1) {
      mid++;
    } else {
      [colors[mid], colors[high]] = [colors[high], colors[mid]];
      high--;                        // do not move mid: the swapped value is unchecked
    }
  }
  return colors;
}

console.log(sortColors([2, 0, 2, 1, 1, 0]));   // [0,0,1,1,2,2]
```

## Trapping rain water

How much rain stays between bars? (LeetCode 42) At each position the water is `min(tallest on left, tallest on right) - height`. Two pointers can track both maximums in one pass. Watch it in the [trapping-rain-water in-depth visual](/deep-dive/trapping-rain-water).

```js
function trap(heights) {
  let left = 0;
  let right = heights.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let water = 0;
  while (left < right) {
    if (heights[left] < heights[right]) {
      leftMax = Math.max(leftMax, heights[left]);
      water += leftMax - heights[left];
      left++;
    } else {
      rightMax = Math.max(rightMax, heights[right]);
      water += rightMax - heights[right];
      right--;
    }
  }
  return water;
}

console.log(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]));   // 6
```

The smaller side is the safe one to process: the water there is limited by its own side's maximum, because the other side already has something at least as tall.

## Dry run: pairWithSum([1, 3, 4, 6, 8, 11], 10)

| left | right | Values | Sum | Action |
| --- | --- | --- | --- | --- |
| 0 | 5 | 1 + 11 | 12 | too big, right-- |
| 0 | 4 | 1 + 8 | 9 | too small, left++ |
| 1 | 4 | 3 + 8 | 11 | too big, right-- |
| 1 | 3 | 3 + 6 | 9 | too small, left++ |
| 2 | 3 | 4 + 6 | 10 | found [2, 3] |

## How to spot it

- The array is <b>sorted</b>, or sorting it first is allowed.
- "Find a pair/triplet with a given sum or difference."
- "Do it in place" with O(1) space.
- Palindromes, or comparing the two ends.
- Removing duplicates or partitioning by a condition.
- You want to avoid a hash map's extra memory.

## Variations

- <b>Two pointers on two arrays</b>: merge two sorted arrays; find the intersection.
- <b>Two Sum II</b>: Two Sum on sorted input (LeetCode 167).
- <b>Squares of a sorted array</b>: the biggest square is at one of the two ends (LeetCode 977).
- <b>Fast and slow on a linked list</b>: covered in the linked lists lesson.

## Mistakes people make

- Using two pointers on <b>unsorted</b> data for sum problems. It simply gives wrong answers.
- `left <= right` instead of `left < right`, which pairs an item with itself.
- Forgetting to skip duplicates in three sum, so the same triplet appears many times.
- Moving the wrong pointer in container with most water.
- Not moving any pointer in some branch, causing an infinite loop.

## Complexity

- Opposite ends and same direction: O(n) time, O(1) space, because each pointer moves one way and never goes back.
- Three sum: O(n squared) time after an O(n log n) sort.
- Space is O(1) unless sorting needs extra memory.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 167 | Two Sum II, Input Array Is Sorted | Medium | Opposite ends |
| 125 | Valid Palindrome | Easy | Both ends, skip symbols |
| 977 | Squares of a Sorted Array | Easy | Biggest at the ends |
| 26 | Remove Duplicates from Sorted Array | Easy | Slow and fast |
| 75 | Sort Colors | Medium | Three zones |
| 11 | Container With Most Water | Medium | Move the shorter side |
| 15 | 3Sum | Medium | Sort, fix one, skip duplicates |
| 42 | Trapping Rain Water | Hard | Track both maximums |

## Explain it back

<details>
<summary>1. Why does two pointers work on a sorted array for Two Sum?</summary>

If the sum is too small, nothing paired with the current left value can be big enough, so left can be discarded. The same logic discards right when the sum is too big.
</details>

<details>
<summary>2. Why is it O(n) and not O(n squared)?</summary>

Each step moves a pointer and never moves it back. Together the pointers move at most n steps.
</details>

<details>
<summary>3. Why must you sort before using opposite-end pointers?</summary>

The decision "move left up or right down" depends on the order. Without sorted data, the move gives no guarantee.
</details>

<details>
<summary>4. In container with most water, why move the shorter line?</summary>

The area is limited by the shorter line. Moving the taller one only reduces width and cannot raise the limit.
</details>

<details>
<summary>5. How does 3Sum reuse two pointers?</summary>

Sort, fix one number, then run the two pointers on the rest looking for the sum that completes zero.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Opposite ends | `left = 0`, `right = n - 1`, move inward |
| Slow and fast | Slow marks the answer, fast explores |
| Sorted | Usually required for sum problems |
| Dutch flag | Three zones with `low`, `mid`, `high` |
| Skip duplicates | Check against the previous value |
| Move the limiting side | Container, rain water |
| Time | O(n), or O(n squared) with a fixed first item |
| Space | O(1) |

Next: <b>Sliding window</b>, two pointers that look at a stretch of the array together.
