<callout icon="" color="blue_bg">
<b>In one line.</b> A matrix is a grid of rows and columns, and most matrix problems need only three habits: a clean way to visit neighbours, bounds checks, and careful index maths for spiral and rotate.
</callout>

## The problem

A Billu Class timetable is a grid: days down the side, time slots across the top. Questions like "rotate this picture 90 degrees", "set the whole row to zero if any cell is zero" or "walk the grid in a spiral" are interview favourites.

None needs a new algorithm. They need a steady hand with indices. This lesson gives you the moves.

## Basics

```js
const grid = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
];
const rows = grid.length;           // 3
const cols = grid[0].length;        // 3
console.log(grid[1][2]);            // 6  (row 1, column 2)
```

Row first, then column. Create a new grid with `Array.from({ length: rows }, () => new Array(cols).fill(0))`.

### Visit every cell

```js
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    // work with grid[row][col]
  }
}
```

That is O(rows times cols), written as O(m times n).

## The neighbours habit: a directions array

To look at the four neighbours of a cell, use a list of moves instead of four copied blocks.

```js
const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];   // up, down, left, right

function neighbours(grid, row, col) {
  const result = [];
  for (const [dRow, dCol] of directions) {
    const newRow = row + dRow;
    const newCol = col + dCol;
    const inside = newRow >= 0 && newRow < grid.length && newCol >= 0 && newCol < grid[0].length;
    if (inside) result.push([newRow, newCol]);
  }
  return result;
}

console.log(neighbours(grid, 0, 0));   // [[1,0],[0,1]]
```

For eight neighbours (including diagonals), add the four diagonal moves. Always check bounds <b>before</b> reading the cell. This exact pattern becomes BFS and DFS on grids in Part 5.

## Spiral order (LeetCode 54)

Walk the outer ring, then shrink the four boundaries and repeat.

```js
function spiralOrder(matrix) {
  const result = [];
  let top = 0;
  let bottom = matrix.length - 1;
  let left = 0;
  let right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let col = left; col <= right; col++) result.push(matrix[top][col]);       // along the top
    top++;
    for (let row = top; row <= bottom; row++) result.push(matrix[row][right]);     // down the right
    right--;
    if (top <= bottom) {
      for (let col = right; col >= left; col--) result.push(matrix[bottom][col]);  // back along the bottom
      bottom--;
    }
    if (left <= right) {
      for (let row = bottom; row >= top; row--) result.push(matrix[row][left]);    // up the left
      left++;
    }
  }
  return result;
}

console.log(spiralOrder([[1, 2, 3], [4, 5, 6], [7, 8, 9]]));   // [1,2,3,6,9,8,7,4,5]
```

The two `if` checks stop a single remaining row or column from being walked twice.

## Rotate an image 90 degrees clockwise (LeetCode 48)

Two steps, both in place: <b>transpose</b> (swap rows and columns) then <b>reverse each row</b>.

```js
function rotate(matrix) {
  const n = matrix.length;
  for (let row = 0; row < n; row++) {
    for (let col = row + 1; col < n; col++) {
      [matrix[row][col], matrix[col][row]] = [matrix[col][row], matrix[row][col]];   // transpose
    }
  }
  for (const row of matrix) row.reverse();                                           // mirror each row
  return matrix;
}

console.log(rotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]]));   // [[7,4,1],[8,5,2],[9,6,3]]
```

For counterclockwise: transpose, then reverse each column (or reverse each row first, then transpose).

## Set matrix zeroes (LeetCode 73)

If a cell is 0, make its whole row and column 0. Doing it directly corrupts the data you are still reading. Two clean ways:

```js
function setZeroes(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const zeroRows = new Set();
  const zeroCols = new Set();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (matrix[r][c] === 0) {
        zeroRows.add(r);
        zeroCols.add(c);
      }
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (zeroRows.has(r) || zeroCols.has(c)) matrix[r][c] = 0;
    }
  }
  return matrix;
}

console.log(setZeroes([[1, 1, 1], [1, 0, 1], [1, 1, 1]]));   // [[1,0,1],[0,0,0],[1,0,1]]
```

First read and remember, then write. That is O(rows + cols) extra space. The interview follow-up "do it in O(1) space" stores the markers in the first row and column of the matrix itself.

## Search a sorted matrix (LeetCode 240)

Rows are sorted left to right and columns top to bottom, but rows do not continue from each other. Start in the <b>top-right corner</b>. If the value is too big, move left. If too small, move down. Each step discards a row or a column.

```js
function searchMatrix2(matrix, target) {
  let row = 0;
  let col = matrix[0].length - 1;
  while (row < matrix.length && col >= 0) {
    const value = matrix[row][col];
    if (value === target) return true;
    if (value > target) col--;      // everything below in this column is even bigger
    else row++;                     // everything left in this row is even smaller
  }
  return false;
}

console.log(searchMatrix2([[1, 4, 7], [2, 5, 8], [3, 6, 9]], 5));   // true
```

O(m + n) time. The corner works because it is the one place where one direction goes up and the other goes down.

## Valid Sudoku (LeetCode 36)

Check every row, column and 3 by 3 box for repeats. Use Sets, with a key for the box: `Math.floor(row / 3) * 3 + Math.floor(col / 3)`.

```js
function isValidSudoku(board) {
  const rows = Array.from({ length: 9 }, () => new Set());
  const cols = Array.from({ length: 9 }, () => new Set());
  const boxes = Array.from({ length: 9 }, () => new Set());
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const value = board[r][c];
      if (value === ".") continue;
      const box = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      if (rows[r].has(value) || cols[c].has(value) || boxes[box].has(value)) return false;
      rows[r].add(value);
      cols[c].add(value);
      boxes[box].add(value);
    }
  }
  return true;
}
```

## Game of Life (LeetCode 289)

Every cell changes at the same moment based on its neighbours. To update in place, encode the change using extra values: 2 means "was alive, will die" and 3 means "was dead, will live". Then decode in a final pass. This avoids a copy of the grid.

## Dry run: rotate [[1, 2], [3, 4]]

| Step | Grid |
| --- | --- |
| Start | [[1,2],[3,4]] |
| Transpose (swap [0][1] with [1][0]) | [[1,3],[2,4]] |
| Reverse each row | [[3,1],[4,2]] |

Clockwise rotation moves 1 from the top-left to the top-right. Correct.

## How to spot it

- The input is a grid, board, image or table: `matrix[row][col]`.
- Words like spiral, rotate, diagonal, layer, island, region, neighbour.
- "In place" with a grid.
- Moves such as up, down, left, right.

## Variations

- <b>Diagonals</b>: cells on the same diagonal share `row - col`. Anti-diagonals share `row + col`.
- <b>Grid as a graph</b>: islands, flood fill and shortest path on a grid (Part 5).
- <b>Grid DP</b>: paths in a grid (Part 6).
- <b>Layers</b>: process the matrix ring by ring.

## Mistakes people make

- Swapping `row` and `col` when indexing.
- Reading `matrix[0].length` on an empty matrix.
- Skipping the bounds check, or doing it after reading the cell.
- Transposing the whole matrix instead of only the upper triangle, which swaps everything back.
- Creating a grid with `fill([])` so every row is the same array.
- Spiral: walking the middle row twice when only one row or column is left.

## Complexity

- Visiting every cell: O(m times n) time.
- In-place rotate and spiral: O(1) extra space (spiral returns O(m times n) output).
- Staircase search in a sorted matrix: O(m + n).
- Binary search on a fully sorted matrix: O(log(m times n)).

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 54 | Spiral Matrix | Medium | Four boundaries |
| 48 | Rotate Image | Medium | Transpose and reverse |
| 73 | Set Matrix Zeroes | Medium | Read first, write later |
| 240 | Search a 2D Matrix II | Medium | Start in a corner |
| 36 | Valid Sudoku | Medium | Sets and box index |
| 289 | Game of Life | Medium | Encode states in place |
| 74 | Search a 2D Matrix | Medium | Flat binary search |

## Explain it back

<details>
<summary>1. What is the neat way to visit the four neighbours of a cell?</summary>

Loop over a list of direction pairs like `[-1, 0], [1, 0], [0, -1], [0, 1]` and check the bounds before using the new cell.
</details>

<details>
<summary>2. How do you rotate a square matrix 90 degrees clockwise in place?</summary>

Transpose it (swap across the main diagonal), then reverse every row.
</details>

<details>
<summary>3. Why start in the top-right corner when searching a sorted matrix?</summary>

From there, moving left always gives smaller values and moving down always gives bigger values, so each comparison removes a row or a column.
</details>

<details>
<summary>4. Why can Set Matrix Zeroes not simply zero cells as it finds them?</summary>

New zeros would look like original zeros later and spread too far. Read first, then write.
</details>

<details>
<summary>5. How do you compute the 3 by 3 box of a Sudoku cell?</summary>

`Math.floor(row / 3) * 3 + Math.floor(col / 3)`.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| `grid[row][col]` | Row first, then column |
| Directions array | List of `[dRow, dCol]` moves |
| Bounds check | `0 <= r < rows` and `0 <= c < cols` |
| Transpose | Swap `[r][c]` with `[c][r]` |
| Rotate clockwise | Transpose, then reverse rows |
| Spiral | Shrink top, bottom, left, right |
| Anti-diagonal | Cells with the same `row + col` |
| Staircase search | Start at a corner |
| Time | O(m times n) |

Next: <b>Linked lists</b>, the first structure that is not stored side by side in memory.
