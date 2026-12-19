<callout icon="" color="blue_bg">
<b>In one line.</b> A coding interview is a conversation, not a test of silent genius: clarify, plan out loud, code cleanly, test by hand, and state the complexity, in about 45 minutes.
</callout>

## The problem

Many people who know the algorithms still fail interviews. They start coding too early, go silent, panic at the first bug, or never test. The fix is a fixed routine that you repeat until it is automatic.

## The 45-minute plan

| Minutes | Step | What you do |
| --- | --- | --- |
| 0 to 5 | Understand | Repeat the problem, ask questions, write one example |
| 5 to 10 | Plan | Brute force first, then the better idea, then the complexity |
| 10 to 30 | Code | Clean code, speaking as you go |
| 30 to 38 | Test | Walk your example by hand, then edge cases |
| 38 to 45 | Wrap up | Complexity, trade-offs, follow-up question |

### The 7-step method

1. <b>Restate</b> the problem in your own words.
2. <b>Ask</b> about the input: size, duplicates, negatives, empty, sorted, can it change?
3. <b>Example</b>: draw one small case, including one tricky case.
4. <b>Brute force</b>: say the slow way and its cost. This is never wasted.
5. <b>Improve</b>: find the pattern (see the finder on the course home page) and explain why it is faster.
6. <b>Code</b>, then <b>test</b> with your example by hand.
7. <b>Complexity</b>: time and space, plus what you would do with more time.

## What to say out loud

Silence is the biggest mistake. The interviewer can only grade what they hear. Useful sentences:

- "Let me make sure I understand. The input is ..., and the output is ..."
- "The brute force is O(n squared). It repeats work here. I can avoid that with a hash map."
- "I am choosing a sliding window because the subarray must be contiguous and all numbers are positive."
- "I will start with the simple version and optimise after it works."
- "Let me trace this with the example to check."

When you are stuck, say so and say what you are trying: "I am thinking about whether sorting helps, because order does not matter here."

## Questions worth asking

| Question | Why it matters |
| --- | --- |
| How large can the input be? | Decides O(n squared) vs O(n log n) |
| Can there be duplicates or negatives? | Breaks sliding windows and greedy ideas |
| Is the array sorted? | Allows binary search and two pointers |
| Can I change the input? | Allows in-place tricks |
| What if the input is empty? | Edge case |
| Return the value, the index or all answers? | Changes the approach |

Input size guide, assuming about 10 to the 8 simple operations per second:

| n up to | Likely fine | Think about |
| --- | --- | --- |
| 20 | O(2 to the n), backtracking, bitmask | Subsets, permutations |
| 500 | O(n cubed) | Floyd-Warshall, 3D DP |
| 5,000 | O(n squared) | 2D DP, pairs |
| 100,000 | O(n log n) | Sort, heap, binary search |
| 1,000,000 or more | O(n) or O(log n) | Hash map, two pointers, maths |

## Edge-case checklist

Run these against your code before you say "done":

- Empty input, single element, two elements.
- All elements equal; all different.
- Negative numbers, zero.
- Already sorted; reverse sorted.
- Very large values (overflow, 2 to the 53 in JavaScript).
- Duplicates.
- For trees: null root, one node, a skewed tree.
- For graphs: disconnected, a cycle, a self-loop.
- For strings: empty, one letter, upper and lower case, spaces.

## Getting unstuck

Try these in order. Say each one out loud.

1. Solve a tiny example by hand and watch what <i>you</i> do.
2. Write the brute force and ask which part repeats work.
3. Sort the input. Does anything become easy?
4. Add a hash map. Can a lookup replace a loop?
5. Ask: is there a pattern (window, pointers, stack, heap, BFS, DP)?
6. Solve a smaller version of the same problem (recursion or DP).
7. Work backwards from the answer.
8. Ask for a hint. A good hint taken well is better than ten silent minutes.

## Writing clean code under pressure

- Use full, meaningful names (`leftIndex`, not `l2`).
- Write a helper function instead of one long block.
- Handle the empty case first, with an early return.
- Do not use clever one-liners you cannot explain.
- Keep the template shapes from this course: they are short and you have already debugged them.
- Say what you are about to write before you write it.

## Testing by hand

Do not say "looks good". Trace:

| Step | Variables | Result |
| --- | --- | --- |
| Start | `left = 0, right = 4` | |
| After step 1 | `left = 1, right = 4` | `sum = 7` |
| ... | ... | ... |

Then try the smallest and the weirdest input. If you find a bug, say "good, that edge case caught something", fix it calmly, and re-trace.

## Different kinds of rounds

| Round | What they look for | How to prepare |
| --- | --- | --- |
| DSA round | Pattern recognition, clean code, complexity | This course, 75 problems |
| Machine coding (1 to 2 hours) | A working, well-structured small system | Build a parking lot, LRU cache, rate limiter, tic-tac-toe, splitwise |
| System design | Trade-offs, scaling, components | The Backend and System Design course |
| Frontend round | JS fundamentals, React, a UI to build | Debounce, throttle, promises, polyfills, a to-do or autocomplete component |
| Behavioural | Stories with a clear outcome | Prepare 5 stories using situation, action, result |

For a frontend engineer, DSA rounds usually stay at easy and medium level: arrays, strings, hash maps, two pointers, sliding window, stacks, trees, BFS and DFS, plus a little DP. Do not skip the frontend-specific questions either (debounce, flatten an object, deep clone, promise utilities).

## How to practise

1. Learn a lesson, then do its ladder in order, without hints for the first 20 minutes.
2. If you are stuck for 25 minutes, read the idea only (not the code), then close it and write it yourself.
3. The next day, solve it again from a blank page. This is what makes it stick.
4. Write one line per problem: "key idea" and "the mistake I made".
5. Once a week, do a timed mock: 2 problems in 45 minutes, talking out loud, with a friend or recorded.
6. Pick patterns, not random problems. Ten problems on one pattern teach more than ten on ten patterns.

## A realistic 2-week plan

| Days | Focus |
| --- | --- |
| 1 to 2 | Big-O, JS for DSA, arrays, hashing |
| 3 to 4 | Two pointers, sliding window, prefix sums |
| 5 | Stacks, queues, linked lists |
| 6 to 7 | Binary search, sorting, trees (DFS and BFS) |
| 8 | Heaps, graphs (BFS, DFS, islands) |
| 9 to 10 | Backtracking, intro DP (climbing stairs, house robber, coin change) |
| 11 | Greedy, intervals |
| 12 | Mixed review of the 75 list below |
| 13 to 14 | Timed mocks, system design revision |

## The 75 problems to master

Grouped by pattern, with the one idea to remember. Solve these and you can handle most medium-level screens.

### Arrays and hashing

| LeetCode | Problem | Key idea |
| --- | --- | --- |
| 1 | Two Sum | Hash map of value to index |
| 217 | Contains Duplicate | Set |
| 242 | Valid Anagram | Letter counts |
| 49 | Group Anagrams | Sorted word or count key |
| 347 | Top K Frequent Elements | Count, then heap or bucket |
| 238 | Product of Array Except Self | Prefix times suffix |
| 128 | Longest Consecutive Sequence | Start only at sequence beginnings |
| 36 | Valid Sudoku | Sets for rows, columns, boxes |

### Two pointers and sliding window

| LeetCode | Problem | Key idea |
| --- | --- | --- |
| 125 | Valid Palindrome | Pointers from both ends |
| 167 | Two Sum II | Sorted, move the pointer by sum |
| 15 | 3Sum | Sort, fix one, two pointers |
| 11 | Container With Most Water | Move the shorter side |
| 42 | Trapping Rain Water | Left max and right max |
| 121 | Best Time to Buy and Sell Stock | Track the minimum so far |
| 3 | Longest Substring Without Repeating Characters | Window plus set |
| 424 | Longest Repeating Character Replacement | Window size minus max count at most k |
| 567 | Permutation in String | Fixed window of counts |
| 76 | Minimum Window Substring | Expand, then shrink while valid |

### Stack, queue, linked list

| LeetCode | Problem | Key idea |
| --- | --- | --- |
| 20 | Valid Parentheses | Stack of openers |
| 155 | Min Stack | Store the minimum with each item |
| 739 | Daily Temperatures | Monotonic stack of indexes |
| 84 | Largest Rectangle in Histogram | Monotonic stack of heights |
| 206 | Reverse Linked List | Three pointers |
| 21 | Merge Two Sorted Lists | Dummy node |
| 141 | Linked List Cycle | Slow and fast pointers |
| 19 | Remove Nth Node From End | Gap of n between two pointers |
| 143 | Reorder List | Find middle, reverse, merge |
| 23 | Merge K Sorted Lists | Min heap of heads |

### Binary search and sorting

| LeetCode | Problem | Key idea |
| --- | --- | --- |
| 704 | Binary Search | Left, right, middle |
| 33 | Search in Rotated Sorted Array | One half is always sorted |
| 153 | Find Minimum in Rotated Sorted Array | Compare middle with right |
| 875 | Koko Eating Bananas | Binary search on the answer |
| 4 | Median of Two Sorted Arrays | Partition the smaller array |
| 215 | Kth Largest Element | Min heap of size k |
| 56 | Merge Intervals | Sort by start |
| 253 | Meeting Rooms II (Premium) | Heap of end times |

### Trees

| LeetCode | Problem | Key idea |
| --- | --- | --- |
| 104 | Maximum Depth of Binary Tree | 1 plus max of children |
| 226 | Invert Binary Tree | Swap, recurse |
| 100 | Same Tree | Compare both sides together |
| 102 | Level Order Traversal | BFS with a level loop |
| 199 | Right Side View | Last node of each level |
| 98 | Validate BST | Pass min and max bounds |
| 230 | Kth Smallest in BST | Inorder traversal |
| 235 | LCA of a BST | Walk by comparing values |
| 236 | LCA of a Binary Tree | Return the node found from each side |
| 105 | Construct from Preorder and Inorder | Root from preorder, split by inorder |
| 124 | Binary Tree Maximum Path Sum | Return one branch, update with both |
| 297 | Serialize and Deserialize | Preorder with null markers |
| 208 | Implement Trie | Children map plus end flag |

### Heap and graphs

| LeetCode | Problem | Key idea |
| --- | --- | --- |
| 703 | Kth Largest in a Stream | Min heap of size k |
| 295 | Find Median from Data Stream | Two heaps |
| 973 | K Closest Points to Origin | Heap on distance |
| 200 | Number of Islands | DFS or BFS flood fill |
| 133 | Clone Graph | Map old to new node |
| 417 | Pacific Atlantic Water Flow | Search from both oceans inward |
| 994 | Rotting Oranges | Multi-source BFS |
| 207 | Course Schedule | Cycle detection or Kahn |
| 210 | Course Schedule II | Topological order |
| 684 | Redundant Connection | Union-Find |
| 743 | Network Delay Time | Dijkstra |
| 787 | Cheapest Flights Within K Stops | Bellman-Ford with k rounds |
| 127 | Word Ladder | BFS over word changes |

### Backtracking

| LeetCode | Problem | Key idea |
| --- | --- | --- |
| 78 | Subsets | Include or skip |
| 46 | Permutations | Used array |
| 39 | Combination Sum | Start index, reuse allowed |
| 40 | Combination Sum II | Sort, skip duplicates at the same depth |
| 79 | Word Search | DFS with a visited mark, undo after |
| 131 | Palindrome Partitioning | Cut where the prefix is a palindrome |
| 51 | N-Queens | Column and diagonal sets |

### Dynamic programming

| LeetCode | Problem | Key idea |
| --- | --- | --- |
| 70 | Climbing Stairs | Fibonacci |
| 198 | House Robber | Take or skip, two variables |
| 322 | Coin Change | Fewest coins, bottom-up array |
| 300 | Longest Increasing Subsequence | O(n squared) DP or tails with binary search |
| 139 | Word Break | Prefix reachable table |
| 62 | Unique Paths | Grid sum from above and left |
| 1143 | Longest Common Subsequence | 2D table |
| 72 | Edit Distance | Insert, delete, replace table |
| 416 | Partition Equal Subset Sum | 0/1 knapsack to half the total |
| 152 | Maximum Product Subarray | Track both max and min |

### Greedy, intervals, bits

| LeetCode | Problem | Key idea |
| --- | --- | --- |
| 55 | Jump Game | Furthest reach |
| 134 | Gas Station | Reset the start on failure |
| 435 | Non-overlapping Intervals | Sort by end |
| 763 | Partition Labels | Last occurrence |
| 136 | Single Number | XOR |
| 191 | Number of 1 Bits | `n & (n - 1)` |
| 146 | LRU Cache | Map plus doubly linked list |

That is 75 problems. If you can explain each key idea and write the code from a blank page, you are in good shape.

## Frontend-specific coding questions

These are not on LeetCode but appear often in frontend loops. Practise writing each from scratch.

| Question | Core idea |
| --- | --- |
| Debounce and throttle | Timer reset vs timer lock |
| Deep clone and deep equal | Recursion with type checks |
| Flatten an array or object | Recursion or a stack |
| Promise.all, race, allSettled, retry | Counters and callbacks |
| Memoize | Cache keyed by arguments |
| Curry and compose | Closures |
| Event emitter | Map of event names to callbacks |
| Autocomplete component | Debounce, race-condition guard, keyboard support |
| Infinite scroll or virtual list | Intersection Observer or window maths |

## Dry run: a good opening for Two Sum

"I will restate it: given an array and a target, return the indexes of two numbers that add up to the target. Can I assume exactly one answer and that I cannot use an element twice? Good. Brute force checks every pair, O(n squared). Better: while scanning, store each number in a map. For each number I ask whether `target - number` has been seen. That is O(n) time and O(n) space. Let me code it and trace `[2, 7, 11, 15]` with target 9."

That one paragraph covers steps 1 to 5.

## How to spot your own weakness

After each mock, mark which step failed:

- Did not clarify, so solved the wrong problem.
- Could not find the pattern: study the pattern finder.
- Knew the idea but coded slowly: re-type the templates.
- Coded fast but had bugs: slow down and test by hand.
- Froze: practise talking aloud while solving, even alone.

## Mistakes people make

- Starting to code in the first minute.
- Going silent for long stretches.
- Writing the optimal code but never testing it.
- Arguing with the interviewer about a hint.
- Memorising solutions without understanding why they work.
- Only solving problems they already know.
- Spending weeks on hard problems before the mediums are solid.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 1 | Two Sum | Easy | Full 7-step routine, talking aloud |
| 20 | Valid Parentheses | Easy | Edge cases (empty, one character) |
| 56 | Merge Intervals | Medium | Clarify, sort, test by hand |
| 200 | Number of Islands | Medium | Explaining BFS vs DFS |
| 146 | LRU Cache | Medium | Design plus clean code |
| 3 | Longest Substring Without Repeating Characters | Medium | Speaking the window out loud |

## Explain it back

<details>
<summary>1. What are the 7 steps of a coding interview?</summary>

Restate, ask questions, draw an example, say the brute force, find the better idea, code and test by hand, and state the complexity.
</details>

<details>
<summary>2. Why say the brute force out loud?</summary>

It shows you understand the problem, gives a correct fallback, and the place where it repeats work often points at the better idea.
</details>

<details>
<summary>3. What do you do when you are stuck?</summary>

Solve a small example by hand, sort the input, try a hash map, look for a known pattern, solve a smaller version, and ask for a hint while saying what you tried.
</details>

<details>
<summary>4. What input size suggests O(n log n) or better?</summary>

About 100,000 elements or more. For up to about 5,000, O(n squared) is usually fine, and for up to about 20, exponential search works.
</details>

<details>
<summary>5. Why re-solve problems the next day?</summary>

Recalling a solution from a blank page builds memory far better than reading it again, and it shows whether you really understood it.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Restate | Say the problem in your own words |
| Brute force | Slow but correct, say it first |
| Think aloud | The interviewer grades what they hear |
| Edge cases | Empty, one, equal, negative, large |
| Trace | Test by hand with the example |
| Complexity | Time and space, always say them |
| Hint | Take it gracefully |
| Practise | Patterns, re-solve next day, timed mocks |

Next: the <b>Revision sheet</b>, all the templates on one page.
