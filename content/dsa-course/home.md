<callout icon="" color="blue_bg">
<b>In one line.</b> A full data structures and algorithms course in plain words: 36 lessons, one pattern at a time, with JavaScript code, a dry run, a practice ladder and a cheat card for each, ending in an interview playbook and a one-page revision sheet.
</callout>

## Who this is for

You know the basics of a programming language, but you never studied DSA properly, or you forgot it. You want to pass coding rounds without memorising 500 solutions. This course teaches the <b>pattern</b> behind each problem, so a new problem looks like an old friend.

## How a lesson works

Every lesson follows the same shape, so you always know where you are:

| Part | What it gives you |
| --- | --- |
| The problem | Why the idea exists, in a real situation |
| The slow way | What most people try first, and its cost |
| The idea | The trick, in plain words and a picture |
| The template | Short JavaScript you can re-type from memory |
| Dry run | The code traced step by step in a table |
| How to spot it | The words in a problem that give it away |
| Mistakes | The bugs everyone makes once |
| Practice ladder | LeetCode problems, easy to hard |
| Explain it back | Questions to check yourself |
| Cheat card | The whole lesson in one table |

Premium LeetCode problems are marked, with a free alternative next to them.

## The 7-step method for any coding problem

1. Restate the problem in your own words.
2. Ask about the input: size, duplicates, negatives, sorted, empty.
3. Draw one small example.
4. Say the brute force and its cost.
5. Find the pattern and the faster idea.
6. Code it, then test by hand with your example.
7. State the time and space complexity.

The full routine, with what to say out loud, is in the [interview playbook](/dsa-course/interview-playbook).

## Pattern finder

Read the problem, find the row that sounds like it, open the lesson.

| If the problem says | Think | Lesson |
| --- | --- | --- |
| Find a pair, count, "have I seen this" | Hash map or set | [Hashing](/dsa-course/hashing) |
| Sorted array, pair or triple with a sum | Two pointers | [Two pointers](/dsa-course/two-pointers) |
| Longest or shortest contiguous part | Sliding window | [Sliding window](/dsa-course/sliding-window) |
| Sum of a range, many queries | Prefix sum | [Prefix sums](/dsa-course/prefix-sum) |
| Best contiguous sum, merge ranges | Kadane, intervals | [Kadane and intervals](/dsa-course/kadane-and-intervals) |
| Sorted data, "smallest value that works" | Binary search | [Binary search](/dsa-course/binary-search) |
| Matching brackets, next greater | Stack | [Stacks](/dsa-course/stacks) |
| Shortest steps, level by level | Queue and BFS | [Queues](/dsa-course/queues-deques) |
| Top K, running median | Heap | [Heaps](/dsa-course/heaps) |
| Cycle, middle, reverse a list | Slow and fast pointers | [Linked lists](/dsa-course/linked-lists) |
| Depth, paths, compare trees | DFS recursion | [Binary trees](/dsa-course/binary-trees) |
| Ordered tree questions | BST bounds, inorder | [BST](/dsa-course/bst) |
| Rebuild a tree from traversals | Root plus split | [Tree construction](/dsa-course/tree-construction) |
| Prefix search, word dictionary | Trie | [Tries](/dsa-course/tries) |
| Islands, connected parts, grid walks | Graph DFS or BFS | [Graph basics](/dsa-course/graph-basics) |
| Order with dependencies | Topological sort | [Topological sort](/dsa-course/topological-sort) |
| Groups merging, redundant edge | Union-Find | [Union-Find](/dsa-course/union-find) |
| Cheapest route | Dijkstra, Bellman-Ford | [Shortest paths](/dsa-course/shortest-paths) |
| Connect everything cheaply | Minimum spanning tree | [MST](/dsa-course/mst-and-advanced-graphs) |
| All subsets, permutations, placements | Backtracking | [Backtracking](/dsa-course/backtracking) |
| Count ways, min or max over choices | DP | [DP: the idea](/dsa-course/dp-intro) |
| Pick items under a limit | Knapsack | [Knapsack](/dsa-course/dp-knapsack) |
| Best local choice, sort then sweep | Greedy | [Greedy](/dsa-course/greedy) |
| Pairs cancel, powers of two | Bits | [Bits and maths](/dsa-course/bits-and-math) |
| Cache, range updates, text search | Advanced structures | [Advanced structures](/dsa-course/advanced-structures) |

## Full syllabus

About 20 hours of reading in total, plus practice time.

### Part 1: Foundations

| Lesson | What you learn | Time |
| --- | --- | --- |
| [1.1 Big-O](/dsa-course/big-o) | How to measure code | 25 min |
| [1.2 Recursion](/dsa-course/recursion) | The call stack and trusting smaller problems | 25 min |
| [1.3 JavaScript for DSA](/dsa-course/js-for-dsa) | The toolkit every lesson reuses | 20 min |

### Part 2: Arrays and hashing

| Lesson | What you learn | Time |
| --- | --- | --- |
| [2.1 Arrays and strings](/dsa-course/arrays-strings) | Edit in place, count letters | 25 min |
| [2.2 Hash maps and sets](/dsa-course/hashing) | Replace a search with a lookup | 30 min |
| [2.3 Two pointers](/dsa-course/two-pointers) | One pass instead of a nested loop | 30 min |
| [2.4 Sliding window](/dsa-course/sliding-window) | Slide a stretch, never recompute it | 35 min |
| [2.5 Prefix sums](/dsa-course/prefix-sum) | Pay once, answer every range query | 30 min |
| [2.6 Kadane, intervals and sweep](/dsa-course/kadane-and-intervals) | Best stretch and calendar problems | 35 min |
| [2.7 Sorting](/dsa-course/sorting) | The algorithms and the sort-first trick | 35 min |
| [2.8 Binary search](/dsa-course/binary-search) | Halve the search, even on answers | 35 min |
| [2.9 Matrices](/dsa-course/matrix) | Grids and index maths | 30 min |

### Part 3: Linear structures

| Lesson | What you learn | Time |
| --- | --- | --- |
| [3.1 Linked lists](/dsa-course/linked-lists) | Pointers, not indexes | 35 min |
| [3.2 Stacks and monotonic stacks](/dsa-course/stacks) | Last in, first out | 35 min |
| [3.3 Queues and deques](/dsa-course/queues-deques) | First in, first out | 30 min |
| [3.4 Heaps and priority queues](/dsa-course/heaps) | Always take the best next | 35 min |

### Part 4: Trees

| Lesson | What you learn | Time |
| --- | --- | --- |
| [4.1 Binary trees and traversals](/dsa-course/binary-trees) | Recurse on one node, trust the rest | 40 min |
| [4.2 Binary search trees](/dsa-course/bst) | Ordered trees | 35 min |
| [4.3 Building and serialising trees](/dsa-course/tree-construction) | Trees to lists and back | 25 min |
| [4.4 Tries](/dsa-course/tries) | Prefix trees | 30 min |

### Part 5: Graphs

| Lesson | What you learn | Time |
| --- | --- | --- |
| [5.1 Graph basics, BFS and DFS](/dsa-course/graph-basics) | Nodes, edges and exploring | 40 min |
| [5.2 Topological sort and cycle detection](/dsa-course/topological-sort) | Order by dependencies | 35 min |
| [5.3 Union-Find](/dsa-course/union-find) | Groups that merge | 30 min |
| [5.4 Shortest paths](/dsa-course/shortest-paths) | Cheapest routes in a graph | 40 min |
| [5.5 Minimum spanning trees and more](/dsa-course/mst-and-advanced-graphs) | Cheapest way to connect everything | 35 min |

### Part 6: Recursion, backtracking and DP

| Lesson | What you learn | Time |
| --- | --- | --- |
| [6.1 Backtracking](/dsa-course/backtracking) | Choose, explore, un-choose | 45 min |
| [6.2 Dynamic programming: the idea](/dsa-course/dp-intro) | Remember sub-problem answers | 30 min |
| [6.3 1D dynamic programming](/dsa-course/dp-1d) | One row of answers | 45 min |
| [6.4 2D DP: grids and two strings](/dsa-course/dp-2d) | A table with two numbers | 45 min |
| [6.5 The knapsack family](/dsa-course/dp-knapsack) | Choose items under a limit | 35 min |
| [6.6 Advanced DP](/dsa-course/dp-advanced) | Palindromes, intervals, trees and states | 45 min |

### Part 7: Advanced and interview

| Lesson | What you learn | Time |
| --- | --- | --- |
| [7.1 Greedy algorithms](/dsa-course/greedy) | Best local choice, no looking back | 35 min |
| [7.2 Bit manipulation and maths](/dsa-course/bits-and-math) | XOR, masks, GCD and primes | 35 min |
| [7.3 Advanced structures](/dsa-course/advanced-structures) | Know they exist, code the LRU | 35 min |
| [7.4 The interview playbook](/dsa-course/interview-playbook) | The 45-minute routine and the 75 problems | 40 min |
| [7.5 Revision sheet](/dsa-course/revision-sheet) | Every template on one page | 20 min |

## A suggested schedule

| If you have | Do this |
| --- | --- |
| 2 weeks, interview soon | Follow the 14-day plan in the [playbook](/dsa-course/interview-playbook), skim Parts 1 and 6, solve the 75-problem list |
| 6 weeks | One lesson a day on weekdays, ladder problems on weekends, a timed mock every Sunday |
| 12 weeks | One lesson every two days, finish each full ladder, re-solve the previous week's problems |

Whatever the plan, solve problems yourself first, then re-solve them the next day from a blank page.

## Use it with the rest of Billu Class

- <b>Problems</b>: watch most of these algorithms run line by line in [Problems](/visualizer).
- <b>In-Depth Visuals</b>: single-problem deep explanations, such as [single number with XOR](/deep-dive/single-number-xor) and [LRU cache](/deep-dive/lru-cache).
- <b>System Design course</b>: when you finish a few lessons here, read the [Backend and System Design course](/system-design) for the other half of the interview.
- <b>LeetCode Ki Soch</b>: the video playlist on the Ustad Billu YouTube channel walks through problems in Hinglish.

## Rules this course keeps

- Plain English first, jargon second.
- Every idea gets a picture or a table.
- JavaScript for all code; Java versions are folded away where useful.
- No invented statistics.
- Short sentences, short paragraphs.
