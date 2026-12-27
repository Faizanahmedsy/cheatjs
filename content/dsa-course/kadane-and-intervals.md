<callout icon="" color="blue_bg">
<b>In one line.</b> Kadane's algorithm finds the best stretch of an array in one pass by deciding at each item whether to extend the current stretch or start fresh, and interval problems start by sorting by start time.
</callout>

## The problem

Billu Class tracks daily profit, some days positive and some negative. "Which run of consecutive days made the most profit?"

Checking every start and end is O(n squared). There is a clean one-pass answer, and the same "sort, then sweep" thinking solves meeting-room and calendar questions.

## Part A: maximum subarray (Kadane)

### The slow way first

```js
function maxSubarraySlow(numbers) {
  let best = -Infinity;
  for (let start = 0; start < numbers.length; start++) {
    let sum = 0;
    for (let end = start; end < numbers.length; end++) {
      sum += numbers[end];
      best = Math.max(best, sum);
    }
  }
  return best;
}
```

O(n squared).

### The idea

Walk through the array. At each item, you carry the best sum of a subarray <i>ending here</i>. You have two choices:

- Extend: add this item to the stretch you were carrying.
- Restart: throw away what you carried and begin again at this item.

If what you carried is negative, it can only hurt, so restart. Formula: <b>endingHere = max(item, endingHere + item)</b>. The best answer is the largest `endingHere` ever seen. Step through it in the [kadane in-depth visual](/deep-dive/kadane).

```js
function maxSubarray(numbers) {
  let endingHere = numbers[0];
  let best = numbers[0];
  for (let i = 1; i < numbers.length; i++) {
    endingHere = Math.max(numbers[i], endingHere + numbers[i]);   // extend or restart
    best = Math.max(best, endingHere);
  }
  return best;
}

console.log(maxSubarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));   // 6  ([4, -1, 2, 1])
```

O(n) time, O(1) space.

### Dry run

| Item | endingHere | best | Decision |
| --- | --- | --- | --- |
| -2 | -2 | -2 | start |
| 1 | 1 | 1 | restart (1 > -2 + 1) |
| -3 | -2 | 1 | extend |
| 4 | 4 | 4 | restart |
| -1 | 3 | 4 | extend |
| 2 | 5 | 5 | extend |
| 1 | 6 | 6 | extend |
| -5 | 1 | 6 | extend |
| 4 | 5 | 6 | extend |

Start with `numbers[0]`, not 0, so an all-negative array returns its largest (least bad) item.

### Maximum product subarray (LeetCode 152)

A negative times a negative becomes positive, so track both the biggest and the smallest product ending here.

```js
function maxProduct(numbers) {
  let biggest = numbers[0];
  let smallest = numbers[0];
  let best = numbers[0];
  for (let i = 1; i < numbers.length; i++) {
    const value = numbers[i];
    const options = [value, biggest * value, smallest * value];
    biggest = Math.max(...options);
    smallest = Math.min(...options);
    best = Math.max(best, biggest);
  }
  return best;
}

console.log(maxProduct([2, 3, -2, 4]));   // 6
```

## Part B: intervals

An interval is a pair `[start, end]`, such as a meeting from 9 to 10. Interval problems almost always begin the same way: <b>sort by start time</b>. After sorting, overlapping intervals sit next to each other.

Two intervals `[a, b]` and `[c, d]` (with a before c) overlap when `c <= b`.

### Merge intervals (LeetCode 56)

```js
function mergeIntervals(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);                 // by start
  const merged = [intervals[0]];
  for (let i = 1; i < intervals.length; i++) {
    const last = merged[merged.length - 1];
    const [start, end] = intervals[i];
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);                  // overlap: stretch the last one
    } else {
      merged.push([start, end]);                         // gap: start a new one
    }
  }
  return merged;
}

console.log(mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]]));
// [[1,6],[8,10],[15,18]]
```

Use `Math.max` for the end: `[1, 10]` followed by `[2, 3]` must stay `[1, 10]`. The [merge-intervals in-depth visual](/deep-dive/merge-intervals) shows the sweep.

### Insert interval (LeetCode 57)

Given sorted, non-overlapping intervals, add one more. Three phases: copy everything that ends before the new one, merge everything that overlaps it, copy the rest.

```js
function insertInterval(intervals, newInterval) {
  const result = [];
  let i = 0;
  while (i < intervals.length && intervals[i][1] < newInterval[0]) {
    result.push(intervals[i++]);                         // entirely before
  }
  while (i < intervals.length && intervals[i][0] <= newInterval[1]) {
    newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
    newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
    i++;                                                 // overlapping: absorb
  }
  result.push(newInterval);
  while (i < intervals.length) result.push(intervals[i++]);   // entirely after
  return result;
}

console.log(insertInterval([[1, 3], [6, 9]], [2, 5]));   // [[1,5],[6,9]]
```

### Meeting rooms II: how many rooms? (LeetCode 253, premium)

Count the most meetings happening at once. Split starts and ends into two sorted lists. Walk through time: a start adds one room, an end frees one.

```js
function minMeetingRooms(intervals) {
  const starts = intervals.map((x) => x[0]).sort((a, b) => a - b);
  const ends = intervals.map((x) => x[1]).sort((a, b) => a - b);
  let rooms = 0;
  let best = 0;
  let endPointer = 0;
  for (let i = 0; i < starts.length; i++) {
    if (starts[i] < ends[endPointer]) {
      rooms++;                                           // a meeting starts before any end
    } else {
      endPointer++;                                      // a room was freed: reuse it
    }
    best = Math.max(best, rooms);
  }
  return best;
}

console.log(minMeetingRooms([[0, 30], [5, 10], [15, 20]]));   // 2
```

This idea is called a <b>sweep line</b>. Imagine a vertical line moving across time, counting the open intervals. A free version of this problem: Car Pooling (LeetCode 1094) or the "Non-overlapping Intervals" problem below.

### Non-overlapping intervals (LeetCode 435)

Fewest intervals to remove so the rest do not overlap. This is the greedy "keep the one that ends first" idea. Sort by <b>end</b>, keep an interval if it starts after the last kept one ended.

```js
function eraseOverlapIntervals(intervals) {
  intervals.sort((a, b) => a[1] - b[1]);                 // by end time
  let kept = 0;
  let lastEnd = -Infinity;
  for (const [start, end] of intervals) {
    if (start >= lastEnd) {
      kept++;
      lastEnd = end;
    }
  }
  return intervals.length - kept;
}

console.log(eraseOverlapIntervals([[1, 2], [2, 3], [3, 4], [1, 3]]));   // 1
```

The greedy lesson (7.1) explains why ending first is the safe choice.

### Can one person attend all meetings? (LeetCode 252, premium)

Sort by start. If any meeting starts before the previous ended, return false.

```js
function canAttendAll(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < intervals.length; i++) {
    if (intervals[i][0] < intervals[i - 1][1]) return false;
  }
  return true;
}
```

## Interval cheat sheet

| Question | Sort by | Then |
| --- | --- | --- |
| Merge overlapping | start | Extend the last interval's end |
| Insert one | already sorted | Before, merge, after |
| How many at once | starts and ends separately | Sweep with a counter |
| Fewest removals | end | Keep if it starts after the last end |
| Any two overlap? | start | Compare each with the previous |
| Intersection of two lists | already sorted | Two pointers (LeetCode 986) |

## How to spot it

- "Maximum sum of a contiguous subarray" means Kadane.
- "Best run", "best consecutive stretch", negative numbers allowed.
- Pairs like `[start, end]`, meetings, bookings, ranges, calendars.
- "Merge", "overlap", "minimum rooms", "fewest to remove".

## Variations

- <b>Circular array max subarray</b>: the answer is either normal Kadane or the total minus the minimum subarray (LeetCode 918).
- <b>Return the subarray</b>, not the sum: remember where `endingHere` restarted.
- <b>Stock profit once</b>: Kadane on the daily price changes, or track the minimum price so far (LeetCode 121).
- <b>Max sum with at most one deletion</b>: keep two Kadane states.

## Mistakes people make

- Initialising `best = 0`, which breaks when all numbers are negative.
- In merge: forgetting the `Math.max` on the end.
- Sorting intervals by the wrong field for the problem.
- Using `<` vs `<=` for overlap. Ask: do `[1, 2]` and `[2, 3]` overlap? The problem statement decides.
- Modifying input intervals when the problem says not to.

## Complexity

- Kadane: O(n) time, O(1) space.
- Interval problems: O(n log n) because of sorting, then one O(n) sweep. Space O(n) for the output.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 53 | Maximum Subarray | Medium | Kadane |
| 152 | Maximum Product Subarray | Medium | Track the smallest too |
| 56 | Merge Intervals | Medium | Sort, extend |
| 57 | Insert Interval | Medium | Three phases |
| 435 | Non-overlapping Intervals | Medium | Greedy by end |
| 252 | Meeting Rooms (Premium) | Easy | Sort and compare |
| 253 | Meeting Rooms II (Premium) | Medium | Sweep line; free alternative: 1094 Car Pooling |
| 986 | Interval List Intersections | Medium | Two pointers on intervals |

## Explain it back

<details>
<summary>1. What are the two choices in Kadane's algorithm at each item?</summary>

Extend the best subarray ending at the previous item, or start a new subarray at this item. Take whichever sum is larger.
</details>

<details>
<summary>2. Why initialise `best` with `numbers[0]` and not 0?</summary>

If every number is negative, the answer is the largest negative number. Starting at 0 would wrongly return 0.
</details>

<details>
<summary>3. Why sort intervals by start before merging?</summary>

After sorting, any interval that overlaps the previous one is the very next one, so one pass is enough.
</details>

<details>
<summary>4. How does the sweep line count simultaneous meetings?</summary>

Sort starts and ends separately. A start adds one open meeting, an end removes one. The maximum open count is the number of rooms.
</details>

<details>
<summary>5. Why sort by end time for non-overlapping intervals?</summary>

Keeping the interval that ends first leaves the most room for the rest, which is the safe greedy choice.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Kadane | Extend or restart at every item |
| endingHere | Best sum of a subarray ending at this item |
| Interval | A `[start, end]` pair |
| Overlap | `next.start <= last.end` |
| Merge | Sort by start, stretch the last end |
| Sweep line | Move across time, count open intervals |
| Sort by end | For fewest removals and greedy scheduling |
| Time | O(n log n), dominated by sorting |

Next: <b>Sorting</b>, the algorithms behind that `sort` call and when sorting itself is the trick.
