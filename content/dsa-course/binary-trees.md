<callout icon="" color="blue_bg">
<b>In one line.</b> A binary tree is nodes with at most two children, and nearly every tree problem is solved by one recursive function that handles a single node and trusts the same function to handle its two subtrees.
</callout>

## The problem

A folder holds folders, which hold folders. A company has a CEO, managers, and their teams. A decision flow splits into yes and no branches. All of these are trees.

Trees are the single most common interview topic after arrays, and the good news is that one habit solves most of them: write a function for one node, assume it already works for the children, and combine.

## The vocabulary

```
        1          <- root (top node, no parent)
       / \
      2   3        <- 2 and 3 are children of 1; siblings
     / \
    4   5          <- leaves (no children)
```

| Word | Meaning |
| --- | --- |
| Root | The top node |
| Leaf | A node with no children |
| Parent, child | A node and the nodes directly below it |
| Depth of a node | Steps from the root down to it |
| Height of a tree | Steps from the root down to the deepest leaf |
| Subtree | A node and everything below it |

```js
class TreeNode {
  constructor(value, left = null, right = null) {
    this.value = value;
    this.left = left;
    this.right = right;
  }
}

//       1
//      / \
//     2   3
//    / \
//   4   5
const root = new TreeNode(1, new TreeNode(2, new TreeNode(4), new TreeNode(5)), new TreeNode(3));
```

## The one habit: recurse and trust

Almost every tree function has this shape:

```js
function solve(node) {
  if (node === null) return /* answer for an empty tree */;
  const leftAnswer = solve(node.left);       // trust it for the left subtree
  const rightAnswer = solve(node.right);     // trust it for the right subtree
  return /* combine leftAnswer, rightAnswer and node itself */;
}
```

<b>Height</b> (LeetCode 104): an empty tree has height 0. Otherwise it is 1 plus the taller child.

```js
function maxDepth(node) {
  if (node === null) return 0;
  return 1 + Math.max(maxDepth(node.left), maxDepth(node.right));
}

console.log(maxDepth(root));   // 3
```

<b>Invert the tree</b> (LeetCode 226): swap the two children, and invert each side. See [invert-binary-tree](/deep-dive/invert-binary-tree).

```js
function invertTree(node) {
  if (node === null) return null;
  const left = invertTree(node.left);
  const right = invertTree(node.right);
  node.left = right;
  node.right = left;
  return node;
}
```

<b>Same tree</b> (LeetCode 100) and <b>symmetric tree</b> (101):

```js
function isSameTree(a, b) {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  return a.value === b.value && isSameTree(a.left, b.left) && isSameTree(a.right, b.right);
}

function isSymmetric(root) {
  const mirror = (a, b) => {
    if (a === null && b === null) return true;
    if (a === null || b === null) return false;
    return a.value === b.value && mirror(a.left, b.right) && mirror(a.right, b.left);
  };
  return root === null || mirror(root.left, root.right);
}
```

## Depth-first traversals

DFS goes all the way down one path before backing up. There are three orders, named by when you handle the current node (see [tree-traversals](/deep-dive/tree-traversals)).

| Order | Visit order | Use |
| --- | --- | --- |
| Preorder | node, left, right | Copy a tree, serialise it |
| Inorder | left, node, right | Sorted order in a BST |
| Postorder | left, right, node | Delete a tree, compute from the bottom up |

```js
function preorder(node, out = []) {
  if (node === null) return out;
  out.push(node.value);
  preorder(node.left, out);
  preorder(node.right, out);
  return out;
}

function inorder(node, out = []) {
  if (node === null) return out;
  inorder(node.left, out);
  out.push(node.value);
  inorder(node.right, out);
  return out;
}

function postorder(node, out = []) {
  if (node === null) return out;
  postorder(node.left, out);
  postorder(node.right, out);
  out.push(node.value);
  return out;
}

console.log(preorder(root));    // [1, 2, 4, 5, 3]
console.log(inorder(root));     // [4, 2, 5, 1, 3]
console.log(postorder(root));   // [4, 5, 2, 3, 1]
```

### Iterative DFS with a stack

When recursion could go too deep, or the interviewer asks for no recursion, use your own stack. Inorder is the tricky one: go as far left as you can, pop, visit, then go right.

```js
function inorderIterative(root) {
  const result = [];
  const stack = [];
  let current = root;
  while (current !== null || stack.length > 0) {
    while (current !== null) {            // dive left, remembering the path
      stack.push(current);
      current = current.left;
    }
    current = stack.pop();
    result.push(current.value);            // visit
    current = current.right;               // then handle the right side
  }
  return result;
}

console.log(inorderIterative(root));   // [4, 2, 5, 1, 3]
```

## Breadth-first traversal (level order)

BFS visits level by level using a queue. The trick for "one list per level": at the start of each round, record how many nodes are in the queue, and process exactly that many. See [level-order-bfs](/deep-dive/level-order-bfs).

```js
function levelOrder(root) {
  const levels = [];
  if (root === null) return levels;
  const queue = [root];
  let head = 0;
  while (head < queue.length) {
    const levelSize = queue.length - head;       // how many nodes on this level
    const level = [];
    for (let i = 0; i < levelSize; i++) {
      const node = queue[head++];
      level.push(node.value);
      if (node.left !== null) queue.push(node.left);
      if (node.right !== null) queue.push(node.right);
    }
    levels.push(level);
  }
  return levels;
}

console.log(levelOrder(root));   // [[1], [2, 3], [4, 5]]
```

Variations: the right side view (LeetCode 199) is the last item of each level; zigzag order (103) reverses every other level; the average of each level (637) sums each level.

## The "return something up" pattern

Some problems need an answer about the whole tree, but you can only compute it from the children's answers. The function returns <b>one thing</b> to its parent while <b>updating a different thing</b> (the global answer) on the side.

<b>Diameter</b> (LeetCode 543): the longest path between any two nodes. At each node, the longest path through it is `leftHeight + rightHeight`. But what we return upward is the height. See [tree-diameter](/deep-dive/tree-diameter).

```js
function diameterOfBinaryTree(root) {
  let diameter = 0;
  function height(node) {
    if (node === null) return 0;
    const left = height(node.left);
    const right = height(node.right);
    diameter = Math.max(diameter, left + right);     // longest path bending at this node
    return 1 + Math.max(left, right);                // what the parent needs: height
  }
  height(root);
  return diameter;
}

console.log(diameterOfBinaryTree(root));   // 3  (4 -> 2 -> 1 -> 3)
```

<b>Balanced tree</b> (LeetCode 110): every node's two subtree heights differ by at most 1. Return -1 for "unbalanced" so the failure travels up.

```js
function isBalanced(root) {
  function check(node) {
    if (node === null) return 0;
    const left = check(node.left);
    if (left === -1) return -1;
    const right = check(node.right);
    if (right === -1) return -1;
    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
  }
  return check(root) !== -1;
}
```

<b>Maximum path sum</b> (LeetCode 124, hard): same idea with sums. Return the best <i>one-sided</i> path to the parent, and record the best <i>two-sided</i> path in a variable. Ignore negative children with `Math.max(0, ...)`.

```js
function maxPathSum(root) {
  let best = -Infinity;
  function gain(node) {
    if (node === null) return 0;
    const left = Math.max(0, gain(node.left));      // skip a negative branch
    const right = Math.max(0, gain(node.right));
    best = Math.max(best, node.value + left + right);   // path bending here
    return node.value + Math.max(left, right);          // one side only, to the parent
  }
  gain(root);
  return best;
}
```

## Path problems

<b>Path sum</b> (LeetCode 112): is there a root-to-leaf path adding to a target? Subtract as you go down.

```js
function hasPathSum(node, target) {
  if (node === null) return false;
  if (node.left === null && node.right === null) return node.value === target;
  return hasPathSum(node.left, target - node.value) || hasPathSum(node.right, target - node.value);
}

console.log(hasPathSum(root, 8));   // true  (1 + 2 + 5)
```

Passing information <b>down</b> (the remaining target) is the other half of the pattern: answers can travel down as arguments or up as return values.

<details>
<summary>Same in Java: maximum depth</summary>

```java
public int maxDepth(TreeNode node) {
    if (node == null) return 0;
    return 1 + Math.max(maxDepth(node.left), maxDepth(node.right));
}
```
</details>

## Dry run: maxDepth on the example tree

| Call | Left result | Right result | Returns |
| --- | --- | --- | --- |
| maxDepth(4) | 0 | 0 | 1 |
| maxDepth(5) | 0 | 0 | 1 |
| maxDepth(2) | 1 | 1 | 2 |
| maxDepth(3) | 0 | 0 | 1 |
| maxDepth(1) | 2 | 1 | 3 |

See [max-depth](/deep-dive/max-depth) for the animation.

## How to spot it

- The input is a `root` of nodes with `left` and `right`.
- "Depth", "height", "path", "diameter", "balanced", "symmetric".
- "Level by level", "right side view" means BFS.
- "Root to leaf" means DFS with information passed down.
- You need an answer about the whole tree built from the subtrees.

## Variations

- <b>Lowest common ancestor</b> (BST lesson).
- <b>Subtree of another tree</b> (LeetCode 572): `isSameTree` at every node.
- <b>Binary tree paths</b>: collect each root-to-leaf path with backtracking.
- <b>Count good nodes</b> (1448): pass the maximum so far downward.
- <b>N-ary trees</b>: a loop over `children` instead of left and right.

## Mistakes people make

- Forgetting the `null` base case and crashing on `node.left`.
- Mixing up depth (counts from the top) and height (counts from the bottom).
- Counting nodes when the problem counts edges, which is off by one.
- Returning the wrong thing: height to the parent, but diameter as the final answer.
- Treating "leaf" as `node === null` rather than a node with no children.
- Deep recursion on a tree that is really a long chain (about 10,000 nodes): use an explicit stack.

## Complexity

- Visiting every node once: O(n) time.
- Space: O(h) for the call stack, where h is the height. That is O(log n) for a balanced tree and O(n) for a chain.
- BFS: O(n) time, O(w) space where w is the widest level.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 104 | Maximum Depth of Binary Tree | Easy | Recurse and trust |
| 226 | Invert Binary Tree | Easy | Swap children |
| 100 | Same Tree | Easy | Compare two trees |
| 101 | Symmetric Tree | Easy | Mirror comparison |
| 102 | Binary Tree Level Order Traversal | Medium | BFS by level |
| 543 | Diameter of Binary Tree | Easy | Return height, record diameter |
| 110 | Balanced Binary Tree | Easy | Return -1 on failure |
| 199 | Binary Tree Right Side View | Medium | Last node per level |
| 112 | Path Sum | Easy | Pass the target down |
| 124 | Binary Tree Maximum Path Sum | Hard | One-sided return, two-sided record |

## Explain it back

<details>
<summary>1. What is the usual shape of a recursive tree function?</summary>

Handle the empty node (base case), call the same function on the left and right children, then combine their answers with the current node.
</details>

<details>
<summary>2. What is the difference between preorder, inorder and postorder?</summary>

They differ in when the node is handled: before its children (pre), between them (in), or after them (post).
</details>

<details>
<summary>3. How does level order traversal separate the levels?</summary>

At the start of each round it records the queue's current size, and processes exactly that many nodes.
</details>

<details>
<summary>4. In the diameter problem, why return height but record diameter separately?</summary>

The parent needs the height to compute its own path, but the longest path may bend at any node, so it is tracked in a separate variable.
</details>

<details>
<summary>5. What is the space cost of recursive DFS?</summary>

The depth of the call stack, which is the height of the tree: O(log n) if balanced, O(n) if it is a chain.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Root, leaf | Top node, node with no children |
| Height | Longest path down from a node |
| Preorder | Node, left, right |
| Inorder | Left, node, right |
| Postorder | Left, right, node |
| BFS | Level by level with a queue |
| Level size trick | Process `queue.length` nodes per round |
| Return up | Answer the parent needs |
| Record on the side | Global answer updated at each node |
| Time | O(n), space O(height) |

Next: <b>Binary search trees</b>, trees with an ordering rule that make search fast.
