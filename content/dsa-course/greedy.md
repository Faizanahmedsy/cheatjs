<callout icon="" color="blue_bg">
<b>In one line.</b> A greedy algorithm makes the best-looking choice at each step and never looks back; it is fast and simple, but correct only when you can argue that the local best choice is always safe.
</callout>

## The problem

A cashier must give change using the fewest notes. With notes of 100, 50, 20, 10, giving the largest note that fits each time works. With coins of 1, 3, 4 and an amount of 6, the largest-first rule gives 4+1+1 (three coins) when 3+3 (two coins) is better.

Greedy is perfect for the first problem and wrong for the second. The skill is knowing which kind you are facing, and being able to explain <i>why</i> the choice is safe.

## How to convince yourself a greedy is correct

The usual argument is the <b>exchange argument</b>, in plain words:

1. Imagine the best possible solution that does something else.
2. Show you can swap its first choice for the greedy choice without making it worse.
3. So some best solution always starts with the greedy choice. Repeat for the rest.

Example: scheduling the most meetings in one room. Pick the meeting that <b>ends first</b>. Any optimal plan that starts with a later-ending meeting can swap it for the earlier-ending one, because that frees at least as much time for the rest. Nothing is lost. See the picture:

<div class="billu-visual" data-name="greedy-intervals"></div>

In an interview, you do not need a formal proof. A short sentence of the form "choosing X first is safe because swapping it for any other choice cannot improve the result" shows you understand.

## Greedy or DP?

| | Greedy | DP |
| --- | --- | --- |
| Choice | One, never revisited | Try all, compare |
| Speed | Usually O(n) or O(n log n) | Polynomial, often more |
| Correct when | A local best choice is provably safe | Always, if the state is right |
| Tell-tale | Sorting plus one pass, or a heap | A table of answers |

If you cannot find a reason the greedy choice is safe, or a small counter-example breaks it, use DP.

## Interval scheduling

### Maximum meetings, fewest removals (LeetCode 435)

Sort by <b>end time</b>. Keep an interval if it starts at or after the last kept end. The count of removals is the total minus the kept ones. (Code in the Kadane and intervals lesson.)

### Minimum arrows to burst balloons (LeetCode 452)

Balloons are intervals on a line. An arrow at x bursts every balloon covering x. Sort by end; shoot at the end of the first balloon; skip all balloons that start before or at that point.

```js
function findMinArrowShots(points) {
  if (points.length === 0) return 0;
  points.sort((a, b) => a[1] - b[1]);
  let arrows = 1;
  let arrowAt = points[0][1];                       // shoot at the first balloon's right edge
  for (let i = 1; i < points.length; i++) {
    if (points[i][0] > arrowAt) {                   // not covered by the last arrow
      arrows++;
      arrowAt = points[i][1];
    }
  }
  return arrows;
}

console.log(findMinArrowShots([[10, 16], [2, 8], [1, 6], [7, 12]]));   // 2
```

## Jump Game (LeetCode 55)

Track the furthest index you can reach. If you ever stand at an index beyond it, you are stuck. (Full code in the 1D DP lesson.) The greedy choice: you never need to remember <i>how</i> you got there, only how far you can get.

## Gas Station (LeetCode 134)

Gas stations in a circle, each with some gas and a cost to reach the next. Find a start from which you can complete the circle.

Two facts make greedy work: if the total gas is less than the total cost, it is impossible. Otherwise, whenever your tank goes negative from a start, <i>none</i> of the stations between that start and the failure point can be a valid start, so try the next station after the failure.

```js
function canCompleteCircuit(gas, cost) {
  let totalGain = 0;                   // overall surplus
  let tank = 0;                        // gas in the tank from the current start
  let start = 0;
  for (let i = 0; i < gas.length; i++) {
    const gain = gas[i] - cost[i];
    totalGain += gain;
    tank += gain;
    if (tank < 0) {                    // cannot get past station i from this start
      start = i + 1;                   // try the next station
      tank = 0;
    }
  }
  return totalGain >= 0 ? start : -1;
}

console.log(canCompleteCircuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]));   // 3
```

## Partition Labels (LeetCode 763)

Split a string so each letter appears in at most one part, with as many parts as possible. For each letter, record its last position. Walk through; extend the current part to cover the last occurrence of every letter seen. When you reach the end of that range, cut.

```js
function partitionLabels(text) {
  const lastIndex = {};
  for (let i = 0; i < text.length; i++) lastIndex[text[i]] = i;
  const sizes = [];
  let partStart = 0;
  let partEnd = 0;
  for (let i = 0; i < text.length; i++) {
    partEnd = Math.max(partEnd, lastIndex[text[i]]);       // stretch to cover this letter
    if (i === partEnd) {                                    // no letter reaches beyond here
      sizes.push(partEnd - partStart + 1);
      partStart = i + 1;
    }
  }
  return sizes;
}

console.log(partitionLabels("ababcbacadefegdehijhklij"));   // [9, 7, 8]
```

## Task Scheduler (LeetCode 621)

Tasks labelled by letter; the same letter needs `n` idle slots between runs. Find the least total time. The most frequent task creates the main frame. If it appears `maxCount` times, there are `maxCount - 1` gaps of length `n + 1`, and each of the tasks that tie for the maximum adds one slot at the end.

```js
function leastInterval(tasks, n) {
  const counts = new Array(26).fill(0);
  for (const task of tasks) counts[task.charCodeAt(0) - 65]++;
  const maxCount = Math.max(...counts);
  const tied = counts.filter((c) => c === maxCount).length;
  const frame = (maxCount - 1) * (n + 1) + tied;
  return Math.max(tasks.length, frame);                 // enough tasks fill the gaps: no idle time
}

console.log(leastInterval(["A", "A", "A", "B", "B", "B"], 2));   // 8
```

A heap-based simulation also works and generalises better (Reorganize String is the same idea).

## Hand of Straights (LeetCode 846)

Can cards be grouped into hands of `groupSize` consecutive numbers? Always start a group from the smallest remaining card, since it cannot be the middle of any group.

```js
function isNStraightHand(hand, groupSize) {
  if (hand.length % groupSize !== 0) return false;
  const counts = new Map();
  for (const card of hand) counts.set(card, (counts.get(card) ?? 0) + 1);
  const sorted = [...counts.keys()].sort((a, b) => a - b);
  for (const start of sorted) {
    const need = counts.get(start);
    if (need === 0) continue;
    for (let card = start; card < start + groupSize; card++) {
      if ((counts.get(card) ?? 0) < need) return false;
      counts.set(card, counts.get(card) - need);
    }
  }
  return true;
}

console.log(isNStraightHand([1, 2, 3, 6, 2, 3, 4, 7, 8], 3));   // true
```

## Merge Triplets to Form Target (LeetCode 1899)

Only triplets that never exceed the target in any position are useful. Collect the best you can reach in each position from those. If together they equal the target, true.

```js
function mergeTriplets(triplets, target) {
  const reached = [false, false, false];
  for (const triplet of triplets) {
    if (triplet[0] > target[0] || triplet[1] > target[1] || triplet[2] > target[2]) continue;
    for (let i = 0; i < 3; i++) if (triplet[i] === target[i]) reached[i] = true;
  }
  return reached.every(Boolean);
}
```

## Candy, assign cookies, and other sorting greedies

Many easy greedy problems follow the same shape: <b>sort, then match</b>.

- Assign Cookies (455): sort children and cookies, give the smallest cookie that satisfies each child.
- Boats to Save People (881): sort, pair the heaviest with the lightest that fits.
- Two City Scheduling (1029): sort by the cost difference.

```js
function assignCookies(greed, sizes) {
  greed.sort((a, b) => a - b);
  sizes.sort((a, b) => a - b);
  let child = 0;
  for (const size of sizes) {
    if (child < greed.length && size >= greed[child]) child++;     // this cookie satisfies the child
  }
  return child;
}

console.log(assignCookies([1, 2, 3], [1, 1]));   // 1
```

## When greedy fails: counter-examples to remember

| Idea | Counter-example |
| --- | --- |
| Largest coin first | Coins 1, 3, 4 for amount 6 |
| Take the highest value item | Knapsack with weights 10 (value 60), 20 (100), 30 (120), capacity 50 |
| Earliest start time for most meetings | One long meeting starting first blocks many short ones |
| Shortest path by always taking the cheapest next edge | A cheap first edge can lead to expensive ones (Dijkstra repairs this) |

Keep one counter-example in your head for each wrong idea; it is the fastest way to reject a greedy that sounds right.

## Dry run: findMinArrowShots([[10,16],[2,8],[1,6],[7,12]])

| Sorted by end | Start vs arrow | Action | Arrows |
| --- | --- | --- | --- |
| [1,6] | first | shoot at 6 | 1 |
| [2,8] | 2 <= 6 | covered | 1 |
| [7,12] | 7 > 6 | shoot at 12 | 2 |
| [10,16] | 10 <= 12 | covered | 2 |

## How to spot it

- "Minimum number of ..." or "maximum number of ..." with intervals, sorted data or simple rules.
- You can sort, then make one pass.
- A heap that always gives "the best next item".
- A feeling that "obviously take the best one", checked by a failing counter-example.

## Variations

- <b>Greedy with a heap</b>: Task Scheduler, Reorganize String, IPO.
- <b>Two-pass greedy</b>: Candy (120): left to right, then right to left.
- <b>Greedy on strings</b>: Remove K Digits (402) with a monotonic stack; Largest Number.
- <b>Greedy on a number line</b>: Minimum arrows, Non-overlapping Intervals.

## Mistakes people make

- Trusting a greedy because it passes the examples. Try to break it.
- Sorting by the wrong key (start vs end).
- Choosing greedily when the problem needs DP (coin change, knapsack).
- Forgetting the sort cost when claiming O(n).
- Not handling ties.

## Complexity

Usually O(n log n) for the sort, followed by an O(n) pass. Some are O(n) with no sort (Jump Game, Gas Station, Partition Labels).

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 455 | Assign Cookies | Easy | Sort and match |
| 55 | Jump Game | Medium | Furthest reach |
| 45 | Jump Game II | Medium | Level-by-level reach |
| 134 | Gas Station | Medium | Reset the start on a failure |
| 763 | Partition Labels | Medium | Last occurrence |
| 435 | Non-overlapping Intervals | Medium | Sort by end |
| 452 | Minimum Number of Arrows to Burst Balloons | Medium | Sort by end |
| 621 | Task Scheduler | Medium | Frame of the most frequent task |
| 846 | Hand of Straights | Medium | Start at the smallest |
| 1899 | Merge Triplets to Form Target Triplet | Medium | Filter, then check |

## Explain it back

<details>
<summary>1. What is the exchange argument in simple words?</summary>

Show that any best solution can swap its first choice for the greedy choice without getting worse, so a best solution always exists that begins with the greedy choice.
</details>

<details>
<summary>2. Why does sorting by end time work for meeting selection?</summary>

The meeting that ends first leaves the most time for the remaining ones, and swapping any other first meeting for it never reduces the count.
</details>

<details>
<summary>3. How do you quickly test a greedy idea?</summary>

Look for a small counter-example, such as coins 1, 3, 4 with amount 6, where the local best choice leads to a worse total.
</details>

<details>
<summary>4. When should you pick DP over greedy?</summary>

When local choices can be wrong, so you need to compare several options at each step, as in coin change with arbitrary coins or knapsack.
</details>

<details>
<summary>5. What is the greedy rule in Gas Station?</summary>

If the tank goes negative starting from some station, no station before the failure can work, so restart from the one after it. If total gas is at least total cost, that start is valid.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Greedy | Best local choice, never revisit |
| Exchange argument | Swap into the greedy choice, no loss |
| Sort by end | For interval scheduling |
| Sort and match | Pair the smallest with the smallest that fits |
| Furthest reach | Jump games |
| Reset on failure | Gas station |
| Counter-example | The quickest way to kill a wrong greedy |
| Greedy vs DP | One choice vs try all |
| Time | O(n log n) usually |

Next: <b>Bits and maths</b>, a toolbox of small tricks.
