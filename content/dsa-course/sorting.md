<callout icon="" color="blue_bg">
<b>In one line.</b> You will rarely write a sort in a real job, but interviews expect you to know how the main ones work, their speeds and trade-offs, and to see "sort first" as a trick that unlocks other problems.
</callout>

## The problem

Billu Class has 100,000 students and wants a leaderboard ordered by score. `array.sort()` does it in a blink. So why learn sorting algorithms?

Because interviewers ask how they work, because merge sort and quick sort teach the "divide and conquer" idea used everywhere, and because knowing the cost of sorting (O(n log n)) tells you when "sort first" is a good first move.

## The six you should know

| Algorithm | Idea | Time (worst) | Space | Stable |
| --- | --- | --- | --- | --- |
| Bubble | Swap neighbours that are in the wrong order, again and again | O(n squared) | O(1) | Yes |
| Selection | Find the smallest, put it first, repeat | O(n squared) | O(1) | No |
| Insertion | Grow a sorted part, insert each new item into place | O(n squared) | O(1) | Yes |
| Merge | Split in half, sort each, merge | O(n log n) | O(n) | Yes |
| Quick | Pick a pivot, put smaller left and bigger right, repeat | O(n squared), average O(n log n) | O(log n) | No |
| Counting | Count how many of each value, then rebuild | O(n + range) | O(range) | Yes |

<b>Stable</b> means equal items keep their original order. This matters when sorting by one field after another.

## The three simple ones (O(n squared))

You will not use these in production, but they are the clearest way to see sorting at work. Step through each in the in-depth visuals: [bubble](/deep-dive/bubble-sort), [selection](/deep-dive/selection-sort), [insertion](/deep-dive/insertion-sort).

```js
function insertionSort(numbers) {
  for (let i = 1; i < numbers.length; i++) {
    const current = numbers[i];
    let j = i - 1;
    while (j >= 0 && numbers[j] > current) {
      numbers[j + 1] = numbers[j];     // shift bigger items right
      j--;
    }
    numbers[j + 1] = current;          // drop the item into the gap
  }
  return numbers;
}

console.log(insertionSort([5, 2, 4, 6, 1, 3]));   // [1,2,3,4,5,6]
```

Insertion sort is genuinely useful when data is <b>almost sorted</b>: it is nearly O(n) then. That is why real sorting libraries use it for tiny pieces.

## Merge sort: divide and conquer

Split the array in half. Sort each half (by the same method, recursively). Then merge the two sorted halves by repeatedly taking the smaller front item. See it in the [merge-sort in-depth visual](/deep-dive/merge-sort).

```js
function mergeSort(numbers) {
  if (numbers.length <= 1) return numbers;                 // base case
  const middle = Math.floor(numbers.length / 2);
  const left = mergeSort(numbers.slice(0, middle));
  const right = mergeSort(numbers.slice(middle));
  return merge(left, right);
}

function merge(left, right) {
  const result = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);       // <= keeps it stable
    else result.push(right[j++]);
  }
  while (i < left.length) result.push(left[i++]);
  while (j < right.length) result.push(right[j++]);
  return result;
}

console.log(mergeSort([38, 27, 43, 3, 9, 82, 10]));   // [3,9,10,27,38,43,82]
```

Why O(n log n)? Halving gives log n levels. At every level, merging touches all n items. So n times log n. The cost is O(n) extra space for the merge.

Merge sort is the sort of choice for <b>linked lists</b> and for data too big for memory, because merging only reads items one after another.

## Quick sort: pivot and partition

Pick a pivot. Rearrange so everything smaller is on the left and everything bigger is on the right. The pivot is now in its final place. Repeat on each side. See the [quick-sort in-depth visual](/deep-dive/quick-sort).

```js
function quickSort(numbers, low = 0, high = numbers.length - 1) {
  if (low >= high) return numbers;
  const pivotIndex = partition(numbers, low, high);
  quickSort(numbers, low, pivotIndex - 1);
  quickSort(numbers, pivotIndex + 1, high);
  return numbers;
}

function partition(numbers, low, high) {
  // random pivot avoids the worst case on already sorted input
  const random = low + Math.floor(Math.random() * (high - low + 1));
  [numbers[random], numbers[high]] = [numbers[high], numbers[random]];
  const pivot = numbers[high];
  let boundary = low;                          // everything before it is smaller
  for (let i = low; i < high; i++) {
    if (numbers[i] < pivot) {
      [numbers[i], numbers[boundary]] = [numbers[boundary], numbers[i]];
      boundary++;
    }
  }
  [numbers[boundary], numbers[high]] = [numbers[high], numbers[boundary]];
  return boundary;
}

console.log(quickSort([10, 7, 8, 9, 1, 5]));   // [1,5,7,8,9,10]
```

On average the pivot splits the array roughly in half, giving O(n log n). If the pivot is always the smallest or largest (for example the first item of an already sorted array), you get O(n squared). A random pivot makes that very unlikely. Quick sort sorts in place, which is why it is usually the fastest in practice.

## Counting sort: when the range is small

If values are integers in a small range (ages 0 to 120, letters, exam marks 0 to 100), skip comparisons. Count how many of each value there are, then write them out. See [counting-sort](/deep-dive/counting-sort).

```js
function countingSort(numbers, maxValue) {
  const counts = new Array(maxValue + 1).fill(0);
  for (const value of numbers) counts[value]++;
  const result = [];
  for (let value = 0; value <= maxValue; value++) {
    for (let c = 0; c < counts[value]; c++) result.push(value);
  }
  return result;
}

console.log(countingSort([4, 2, 2, 8, 3, 3, 1], 8));   // [1,2,2,3,3,4,8]
```

O(n + range). Fast, but wasteful if the range is huge (a few numbers up to a billion).

<details>
<summary>Same in Java: merge two sorted arrays (the heart of merge sort)</summary>

```java
int[] merge(int[] left, int[] right) {
    int[] result = new int[left.length + right.length];
    int i = 0, j = 0, k = 0;
    while (i < left.length && j < right.length) {
        result[k++] = left[i] <= right[j] ? left[i++] : right[j++];
    }
    while (i < left.length) result[k++] = left[i++];
    while (j < right.length) result[k++] = right[j++];
    return result;
}
```
</details>

## Sorting as a trick

Often the best first move is simply: <b>sort, then the problem gets easy</b>.

| Problem | After sorting |
| --- | --- |
| Duplicates exist? | Equal items are neighbours |
| Pair with a sum | Two pointers |
| Merge overlapping intervals | Overlaps are neighbours |
| Closest pair | The answer is among neighbours |
| Anagram groups | Sorted letters form a key |
| Largest number from digits (LeetCode 179) | Custom comparator |

The cost is O(n log n). If your target is O(n) it does not fit, but for most medium problems it is welcome.

### Custom comparators

```js
// Largest number: join numbers to make the biggest result (LeetCode 179)
function largestNumber(numbers) {
  const parts = numbers.map(String);
  parts.sort((a, b) => (b + a).localeCompare(a + b));   // which order makes the bigger text?
  const result = parts.join("");
  return result[0] === "0" ? "0" : result;
}

console.log(largestNumber([3, 30, 34, 5, 9]));   // "9534330"
```

## Quickselect: the k-th largest without a full sort

To find the k-th largest, you do not need everything sorted. Use the partition step from quick sort and only follow the side that contains the position you want. On average O(n).

```js
function findKthLargest(numbers, k) {
  const target = numbers.length - k;           // index in sorted ascending order
  let low = 0;
  let high = numbers.length - 1;
  while (low <= high) {
    const pivotIndex = partition(numbers, low, high);
    if (pivotIndex === target) return numbers[pivotIndex];
    if (pivotIndex < target) low = pivotIndex + 1;
    else high = pivotIndex - 1;
  }
}

console.log(findKthLargest([3, 2, 1, 5, 6, 4], 2));   // 5
```

(Uses the `partition` function from above.) The heaps lesson shows a simpler O(n log k) way.

## Dry run: insertion sort on [5, 2, 4]

| i | current | Array during | Array after |
| --- | --- | --- | --- |
| 1 | 2 | 5 shifts right | [2, 5, 4] |
| 2 | 4 | 5 shifts right, 2 stays | [2, 4, 5] |

## How to spot it

- "Sort", "order", "rank", or "closest".
- A problem where neighbours in sorted order are the interesting pairs.
- A promise that values are in a tiny range (counting sort).
- "K-th largest" (quickselect or heap).
- A question about stability: "keep original order for ties".

## Mistakes people make

- Calling `sort()` on numbers without a comparator.
- Sorting the original when you must keep it. Copy first.
- Picking the first item as the quick sort pivot on sorted data.
- Using `<` instead of `<=` in merge, which breaks stability.
- Forgetting that `sort` costs O(n log n) when claiming an O(n) solution.

## Complexity

- Simple sorts: O(n squared) time, O(1) space.
- Merge sort: O(n log n) always, O(n) space.
- Quick sort: O(n log n) average, O(n squared) worst, O(log n) stack space.
- Counting sort: O(n + range).
- JavaScript's built-in `sort`: O(n log n) (a stable merge/insertion hybrid in modern engines).

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 912 | Sort an Array | Medium | Write merge or quick sort |
| 75 | Sort Colors | Medium | Partition |
| 179 | Largest Number | Medium | Custom comparator |
| 215 | Kth Largest Element in an Array | Medium | Quickselect or heap |
| 148 | Sort List | Medium | Merge sort on a linked list |
| 853 | Car Fleet | Medium | Sort, then a stack |
| 1365 | How Many Numbers Are Smaller Than the Current Number | Easy | Counting sort idea |
| 451 | Sort Characters By Frequency | Medium | Count, then sort by count |

## Explain it back

<details>
<summary>1. Why is merge sort O(n log n)?</summary>

Halving the array gives about log n levels, and merging at each level touches all n items.
</details>

<details>
<summary>2. When does quick sort go to O(n squared)?</summary>

When the pivot is repeatedly the smallest or largest item, for example the first item of already sorted input. Random pivots avoid it.
</details>

<details>
<summary>3. What does "stable" mean and when does it matter?</summary>

Equal items keep their original order. It matters when sorting by a second field after a first one, such as sorting students by marks after sorting by name.
</details>

<details>
<summary>4. When is counting sort a good idea?</summary>

When the values are integers in a small range, because it avoids comparisons and runs in O(n + range).
</details>

<details>
<summary>5. Name three problems that become easy after sorting.</summary>

Finding duplicates, merging intervals, and finding a pair with a given sum with two pointers.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Stable | Ties keep their original order |
| In place | O(1) extra memory |
| Divide and conquer | Split, solve halves, combine |
| Pivot | The item that partitions the array |
| Partition | Smaller left, bigger right |
| Merge | Combine two sorted lists |
| Comparator | `(a, b) => negative, 0, positive` |
| Quickselect | Partition and follow one side only |
| Time floor | O(n log n) for comparison sorts |

Next: <b>Binary search</b>, the fastest way to find something in sorted data.
