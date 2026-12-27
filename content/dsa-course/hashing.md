<callout icon="" color="blue_bg">
<b>In one line.</b> A hash map finds a value by its key in about one step, which lets you replace a slow search inside a loop with a fast lookup, and turns many O(n squared) solutions into O(n).
</callout>

## The problem

Given a list of numbers and a target, find two numbers that add up to it. This is Two Sum, the most famous interview question.

The obvious way checks every pair. For 100,000 numbers that is 5 billion pairs and a Time Limit Exceeded. A hash map answers the question "have I seen the number I need?" in one step, so one pass is enough.

## The slow way first

```js
function twoSumSlow(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) return [i, j];
    }
  }
  return [];
}
```

Two nested loops, so O(n squared) time. The inner loop is just a search: "is `target - numbers[i]` somewhere in the array?" Searching an array is O(n). Searching a hash map is O(1).

## How a hash map works

A hash map has a row of buckets. To store a key:

1. A <b>hash function</b> turns the key into a number.
2. That number, taken modulo the number of buckets, picks a bucket.
3. The key and value go into that bucket.

To look the key up, repeat steps 1 and 2 and open that one bucket. You never scan the others. See it run in the [hash-map-internals in-depth visual](/deep-dive/hash-map-internals).

Two keys may land in the same bucket. That is a <b>collision</b>. The bucket then holds a short list, and the lookup checks that small list. As long as the map keeps buckets few per key (it grows when it gets crowded), lookups stay O(1) on average.

| Operation | Average | Worst case |
| --- | --- | --- |
| Insert | O(1) | O(n) if everything collides |
| Lookup | O(1) | O(n) |
| Delete | O(1) | O(n) |

The worst case is very rare with a good hash function. In interviews, say "O(1) on average".

## Map or Set

- A <b>Set</b> stores only keys. It answers "have I seen this?".
- A <b>Map</b> stores a value for each key. It answers "what do I know about this?".

## The idea

Before you reach for a nested loop, ask: <b>what am I searching for inside the inner loop?</b> If it is "this exact thing" (a value, a complement, a count), store what you have seen in a hash map and look it up instead.

## Pattern 1: seen before (Set)

Does any value appear twice? (LeetCode 217)

```js
function containsDuplicate(numbers) {
  const seen = new Set();
  for (const value of numbers) {
    if (seen.has(value)) return true;   // we have met it before
    seen.add(value);
  }
  return false;
}
```

## Pattern 2: complement lookup (Two Sum)

For each number, the partner is `target - number`. Check whether you already saw it.

```js
function twoSum(numbers, target) {
  const indexOf = new Map();                       // value -> index where we saw it
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i];
    if (indexOf.has(needed)) return [indexOf.get(needed), i];
    indexOf.set(numbers[i], i);                    // store after checking
  }
  return [];
}

console.log(twoSum([2, 7, 11, 15], 9));   // [0, 1]
```

Storing after the check means a number is never paired with itself. One pass: O(n) time, O(n) space. See it in the [two-sum in-depth visual](/deep-dive/two-sum-hash).

## Pattern 3: counting

How many times does each item appear? Then use the counts: top k frequent, first unique character, majority element.

```js
function frequencyMap(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return counts;
}
```

## Pattern 4: group by a key

Group words that are anagrams of each other. All anagrams share the same letters when sorted, so the sorted word is the group key. (LeetCode 49)

```js
function groupAnagrams(words) {
  const groups = new Map();
  for (const word of words) {
    const key = word.split("").sort().join("");     // "eat" -> "aet"
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}

console.log(groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"]));
```

The key is the idea. Any time items must be grouped, ask: what value is the same for items in one group? See the [group-anagrams in-depth visual](/deep-dive/group-anagrams).

## Pattern 5: remember an index or a position

"Longest consecutive sequence" (LeetCode 128): put every number in a Set. Only start counting from numbers that have no predecessor (`value - 1` is not in the Set), then walk up. Every number is visited at most twice, so it is O(n). See the [in-depth visual](/deep-dive/longest-consecutive-sequence).

```js
function longestConsecutive(numbers) {
  const all = new Set(numbers);
  let longest = 0;
  for (const value of all) {
    if (all.has(value - 1)) continue;        // not the start of a run
    let current = value;
    let length = 1;
    while (all.has(current + 1)) {
      current++;
      length++;
    }
    longest = Math.max(longest, length);
  }
  return longest;
}

console.log(longestConsecutive([100, 4, 200, 1, 3, 2]));   // 4
```

## Dry run: twoSum([2, 7, 11, 15], 9)

| i | numbers[i] | needed | In map? | Map after |
| --- | --- | --- | --- | --- |
| 0 | 2 | 7 | no | {2: 0} |
| 1 | 7 | 2 | yes, index 0 | return [0, 1] |

Watch Two Sum run line by line in the [Visual Lab](/visualizer).

## How to spot it

- "Find two items that..." with a target.
- "Does any value repeat?"
- "How many times does ... appear?"
- "Group items that ..."
- "Longest consecutive..." or anything where order does not matter but membership does.
- You catch yourself writing a loop inside a loop just to search.

## Variations

- <b>Two Sum on a sorted array</b>: use two pointers instead, with O(1) space (next lesson).
- <b>Subarray sum equals k</b>: store running sums in a Map (prefix sums lesson).
- <b>Design a structure</b>: Insert Delete GetRandom O(1) combines a Map and an array.
- <b>Custom keys</b>: for pairs use `` `${row},${col}` `` as a string key.

## Mistakes people make

- Putting a number in the map before checking, so it pairs with itself.
- Using an object as a key and expecting equal content to match.
- Using a Map when the array of 26 letters would do.
- Forgetting duplicates: `[3, 3]` with target 6 must work. The check-then-store order handles it.
- Using `[...groups]` instead of `[...groups.values()]`.
- Assuming order. A Set and Map in JavaScript keep insertion order, but the algorithm should not depend on it.

## Complexity

- Time: one pass with O(1) work per item, so O(n).
- Space: the map can hold up to n items, so O(n). That is the price paid for speed.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 217 | Contains Duplicate | Easy | Seen-before Set |
| 242 | Valid Anagram | Easy | Counting |
| 1 | Two Sum | Easy | Complement lookup |
| 49 | Group Anagrams | Medium | Group by key |
| 347 | Top K Frequent Elements | Medium | Counting, then a heap or buckets |
| 128 | Longest Consecutive Sequence | Medium | Set, start of a run |
| 380 | Insert Delete GetRandom O(1) | Medium | Map plus array design |
| 560 | Subarray Sum Equals K | Medium | Prefix sums in a Map |

## Explain it back

<details>
<summary>1. Why is a hash map lookup O(1) on average?</summary>

The hash of the key points straight to one bucket, so only that bucket is searched instead of the whole collection.
</details>

<details>
<summary>2. What is a collision and why does it not break the map?</summary>

Two keys hash to the same bucket. The bucket keeps both and checks the few items inside, so lookups still work.
</details>

<details>
<summary>3. Why does Two Sum store the number after checking, not before?</summary>

So a number can never be matched with itself. The check only sees earlier numbers.
</details>

<details>
<summary>4. How do you decide the key when grouping items?</summary>

Pick a value that is identical for every item in one group, like the sorted letters of an anagram.
</details>

<details>
<summary>5. When is a hash map the wrong choice?</summary>

When memory is tight (it needs O(n) space), or when the data is sorted and two pointers can do the same job in O(1) space.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Hash function | Turns a key into a bucket number |
| Bucket | A slot holding items with the same hash |
| Collision | Two keys in one bucket |
| Load factor | How full the map is before it grows |
| Set | Keys only, "seen it?" |
| Map | Key to value |
| Complement | `target - current` |
| Group key | The value shared by items in a group |
| Average O(1) | Worst case O(n), but rare |

Next: <b>Two pointers</b>, which does the same job with no extra memory when the data is sorted.
