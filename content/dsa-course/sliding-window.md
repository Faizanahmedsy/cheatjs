<callout icon="" color="blue_bg">
<b>In one line.</b> A sliding window is a stretch of the array you keep as you move along it, adding the new item on the right and removing the old one on the left, so you never recompute the whole stretch.
</callout>

## The problem

Billu Class records how many students were online each minute. The manager asks: "Which 60 consecutive minutes had the most students online in total?"

Adding up 60 numbers for every starting minute is slow. But moving from minutes 0 to 59 to minutes 1 to 60 only changes two numbers: one leaves and one enters. A sliding window uses exactly that.

## The slow way first

```js
function bestWindowSlow(numbers, k) {
  let best = -Infinity;
  for (let start = 0; start + k <= numbers.length; start++) {
    let sum = 0;
    for (let i = start; i < start + k; i++) sum += numbers[i];   // recompute
    best = Math.max(best, sum);
  }
  return best;
}
```

O(n times k). With n = 100,000 and k = 50,000 that is billions of additions.

## The idea

Keep a running total of the window. When the window moves one step right, add the new item and subtract the item that fell off the left. Each item enters once and leaves once, so the whole job is O(n). See it in the [sliding-window in-depth visual](/deep-dive/sliding-window).

There are two kinds:

| Kind | Window size | Question | Example |
| --- | --- | --- | --- |
| Fixed | Always k | Best or average of every k items | Max sum of k numbers |
| Variable | Grows and shrinks | Longest or shortest stretch that meets a rule | Longest substring without repeats |

## Template 1: fixed size window

```js
function maxSumOfSize(numbers, k) {
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += numbers[i];   // first window
  let best = windowSum;
  for (let right = k; right < numbers.length; right++) {
    windowSum += numbers[right];          // new item enters
    windowSum -= numbers[right - k];      // old item leaves
    best = Math.max(best, windowSum);
  }
  return best;
}

console.log(maxSumOfSize([2, 1, 5, 1, 3, 2], 3));   // 9  (5 + 1 + 3)
```

## Template 2: variable size window (expand, then shrink)

This is the template to memorise. The right edge always moves forward to take in a new item. Then, while the window breaks the rule, the left edge moves forward to repair it.

```js
function longestWindow(items) {
  let left = 0;
  let best = 0;
  // state: whatever the rule needs (a Set, a count Map, a sum)
  for (let right = 0; right < items.length; right++) {
    // 1. add items[right] to the state

    while (/* window breaks the rule */ false) {
      // 2. remove items[left] from the state
      left++;
    }

    best = Math.max(best, right - left + 1);   // 3. window is valid: record its size
  }
  return best;
}
```

### Longest substring without repeating characters (LeetCode 3)

The rule: no letter appears twice. The state: a Set of letters in the window.

```js
function lengthOfLongestSubstring(text) {
  const inWindow = new Set();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    while (inWindow.has(text[right])) {      // duplicate: shrink from the left
      inWindow.delete(text[left]);
      left++;
    }
    inWindow.add(text[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}

console.log(lengthOfLongestSubstring("abcabcbb"));   // 3  ("abc")
```

### Minimum size subarray with sum at least target (LeetCode 209)

Now we want the <i>shortest</i> window, so we record the size while the window is valid, then shrink.

```js
function minSubArrayLen(target, numbers) {
  let left = 0;
  let sum = 0;
  let best = Infinity;
  for (let right = 0; right < numbers.length; right++) {
    sum += numbers[right];
    while (sum >= target) {                       // valid: try to make it smaller
      best = Math.min(best, right - left + 1);
      sum -= numbers[left];
      left++;
    }
  }
  return best === Infinity ? 0 : best;
}

console.log(minSubArrayLen(7, [2, 3, 1, 2, 4, 3]));   // 2  ([4, 3])
```

The difference between "longest" and "shortest" is where you record the answer: <b>longest</b> after the loop repairs the window; <b>shortest</b> inside the shrinking loop.

### Longest repeating character replacement (LeetCode 424)

You may change at most k letters. A window is valid if its length minus the count of its most common letter is at most k (the rest are the letters to change).

```js
function characterReplacement(text, k) {
  const counts = new Array(26).fill(0);
  let left = 0;
  let mostCommon = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    const index = text.charCodeAt(right) - 65;       // 'A' is 65
    counts[index]++;
    mostCommon = Math.max(mostCommon, counts[index]);
    while (right - left + 1 - mostCommon > k) {
      counts[text.charCodeAt(left) - 65]--;
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}

console.log(characterReplacement("AABABBA", 1));   // 4
```

### Minimum window substring (LeetCode 76, hard)

Smallest window of `text` that contains all letters of `need`. Track how many required letters are still missing.

```js
function minWindow(text, need) {
  const required = new Map();
  for (const ch of need) required.set(ch, (required.get(ch) ?? 0) + 1);
  let missing = need.length;
  let left = 0;
  let bestStart = 0;
  let bestLength = Infinity;
  for (let right = 0; right < text.length; right++) {
    const ch = text[right];
    if (required.has(ch)) {
      if (required.get(ch) > 0) missing--;
      required.set(ch, required.get(ch) - 1);
    }
    while (missing === 0) {                          // window has everything
      if (right - left + 1 < bestLength) {
        bestLength = right - left + 1;
        bestStart = left;
      }
      const out = text[left];
      if (required.has(out)) {
        required.set(out, required.get(out) + 1);
        if (required.get(out) > 0) missing++;
      }
      left++;
    }
  }
  return bestLength === Infinity ? "" : text.substr(bestStart, bestLength);
}

console.log(minWindow("ADOBECODEBANC", "ABC"));   // "BANC"
```

<details>
<summary>Same in Java: longest substring without repeats</summary>

```java
public int lengthOfLongestSubstring(String s) {
    Set<Character> inWindow = new HashSet<>();
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        while (inWindow.contains(s.charAt(right))) {
            inWindow.remove(s.charAt(left++));
        }
        inWindow.add(s.charAt(right));
        best = Math.max(best, right - left + 1);
    }
    return best;
}
```
</details>

## Dry run: lengthOfLongestSubstring("abcabcbb")

| right | Letter | Window after | Action | Best |
| --- | --- | --- | --- | --- |
| 0 | a | a | add | 1 |
| 1 | b | ab | add | 2 |
| 2 | c | abc | add | 3 |
| 3 | a | bca | a repeats: remove a, left = 1, add a | 3 |
| 4 | b | cab | b repeats: remove b, left = 2, add b | 3 |
| 5 | c | abc | c repeats: remove c, left = 3, add c | 3 |
| 6 | b | cb | b repeats: remove a and b, left = 5, add b | 3 |
| 7 | b | b | b repeats: remove c and b, left = 7, add b | 3 |

Try it on the [Visual Lab](/visualizer) to see the window move.

## How to spot it

- "Contiguous" subarray or substring (items must be next to each other).
- "Longest", "shortest", "maximum", "minimum" of a stretch with a condition.
- "At most k distinct" or "at most k changes".
- "Every window of size k".
- All values are non-negative, or the condition gets worse as the window grows.

## When it does NOT work

Sliding windows need the rule to be <b>monotonic</b>: if a window is invalid, adding more items cannot fix it, and if valid, removing items from the left keeps decisions simple.

With <b>negative numbers</b>, "sum at least target" is no longer monotonic: adding an item may lower the sum. Use prefix sums with a hash map instead (next lesson).

## Variations

- <b>Window with a Map of counts</b>: anagrams in a string (LeetCode 438, 567).
- <b>Window plus deque</b>: maximum of every window (LeetCode 239). See the [sliding-window-maximum in-depth visual](/deep-dive/sliding-window-maximum) and the queues lesson.
- <b>Binary array flips</b>: max consecutive ones with at most k zeros (LeetCode 1004).
- <b>Exactly k</b>: compute "at most k" minus "at most k minus 1".

## Mistakes people make

- Writing `if` instead of `while` for the shrinking step, so the window stays invalid.
- Forgetting to remove `items[left]` from the state before moving `left`.
- Window length formula: it is `right - left + 1`, not `right - left`.
- Recording the answer at the wrong place for shortest vs longest.
- Using it with negative numbers and sum conditions.

## Complexity

Time is O(n): `right` moves n times and `left` moves at most n times in total. Space is O(1) for sums and counters, O(k) or O(alphabet) if you store a Set or Map.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 643 | Maximum Average Subarray I | Easy | Fixed window |
| 3 | Longest Substring Without Repeating Characters | Medium | Variable window with a Set |
| 424 | Longest Repeating Character Replacement | Medium | Window with a count rule |
| 567 | Permutation in String | Medium | Fixed window with counts |
| 209 | Minimum Size Subarray Sum | Medium | Shortest valid window |
| 1004 | Max Consecutive Ones III | Medium | At most k flips |
| 76 | Minimum Window Substring | Hard | Missing counter |
| 239 | Sliding Window Maximum | Hard | Window with a deque |

## Explain it back

<details>
<summary>1. Why is a sliding window O(n)?</summary>

The right edge moves n times and the left edge only moves forward, so each item enters and leaves the window once.
</details>

<details>
<summary>2. What is the difference between a fixed and a variable window?</summary>

A fixed window always has size k. A variable window grows when valid and shrinks when the rule breaks.
</details>

<details>
<summary>3. Where do you record the answer for "longest" vs "shortest"?</summary>

Longest: after shrinking, when the window is valid. Shortest: inside the shrinking loop, while the window is still valid.
</details>

<details>
<summary>4. Why does a sum window fail with negative numbers?</summary>

Adding an item can lower the sum, so growing or shrinking the window no longer moves the sum in one direction. Use prefix sums instead.
</details>

<details>
<summary>5. What goes in the "state" of the window?</summary>

Whatever is needed to test the rule quickly: a running sum, a Set of letters, or a Map of counts.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Window | The stretch from `left` to `right` |
| Expand | Move `right` to take a new item in |
| Shrink | Move `left` to throw an old item out |
| Fixed window | Size k, add one and drop one |
| Variable window | Grow until broken, shrink until valid |
| State | Sum, Set or count Map for the window |
| Length | `right - left + 1` |
| Monotonic rule | Needed for the window to work |
| Time | O(n) |

Next: <b>Prefix sums</b>, the tool for windows when negative numbers break the rules.
