<callout icon="" color="blue_bg">
<b>In one line.</b> Backtracking builds an answer one choice at a time; after exploring a choice you undo it and try the next, which lets you list every subset, ordering or valid arrangement without writing a loop for each level.
</callout>

## The problem

Billu Class wants all possible teams of students from a class of four, or all orders in which three lessons can be taken, or every way to place eight queens so none attack each other.

The number of answers can be large, and each answer is built from many small decisions: include this student or not, pick this lesson next, put a queen in this column. You cannot write four nested loops for four students and a hundred for a hundred. Backtracking handles any depth with one short function.

## The decision tree

Every backtracking problem is a tree of choices. For the subsets of `[1, 2, 3]`, at each number you choose: <b>take it</b> or <b>skip it</b>.

```
                    []
          take 1 /      \ skip 1
              [1]        []
          /      \      /     \
       [1,2]    [1]  [2]      []
        ...
```

Each path from the top to the bottom is one answer. The algorithm is just a depth-first walk of this tree, building the current answer as it goes down and <b>removing the last choice as it comes back up</b>. See it in the [subsets-backtracking in-depth visual](/deep-dive/subsets-backtracking).

## The template: choose, explore, un-choose

```js
function solve(input) {
  const results = [];
  const current = [];                          // the answer being built

  function backtrack(position) {
    if (isComplete(current)) {
      results.push([...current]);              // save a COPY, not the live array
      return;
    }
    for (const choice of choicesAt(position)) {
      if (!isAllowed(choice)) continue;        // pruning
      current.push(choice);                    // 1. choose
      backtrack(position + 1);                 // 2. explore
      current.pop();                           // 3. un-choose (the "back" in backtracking)
    }
  }

  backtrack(0);
  return results;
}
```

Three habits matter:

- Save <b>a copy</b> (`[...current]`) when you find an answer. If you push `current` itself, every saved answer ends up pointing at the same array.
- Always <b>undo</b> exactly what you did.
- <b>Prune</b>: skip choices that can never lead to an answer, as early as possible.

## Subsets (LeetCode 78)

All subsets of distinct numbers. At position `start`, choose any later number to add next.

```js
function subsets(numbers) {
  const results = [];
  const current = [];
  function backtrack(start) {
    results.push([...current]);                // every path is a valid subset
    for (let i = start; i < numbers.length; i++) {
      current.push(numbers[i]);
      backtrack(i + 1);                        // only look at later numbers
      current.pop();
    }
  }
  backtrack(0);
  return results;
}

console.log(subsets([1, 2, 3]));
// [[],[1],[1,2],[1,2,3],[1,3],[2],[2,3],[3]]
```

There are 2 to the n subsets, so the work is O(n times 2 to the n).

### Subsets with duplicates (LeetCode 90)

With `[1, 2, 2]` we must not produce `[1, 2]` twice. Sort first, then skip a number if it equals the previous number <i>at the same level</i>.

```js
function subsetsWithDup(numbers) {
  numbers.sort((a, b) => a - b);
  const results = [];
  const current = [];
  function backtrack(start) {
    results.push([...current]);
    for (let i = start; i < numbers.length; i++) {
      if (i > start && numbers[i] === numbers[i - 1]) continue;   // same choice at this level
      current.push(numbers[i]);
      backtrack(i + 1);
      current.pop();
    }
  }
  backtrack(0);
  return results;
}

console.log(subsetsWithDup([1, 2, 2]));   // [[],[1],[1,2],[1,2,2],[2],[2,2]]
```

The test is `i > start`, not `i > 0`. It allows using a duplicate deeper in the path but not choosing the same value twice as the first pick at one level.

## Permutations (LeetCode 46)

All orderings. At each position, choose any number not yet used. Track used ones with a Set or boolean array. See [permutations](/deep-dive/permutations).

```js
function permute(numbers) {
  const results = [];
  const current = [];
  const used = new Array(numbers.length).fill(false);
  function backtrack() {
    if (current.length === numbers.length) {
      results.push([...current]);
      return;
    }
    for (let i = 0; i < numbers.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      current.push(numbers[i]);
      backtrack();
      current.pop();
      used[i] = false;
    }
  }
  backtrack();
  return results;
}

console.log(permute([1, 2, 3]).length);   // 6
```

n! answers, so O(n times n!). For duplicates (LeetCode 47), sort and skip `numbers[i] === numbers[i - 1]` when the previous equal number is <i>not currently used</i>.

## Combinations (LeetCode 77)

Choose k numbers from 1 to n. Order does not matter, so only move forward (like subsets), and stop when you have k. Prune: if too few numbers remain to reach k, stop.

```js
function combine(n, k) {
  const results = [];
  const current = [];
  function backtrack(start) {
    if (current.length === k) {
      results.push([...current]);
      return;
    }
    for (let number = start; number <= n - (k - current.length) + 1; number++) {   // pruned bound
      current.push(number);
      backtrack(number + 1);
      current.pop();
    }
  }
  backtrack(1);
  return results;
}

console.log(combine(4, 2));   // [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]
```

## Combination sum (LeetCode 39 and 40)

39: numbers can be reused any number of times. Recurse with `i` (not `i + 1`) to allow reuse.

```js
function combinationSum(candidates, target) {
  const results = [];
  const current = [];
  function backtrack(start, remaining) {
    if (remaining === 0) {
      results.push([...current]);
      return;
    }
    for (let i = start; i < candidates.length; i++) {
      if (candidates[i] > remaining) continue;          // prune: too big
      current.push(candidates[i]);
      backtrack(i, remaining - candidates[i]);           // i, not i + 1: reuse allowed
      current.pop();
    }
  }
  backtrack(0, target);
  return results;
}

console.log(combinationSum([2, 3, 6, 7], 7));   // [[2,2,3],[7]]
```

40: each number may be used once and the input has duplicates. Sort, use `i + 1`, and skip duplicates at the same level like in subsets.

## Letter combinations of a phone number (LeetCode 17)

Each digit offers a few letters; choose one per digit.

```js
function letterCombinations(digits) {
  if (digits.length === 0) return [];
  const letters = { 2: "abc", 3: "def", 4: "ghi", 5: "jkl", 6: "mno", 7: "pqrs", 8: "tuv", 9: "wxyz" };
  const results = [];
  function backtrack(index, path) {
    if (index === digits.length) {
      results.push(path);
      return;
    }
    for (const letter of letters[digits[index]]) {
      backtrack(index + 1, path + letter);              // strings are immutable: no undo needed
    }
  }
  backtrack(0, "");
  return results;
}

console.log(letterCombinations("23"));   // ["ad","ae","af","bd","be","bf","cd","ce","cf"]
```

When you pass a new value down as an argument (a string, a number), there is nothing to undo. Undo is only needed for shared, mutable state such as an array.

## Generate parentheses (LeetCode 22)

All valid strings of n pairs. Pruning does the thinking: add `(` while you have some left; add `)` only if it would not exceed the opens.

```js
function generateParenthesis(n) {
  const results = [];
  function backtrack(path, open, close) {
    if (path.length === 2 * n) {
      results.push(path);
      return;
    }
    if (open < n) backtrack(path + "(", open + 1, close);
    if (close < open) backtrack(path + ")", open, close + 1);
  }
  backtrack("", 0, 0);
  return results;
}

console.log(generateParenthesis(3).length);   // 5
```

## N-Queens (LeetCode 51)

Place n queens on an n by n board so none attack each other. Place one queen per row. For each row, try every column, skipping columns and diagonals already attacked. Use three Sets: columns, and two diagonals (cells on one diagonal share `row - col`, on the other share `row + col`). See [n-queens](/deep-dive/n-queens).

```js
function solveNQueens(n) {
  const results = [];
  const columns = new Set();
  const diagonal1 = new Set();      // row - col
  const diagonal2 = new Set();      // row + col
  const placement = [];             // placement[row] = column of that row's queen

  function backtrack(row) {
    if (row === n) {
      results.push(placement.map((col) => ".".repeat(col) + "Q" + ".".repeat(n - col - 1)));
      return;
    }
    for (let col = 0; col < n; col++) {
      if (columns.has(col) || diagonal1.has(row - col) || diagonal2.has(row + col)) continue;
      columns.add(col);
      diagonal1.add(row - col);
      diagonal2.add(row + col);
      placement.push(col);
      backtrack(row + 1);
      placement.pop();
      columns.delete(col);
      diagonal1.delete(row - col);
      diagonal2.delete(row + col);
    }
  }

  backtrack(0);
  return results;
}

console.log(solveNQueens(4).length);   // 2
```

The Sets make each safety check O(1). Without pruning, there would be n to the n arrangements; with it, the search is far smaller.

## Word search on a grid (LeetCode 79)

Find a word by moving to adjacent cells, never reusing a cell in the same path. Mark a cell as used when you step on it, and restore it when you leave.

```js
function exist(board, word) {
  const rows = board.length;
  const cols = board[0].length;
  function search(row, col, index) {
    if (index === word.length) return true;
    if (row < 0 || col < 0 || row >= rows || col >= cols) return false;
    if (board[row][col] !== word[index]) return false;
    const letter = board[row][col];
    board[row][col] = "#";                               // choose: mark used
    const found =
      search(row + 1, col, index + 1) ||
      search(row - 1, col, index + 1) ||
      search(row, col + 1, index + 1) ||
      search(row, col - 1, index + 1);
    board[row][col] = letter;                            // un-choose
    return found;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (search(r, c, 0)) return true;
    }
  }
  return false;
}

console.log(exist([["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCCED"));   // true
```

## Palindrome partitioning (LeetCode 131)

Split a string so every piece is a palindrome. At each position, choose where the next piece ends, and continue only if that piece is a palindrome.

```js
function partition(text) {
  const results = [];
  const pieces = [];
  const isPalindrome = (s, left, right) => {
    while (left < right) if (s[left++] !== s[right--]) return false;
    return true;
  };
  function backtrack(start) {
    if (start === text.length) {
      results.push([...pieces]);
      return;
    }
    for (let end = start; end < text.length; end++) {
      if (!isPalindrome(text, start, end)) continue;
      pieces.push(text.slice(start, end + 1));
      backtrack(end + 1);
      pieces.pop();
    }
  }
  backtrack(0);
  return results;
}

console.log(partition("aab"));   // [["a","a","b"],["aa","b"]]
```

<details>
<summary>Same in Java: subsets</summary>

```java
public List<List<Integer>> subsets(int[] numbers) {
    List<List<Integer>> results = new ArrayList<>();
    backtrack(numbers, 0, new ArrayList<>(), results);
    return results;
}

private void backtrack(int[] numbers, int start, List<Integer> current, List<List<Integer>> results) {
    results.add(new ArrayList<>(current));
    for (int i = start; i < numbers.length; i++) {
        current.add(numbers[i]);
        backtrack(numbers, i + 1, current, results);
        current.remove(current.size() - 1);
    }
}
```
</details>

## Dry run: subsets([1, 2])

| Call | current before | Action | Saved |
| --- | --- | --- | --- |
| backtrack(0) | [] | save | [] |
| choose 1, backtrack(1) | [1] | save | [1] |
| choose 2, backtrack(2) | [1, 2] | save, loop ends | [1,2] |
| undo 2, loop ends | [1] | back up | |
| undo 1, choose 2, backtrack(2) | [2] | save | [2] |

## Choosing the right shape

| Question asks for | Loop shape | Recurse with |
| --- | --- | --- |
| Subsets, combinations (order does not matter) | `for i from start` | `i + 1` |
| Combinations with reuse | `for i from start` | `i` |
| Permutations (order matters) | `for i from 0`, skip used | `used` array |
| A path on a grid | four directions | mark and unmark the cell |
| One choice per slot (phone, parentheses) | choices for this slot | next slot |

## How to spot it

- "Return all possible ...", "list all ...", "generate all ...".
- "Find all combinations that sum to ...".
- Puzzle boards: Sudoku, N-Queens, word search.
- n is small (up to about 12 to 20): the exponential size is allowed.

## Variations

- <b>Sudoku solver</b> (37): choose a digit for the next empty cell, prune with rows, columns and boxes.
- <b>Restore IP addresses</b> (93): choose where to cut the string.
- <b>Partition to k equal sum subsets</b> (698): assign each number to a bucket.
- <b>Count only</b>: if the problem only asks <i>how many</i>, DP or memoization is often better than listing every answer.

## Mistakes people make

- Pushing `current` into results without copying.
- Forgetting to undo a change, so later branches see stale state.
- Using `i + 1` where reuse is allowed, or `i` where it is not.
- Not sorting before duplicate-skipping.
- Using `i > 0` instead of `i > start` in the duplicate check.
- Not pruning, then running out of time on larger inputs.

## Complexity

Backtracking is exponential by nature. Typical costs:

| Problem | Number of answers | Time |
| --- | --- | --- |
| Subsets | 2 to the n | O(n times 2 to the n) |
| Permutations | n! | O(n times n!) |
| Combinations C(n, k) | n choose k | O(k times C(n, k)) |
| N-Queens | much fewer than n! after pruning | about O(n!) worst case |

Space is the recursion depth plus the current answer: O(n).

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 78 | Subsets | Medium | Take or skip, start index |
| 90 | Subsets II | Medium | Skip duplicates at one level |
| 46 | Permutations | Medium | Used array |
| 47 | Permutations II | Medium | Duplicates with used |
| 39 | Combination Sum | Medium | Reuse with `i` |
| 40 | Combination Sum II | Medium | Single use, duplicates |
| 77 | Combinations | Medium | Prune by remaining count |
| 17 | Letter Combinations of a Phone Number | Medium | One choice per slot |
| 79 | Word Search | Medium | Mark and unmark on a grid |
| 51 | N-Queens | Hard | Column and diagonal sets |
| 131 | Palindrome Partitioning | Medium | Choose cut points |

## Explain it back

<details>
<summary>1. What are the three steps inside the backtracking loop?</summary>

Choose (add to the current answer), explore (recurse), and un-choose (remove it again so the next choice starts clean).
</details>

<details>
<summary>2. Why copy `current` when saving a result?</summary>

`current` keeps changing as the search continues. Saving the array itself would make every saved result change with it.
</details>

<details>
<summary>3. What is the difference in the loop for subsets and permutations?</summary>

Subsets and combinations only look at items after the current position, because order does not matter. Permutations look at all items and skip the ones already used.
</details>

<details>
<summary>4. What is pruning and why does it matter?</summary>

Stopping a branch as soon as it cannot lead to an answer, such as a candidate bigger than the remaining sum. It cuts huge parts of the tree.
</details>

<details>
<summary>5. When would you use dynamic programming instead of backtracking?</summary>

When the question asks for a count or a best value instead of every individual answer, and the same smaller problems repeat.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Backtracking | Try, explore, undo |
| Decision tree | Every path is one candidate answer |
| Choose, explore, un-choose | The three-line core |
| Prune | Cut hopeless branches early |
| `start` index | Moves forward, so no repeats in combinations |
| `used` array | For permutations |
| Skip duplicates | Sort, then `i > start && same as previous` |
| Copy the answer | `results.push([...current])` |
| Time | Exponential: 2 to the n, n! |

Next: <b>Dynamic programming: the idea</b>, for when the same sub-problems keep coming back.
