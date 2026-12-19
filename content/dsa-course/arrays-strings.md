<callout icon="" color="blue_bg">
<b>In one line.</b> An array is a row of boxes in memory, so reading by index is instant but inserting in the middle is slow; most array and string problems are about editing in place and counting letters.
</callout>

## The problem

Billu Class stores each student's quiz scores in a list. "What did the student score on quiz 7?" is instant. "Insert a missed quiz in position 2" is not: every score after it has to shift one place.

Almost every interview starts here. You get an array or a string and must reorder, filter or count it, often without using extra memory. Master these moves and the harder patterns later become variations.

## The memory picture

An array stores its items side by side in one block of memory. Item i lives at the start address plus i times the item size. That is why <b>`arr[i]` is O(1)</b>: the computer jumps straight there.

| Operation | What happens | Cost |
| --- | --- | --- |
| Read or write `arr[i]` | Jump to the address | O(1) |
| Add at the end | Write after the last item | O(1) amortised |
| Insert at index 2 | Shift every item after it right | O(n) |
| Delete at index 2 | Shift every item after it left | O(n) |
| Search for a value | Check each box | O(n) |

Strings behave like arrays of characters, with one difference in JavaScript: you cannot change them in place. You build a new one (see lesson 1.3).

## The idea: edit in place

Interviewers often say "do it in place" or "use O(1) extra space". That means: change the input array itself using a few variables, instead of building a second array.

The most useful tool for that is <b>two index variables</b>: one that reads, one that writes. You will see this again in two pointers.

## Template 1: write pointer (filter in place)

Remove all zeros and keep the other items in order.

```js
function moveZeroes(numbers) {
  let write = 0;                          // next spot for a non-zero value
  for (let read = 0; read < numbers.length; read++) {
    if (numbers[read] !== 0) {
      numbers[write] = numbers[read];     // copy the keeper forward
      write++;
    }
  }
  while (write < numbers.length) {        // fill the rest with zeros
    numbers[write] = 0;
    write++;
  }
  return numbers;
}

console.log(moveZeroes([0, 1, 0, 3, 12]));   // [1, 3, 12, 0, 0]
```

`read` visits every item. `write` only moves when we keep something. One pass, O(n) time, O(1) space.

## Template 2: reverse with two ends

```js
function reverseInPlace(chars) {
  let left = 0;
  let right = chars.length - 1;
  while (left < right) {
    [chars[left], chars[right]] = [chars[right], chars[left]];   // swap
    left++;
    right--;
  }
  return chars;
}

console.log(reverseInPlace(["h", "e", "l", "l", "o"]).join(""));   // "olleh"
```

The same loop checks palindromes: compare `chars[left]` with `chars[right]` and stop at the first mismatch.

## Template 3: count letters with an array of 26

When the input is lowercase letters, a fixed array of 26 numbers is faster and simpler than a Map.

```js
function isAnagram(first, second) {
  if (first.length !== second.length) return false;
  const counts = new Array(26).fill(0);
  for (let i = 0; i < first.length; i++) {
    counts[first.charCodeAt(i) - 97]++;     // 'a' is 97
    counts[second.charCodeAt(i) - 97]--;
  }
  return counts.every((count) => count === 0);
}

console.log(isAnagram("listen", "silent"));   // true
```

Space is O(26), which is O(1). Time is O(n).

## Template 4: merge from the back

Merge sorted array `b` into sorted array `a`, which has empty room at the end (LeetCode 88). If you merge from the front, you overwrite values you still need. Merge from the back instead: the largest values go to the end first.

```js
function mergeSorted(a, m, b, n) {
  let i = m - 1;              // last real item of a
  let j = n - 1;              // last item of b
  let write = m + n - 1;      // last slot of a
  while (j >= 0) {
    if (i >= 0 && a[i] > b[j]) {
      a[write] = a[i];
      i--;
    } else {
      a[write] = b[j];
      j--;
    }
    write--;
  }
  return a;
}

console.log(mergeSorted([1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3));   // [1,2,2,3,5,6]
```

<details>
<summary>Same in Java</summary>

```java
public void merge(int[] a, int m, int[] b, int n) {
    int i = m - 1, j = n - 1, write = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && a[i] > b[j]) a[write--] = a[i--];
        else a[write--] = b[j--];
    }
}
```
</details>

## Template 5: rotate with three reversals

Rotate an array right by k places (LeetCode 189) without a second array.

```js
function rotate(numbers, k) {
  k = k % numbers.length;                  // k can be bigger than the length
  reverse(numbers, 0, numbers.length - 1); // reverse everything
  reverse(numbers, 0, k - 1);              // reverse the first k
  reverse(numbers, k, numbers.length - 1); // reverse the rest
  return numbers;
}

function reverse(numbers, left, right) {
  while (left < right) {
    [numbers[left], numbers[right]] = [numbers[right], numbers[left]];
    left++;
    right--;
  }
}

console.log(rotate([1, 2, 3, 4, 5, 6, 7], 3));   // [5,6,7,1,2,3,4]
```

## Dry run: moveZeroes([0, 1, 0, 3, 12])

| read | value | write before | Action | Array after |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | skip | [0,1,0,3,12] |
| 1 | 1 | 0 | copy to 0, write = 1 | [1,1,0,3,12] |
| 2 | 0 | 1 | skip | [1,1,0,3,12] |
| 3 | 3 | 1 | copy to 1, write = 2 | [1,3,0,3,12] |
| 4 | 12 | 2 | copy to 2, write = 3 | [1,3,12,3,12] |

Then the fill step turns positions 3 and 4 into zeros: `[1,3,12,0,0]`. Step through similar problems in the [Visual Lab](/visualizer).

## How to spot it

- "In place" or "O(1) extra space".
- "Remove", "move" or "partition" items while keeping order.
- Two sorted arrays to combine.
- The input is only lowercase letters, so an array of 26 works.
- Palindrome, reverse or rotate.

## Variations

- <b>Remove duplicates from sorted array</b>: same write pointer; keep an item only if it differs from the last kept one.
- <b>Remove element</b>: keep an item only if it is not the target value.
- <b>Longest common prefix</b>: compare the first string character by character with all others.
- <b>Valid palindrome with punctuation</b>: skip non-letters with two ends moving inward.

## Mistakes people make

- Deleting items inside a `for` loop and skipping the next one because indices shifted.
- Forgetting `k % length` when rotating, so a large k breaks.
- Merging from the front and overwriting values you still need.
- Using `shift` or `splice` in a loop and turning O(n) into O(n squared).
- Off-by-one: `right = length - 1`, not `length`.
- Not handling an empty array or a one-item array.

## Complexity

- Reading, writing and swapping by index: O(1).
- A single pass with one or two pointers: O(n) time, O(1) space.
- Inserting or deleting in the middle: O(n) because of shifting.
- Letter counting with 26 slots: O(n) time, O(1) space.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 26 | Remove Duplicates from Sorted Array | Easy | Write pointer |
| 27 | Remove Element | Easy | Write pointer |
| 283 | Move Zeroes | Easy | Write pointer, keep order |
| 344 | Reverse String | Easy | Two ends |
| 125 | Valid Palindrome | Easy | Two ends, skip symbols |
| 88 | Merge Sorted Array | Easy | Merge from the back |
| 189 | Rotate Array | Medium | Three reversals |
| 14 | Longest Common Prefix | Easy | Column by column |
| 242 | Valid Anagram | Easy | Counting 26 letters |

## Explain it back

<details>
<summary>1. Why is reading `arr[i]` O(1) but inserting in the middle O(n)?</summary>

Items are stored side by side, so the address of item i can be calculated and jumped to. An insert must shift every later item to make room.
</details>

<details>
<summary>2. What does "in place" mean?</summary>

Change the input array itself using only a few extra variables, so extra space is O(1).
</details>

<details>
<summary>3. In `moveZeroes`, what do `read` and `write` do?</summary>

`read` visits every item. `write` marks where the next kept item goes, so it only advances when an item is kept.
</details>

<details>
<summary>4. Why merge two sorted arrays from the back?</summary>

The empty space is at the end of the first array. Filling from the back writes the largest values there without overwriting items not yet used.
</details>

<details>
<summary>5. How can you count letters without a Map?</summary>

Use an array of 26 numbers and index it with `char.charCodeAt(0) - 97`.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Index access | `arr[i]`, O(1) |
| Insert or delete in the middle | O(n), items shift |
| In place | Edit the input, O(1) extra space |
| Read and write pointers | Read all, write only keepers |
| Two ends | `left` and `right` moving inward |
| 26 counter | Array for lowercase letters |
| Merge from the back | Avoid overwriting unread values |
| Three reversals | Rotate without extra memory |
| `k % length` | Handle large rotations |

Next: <b>Hash maps and sets</b>, the tool that turns many O(n squared) solutions into O(n).
