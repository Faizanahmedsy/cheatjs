<callout icon="" color="blue_bg">
<b>In one line.</b> When a problem moves through a grid or compares two strings, the DP state needs two numbers (row and column, or a position in each string), and you fill a table cell by cell from the cells above and to the left.
</callout>

## The problem

A delivery robot starts at the top-left of a warehouse grid and must reach the bottom-right. It can only move right or down. How many different routes exist? (LeetCode 62)

One number is not enough to describe where the robot is: it needs a row and a column. So the table has two dimensions, and `dp[row][col]` is the answer for that cell.

## Grid paths

### Unique Paths (LeetCode 62)

<b>State</b>: `paths[r][c]` = the number of ways to reach cell (r, c).

<b>Choice</b>: you arrived from above or from the left.

<b>Recurrence</b>: `paths[r][c] = paths[r - 1][c] + paths[r][c - 1]`.

<b>Base</b>: the whole first row and first column have exactly 1 way (straight line). See [unique-paths](/deep-dive/unique-paths).

```js
function uniquePaths(rows, cols) {
  const paths = Array.from({ length: rows }, () => new Array(cols).fill(1));   // borders are all 1
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      paths[r][c] = paths[r - 1][c] + paths[r][c - 1];
    }
  }
  return paths[rows - 1][cols - 1];
}

console.log(uniquePaths(3, 7));   // 28
```

Since each row only needs the row above, you can keep a single row and update it in place:

```js
function uniquePathsOneRow(rows, cols) {
  const row = new Array(cols).fill(1);
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      row[c] += row[c - 1];            // row[c] still holds "from above", row[c-1] is "from the left"
    }
  }
  return row[cols - 1];
}
```

### With obstacles (LeetCode 63)

An obstacle cell has zero paths. Nothing else changes.

```js
function uniquePathsWithObstacles(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const paths = Array.from({ length: rows }, () => new Array(cols).fill(0));
  paths[0][0] = grid[0][0] === 1 ? 0 : 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1) {
        paths[r][c] = 0;
        continue;
      }
      if (r > 0) paths[r][c] += paths[r - 1][c];
      if (c > 0) paths[r][c] += paths[r][c - 1];
    }
  }
  return paths[rows - 1][cols - 1];
}

console.log(uniquePathsWithObstacles([[0, 0, 0], [0, 1, 0], [0, 0, 0]]));   // 2
```

### Minimum Path Sum (LeetCode 64)

Each cell has a cost; find the cheapest route. Same shape with `min` and `+ cost`.

<b>Recurrence</b>: `cost[r][c] = grid[r][c] + min(cost[r - 1][c], cost[r][c - 1])`.

```js
function minPathSum(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const cost = Array.from({ length: rows }, () => new Array(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 0 && c === 0) cost[r][c] = grid[r][c];
      else if (r === 0) cost[r][c] = grid[r][c] + cost[r][c - 1];
      else if (c === 0) cost[r][c] = grid[r][c] + cost[r - 1][c];
      else cost[r][c] = grid[r][c] + Math.min(cost[r - 1][c], cost[r][c - 1]);
    }
  }
  return cost[rows - 1][cols - 1];
}

console.log(minPathSum([[1, 3, 1], [1, 5, 1], [4, 2, 1]]));   // 7
```

### Maximal Square (LeetCode 221)

Largest square of 1s in a binary grid. <b>State</b>: `side[r][c]` = side of the largest square whose bottom-right corner is (r, c). If the cell is 1, the square is limited by its three neighbours.

```js
function maximalSquare(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const side = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));   // padded border
  let best = 0;
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      if (matrix[r - 1][c - 1] === "1") {
        side[r][c] = 1 + Math.min(side[r - 1][c], side[r][c - 1], side[r - 1][c - 1]);
        best = Math.max(best, side[r][c]);
      }
    }
  }
  return best * best;
}

console.log(maximalSquare([["1", "0", "1"], ["1", "1", "1"], ["0", "1", "1"]]));   // 4
```

## Two-string DP

When two strings are compared, the state is `dp[i][j]`: the answer for the <b>first i characters of string A and the first j characters of string B</b>. The table has one extra row and column for "empty prefix".

### Longest Common Subsequence (LeetCode 1143)

The longest sequence of letters that appears in both strings in the same order (not necessarily next to each other). See [longest-common-subsequence](/deep-dive/longest-common-subsequence).

<b>State</b>: `lcs[i][j]` = LCS length of `a[0..i)` and `b[0..j)`.

<b>Choice</b>: if the last letters match, they extend the LCS: `lcs[i-1][j-1] + 1`. Otherwise drop one letter from either string: `max(lcs[i-1][j], lcs[i][j-1])`.

```js
function longestCommonSubsequence(a, b) {
  const lcs = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) lcs[i][j] = lcs[i - 1][j - 1] + 1;
      else lcs[i][j] = Math.max(lcs[i - 1][j], lcs[i][j - 1]);
    }
  }
  return lcs[a.length][b.length];
}

console.log(longestCommonSubsequence("abcde", "ace"));   // 3
```

The table for "abcde" and "ace":

| | "" | a | c | e |
| --- | --- | --- | --- | --- |
| "" | 0 | 0 | 0 | 0 |
| a | 0 | 1 | 1 | 1 |
| b | 0 | 1 | 1 | 1 |
| c | 0 | 1 | 2 | 2 |
| d | 0 | 1 | 2 | 2 |
| e | 0 | 1 | 2 | 3 |

### Edit Distance (LeetCode 72)

The fewest edits (insert, delete, replace one letter) to turn word A into word B. See [edit-distance](/deep-dive/edit-distance).

<b>State</b>: `edits[i][j]` = fewest edits to turn the first i letters of A into the first j of B.

<b>Choice</b>: if the last letters match, no edit: `edits[i-1][j-1]`. Otherwise one edit plus the best of: replace (`[i-1][j-1]`), delete from A (`[i-1][j]`), insert into A (`[i][j-1]`).

<b>Base</b>: turning i letters into nothing costs i deletes; turning nothing into j letters costs j inserts.

```js
function minDistance(a, b) {
  const edits = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) edits[i][0] = i;       // delete everything
  for (let j = 0; j <= b.length; j++) edits[0][j] = j;       // insert everything
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        edits[i][j] = edits[i - 1][j - 1];
      } else {
        edits[i][j] = 1 + Math.min(edits[i - 1][j - 1], edits[i - 1][j], edits[i][j - 1]);
      }
    }
  }
  return edits[a.length][b.length];
}

console.log(minDistance("horse", "ros"));   // 3
```

### Distinct Subsequences (LeetCode 115)

How many ways does `t` appear as a subsequence of `s`? If the last letters match, you may use them (`dp[i-1][j-1]`) or not (`dp[i-1][j]`); otherwise you cannot (`dp[i-1][j]`).

```js
function numDistinct(s, t) {
  const ways = Array.from({ length: s.length + 1 }, () => new Array(t.length + 1).fill(0));
  for (let i = 0; i <= s.length; i++) ways[i][0] = 1;      // empty t appears exactly once
  for (let i = 1; i <= s.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      ways[i][j] = ways[i - 1][j];                            // skip s[i-1]
      if (s[i - 1] === t[j - 1]) ways[i][j] += ways[i - 1][j - 1];   // or use it
    }
  }
  return ways[s.length][t.length];
}

console.log(numDistinct("rabbbit", "rabbit"));   // 3
```

### Interleaving String (LeetCode 97)

Is `s3` formed by interleaving `s1` and `s2`? `ok[i][j]` is true if the first i of s1 and the first j of s2 can form the first i + j of s3, by taking the next letter from either string.

```js
function isInterleave(s1, s2, s3) {
  if (s1.length + s2.length !== s3.length) return false;
  const ok = Array.from({ length: s1.length + 1 }, () => new Array(s2.length + 1).fill(false));
  ok[0][0] = true;
  for (let i = 0; i <= s1.length; i++) {
    for (let j = 0; j <= s2.length; j++) {
      if (i > 0 && ok[i - 1][j] && s1[i - 1] === s3[i + j - 1]) ok[i][j] = true;
      if (j > 0 && ok[i][j - 1] && s2[j - 1] === s3[i + j - 1]) ok[i][j] = true;
    }
  }
  return ok[s1.length][s2.length];
}

console.log(isInterleave("aabcc", "dbbca", "aadbbcbcac"));   // true
```

<details>
<summary>Same in Java: unique paths</summary>

```java
public int uniquePaths(int rows, int cols) {
    int[][] paths = new int[rows][cols];
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (r == 0 || c == 0) paths[r][c] = 1;
            else paths[r][c] = paths[r - 1][c] + paths[r][c - 1];
        }
    }
    return paths[rows - 1][cols - 1];
}
```
</details>

## Dry run: uniquePaths(3, 3)

| | col 0 | col 1 | col 2 |
| --- | --- | --- | --- |
| row 0 | 1 | 1 | 1 |
| row 1 | 1 | 2 | 3 |
| row 2 | 1 | 3 | 6 |

Cell (1, 1) = 1 + 1 = 2. Cell (1, 2) = 2 + 1 = 3. Cell (2, 1) = 2 + 1 = 3. Cell (2, 2) = 3 + 3 = 6.

## Filling order

Each cell depends on cells above and to the left, so fill rows top to bottom and each row left to right. In two-string problems, the dependencies are `[i-1][j-1]`, `[i-1][j]`, `[i][j-1]`, the same order. Draw a small table by hand before coding. It is the best debugging tool for 2D DP.

## How to spot it

- A grid with moves right and down, "paths" or "minimum cost".
- Two strings or two arrays compared: "common", "edit", "interleave", "match".
- "Number of ways" on two sequences.
- The state naturally needs two indices.

## Variations

- <b>Triangle</b> (120): grid DP on a triangle, from the bottom up.
- <b>Dungeon game</b> (174): fill backwards from the goal.
- <b>Longest common substring</b>: reset to 0 on a mismatch, and track the best cell.
- <b>Regular expression matching</b> (10) and <b>wildcard matching</b> (44): two-string DP with special characters.

## Mistakes people make

- Forgetting the extra row and column for empty prefixes (and then off-by-one everywhere).
- Mixing up `a[i]` and `a[i - 1]`: with a padded table, cell `[i][j]` refers to characters `a[i - 1]` and `b[j - 1]`.
- Wrong base rows and columns in edit distance.
- Creating the table with shared rows (use `Array.from`).
- Optimising to one row and breaking the dependencies.

## Complexity

Time and space are O(rows times cols) for a grid, or O(length of A times length of B) for two strings. Both can often be reduced to one row of space.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 62 | Unique Paths | Medium | Sum from above and left |
| 63 | Unique Paths II | Medium | Obstacles are zero |
| 64 | Minimum Path Sum | Medium | Min instead of sum |
| 221 | Maximal Square | Medium | Min of three neighbours |
| 1143 | Longest Common Subsequence | Medium | Match or drop a letter |
| 72 | Edit Distance | Medium | Three edit choices |
| 115 | Distinct Subsequences | Hard | Use the match or skip it |
| 97 | Interleaving String | Medium | Take from either string |

## Explain it back

<details>
<summary>1. Why does Unique Paths need two indices in its state?</summary>

A position in a grid is a row and a column, so the number of ways depends on both.
</details>

<details>
<summary>2. In LCS, what happens when the last letters match?</summary>

They extend the common subsequence, so the answer is the LCS of both prefixes without those letters, plus one.
</details>

<details>
<summary>3. What are the three moves in edit distance?</summary>

Insert, delete or replace one letter. Each costs one edit, and a matching last letter costs nothing.
</details>

<details>
<summary>4. Why add an extra row and column in two-string DP?</summary>

They represent the empty prefix, which gives clean base cases so the loops need no special checks.
</details>

<details>
<summary>5. How can grid DP use only one row of memory?</summary>

Each cell only needs the cell above (the old value in the same slot) and the cell to the left (already updated in this row).
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| `dp[i][j]` | Answer for the first i of A and the first j of B |
| Padded table | Extra row and column for "empty" |
| From above / left | The two sources in grid DP |
| LCS match | `dp[i-1][j-1] + 1` |
| LCS no match | `max(dp[i-1][j], dp[i][j-1])` |
| Edit distance | `1 + min(replace, delete, insert)` |
| Fill order | Top to bottom, left to right |
| Draw a small table | Best way to debug |
| Time | Rows times columns |

Next: <b>The knapsack family</b>, where you choose items with a limited capacity.
