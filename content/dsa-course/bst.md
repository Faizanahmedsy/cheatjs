<callout icon="" color="blue_bg">
<b>In one line.</b> A binary search tree keeps smaller values on the left and bigger values on the right of every node, so search, insert and delete take O(height), and an inorder walk gives the values in sorted order.
</callout>

## The problem

Billu Class has a leaderboard that must support "is this student ID present?", "add a student" and "remove a student", all quickly, while the list stays sorted. An array search is O(n) and keeping it sorted makes inserting O(n) too.

A binary search tree (BST) answers all three in O(log n) when it is balanced, using the same halving idea as binary search.

## The rule

For every node: <b>all values in the left subtree are smaller, and all values in the right subtree are bigger.</b>

```
        8
       / \
      3   10
     / \    \
    1   6    14
       / \   /
      4   7 13
```

To look for 6: start at 8. 6 is smaller, go left to 3. 6 is bigger, go right to 6. Found, in 3 steps instead of scanning 9 values.

## Search and insert

```js
class TreeNode {
  constructor(value, left = null, right = null) {
    this.value = value;
    this.left = left;
    this.right = right;
  }
}

function searchBST(node, target) {
  while (node !== null && node.value !== target) {
    node = target < node.value ? node.left : node.right;      // go the right way
  }
  return node;       // the node, or null if not found
}

function insertBST(node, value) {
  if (node === null) return new TreeNode(value);              // found the empty spot
  if (value < node.value) node.left = insertBST(node.left, value);
  else node.right = insertBST(node.right, value);
  return node;
}
```

Both walk one path from the root to a leaf, so O(height). Watch the steps in [bst-search-insert](/deep-dive/bst-search-insert).

## Delete a node (LeetCode 450)

Three cases:

1. <b>Leaf</b>: just remove it.
2. <b>One child</b>: replace the node with that child.
3. <b>Two children</b>: replace the node's value with its <b>inorder successor</b> (the smallest value in the right subtree), then delete that successor from the right subtree.

```js
function deleteNode(root, key) {
  if (root === null) return null;
  if (key < root.value) {
    root.left = deleteNode(root.left, key);
  } else if (key > root.value) {
    root.right = deleteNode(root.right, key);
  } else {
    if (root.left === null) return root.right;      // zero or one child
    if (root.right === null) return root.left;
    let successor = root.right;                      // two children: smallest on the right
    while (successor.left !== null) successor = successor.left;
    root.value = successor.value;
    root.right = deleteNode(root.right, successor.value);
  }
  return root;
}
```

The successor is the next bigger value, so putting it in the removed spot keeps the BST rule intact.

## Inorder gives sorted order

Walk left, node, right. Because left is smaller and right is bigger, the values come out ascending. This is a very useful fact, used by half the BST questions.

```js
function inorder(node, out = []) {
  if (node === null) return out;
  inorder(node.left, out);
  out.push(node.value);
  inorder(node.right, out);
  return out;
}
```

### K-th smallest (LeetCode 230)

Inorder walk, and stop when you have visited k nodes.

```js
function kthSmallest(root, k) {
  const stack = [];
  let current = root;
  while (current !== null || stack.length > 0) {
    while (current !== null) {
      stack.push(current);
      current = current.left;
    }
    current = stack.pop();
    k--;
    if (k === 0) return current.value;
    current = current.right;
  }
}
```

## Validate a BST (LeetCode 98)

The classic mistake: checking only that `left.value < node.value < right.value`. That misses a value in a deep right subtree that is smaller than an ancestor.

```
      5
     / \
    1   6
       / \
      3   7      <- 3 is less than 6, but also less than 5, so this is NOT a BST
```

The fix: every node must lie inside a <b>range</b> that shrinks as you go down. Going left sets a new upper bound. Going right sets a new lower bound. See [validate-bst](/deep-dive/validate-bst).

```js
function isValidBST(node, low = -Infinity, high = Infinity) {
  if (node === null) return true;
  if (node.value <= low || node.value >= high) return false;
  return isValidBST(node.left, low, node.value) && isValidBST(node.right, node.value, high);
}
```

An equivalent check: do an inorder walk and make sure each value is bigger than the previous one.

## Lowest common ancestor

The lowest common ancestor (LCA) of two nodes is the deepest node that has both as descendants.

<b>In a BST</b> (LeetCode 235) the ordering tells you where to go. If both values are smaller, go left. If both are bigger, go right. Otherwise the current node splits them: it is the answer.

```js
function lowestCommonAncestorBST(root, p, q) {
  let node = root;
  while (node !== null) {
    if (p.value < node.value && q.value < node.value) node = node.left;
    else if (p.value > node.value && q.value > node.value) node = node.right;
    else return node;                              // split point
  }
  return null;
}
```

<b>In a plain binary tree</b> (LeetCode 236) there is no ordering, so search both sides. If the left and right searches each find one of the targets, the current node is the LCA. See [lowest-common-ancestor](/deep-dive/lowest-common-ancestor).

```js
function lowestCommonAncestor(node, p, q) {
  if (node === null || node === p || node === q) return node;
  const left = lowestCommonAncestor(node.left, p, q);
  const right = lowestCommonAncestor(node.right, p, q);
  if (left !== null && right !== null) return node;       // one on each side
  return left !== null ? left : right;
}
```

## Build a balanced BST from a sorted array (LeetCode 108)

Pick the middle as the root, then do the same for the left and right halves. This produces a tree of height about log n.

```js
function sortedArrayToBST(sorted, low = 0, high = sorted.length - 1) {
  if (low > high) return null;
  const mid = Math.floor((low + high) / 2);
  return new TreeNode(
    sorted[mid],
    sortedArrayToBST(sorted, low, mid - 1),
    sortedArrayToBST(sorted, mid + 1, high)
  );
}
```

## Why balance matters

If you insert sorted values 1, 2, 3, 4, 5 into a plain BST one after another, you get a chain leaning right. The height is n, so everything degrades to O(n), no better than a list.

Self-balancing trees (AVL trees, red-black trees) keep the height at about log n by rotating nodes on insert and delete. In interviews you only need to know they exist. In real code, you use the language's ready-made ordered structure (Java's `TreeMap`, C++ `std::map`).

| Tree | Search, insert, delete |
| --- | --- |
| Balanced BST | O(log n) |
| Unbalanced (a chain) | O(n) |
| Hash map | O(1) average, but no order |

Use a BST over a hash map when you need ordered operations: smallest, largest, next bigger, range queries.

## Dry run: search for 6 in the example tree

| Node | Compare | Move |
| --- | --- | --- |
| 8 | 6 < 8 | left |
| 3 | 6 > 3 | right |
| 6 | equal | found |

## How to spot it

- The word "BST" or "binary search tree".
- "Sorted", "k-th smallest", "next greater", "range" with a tree.
- "Validate", "convert a sorted array or list to a tree".
- Operations like insert, delete and search on a tree.

## Variations

- <b>Range sum of BST</b> (LeetCode 938): skip subtrees outside the range.
- <b>Trim a BST</b> (669).
- <b>Inorder successor</b> (285): the next larger value.
- <b>Two Sum IV on a BST</b> (653): inorder to an array, then two pointers.
- <b>Recover a BST</b> (99): two nodes swapped; find the two places the inorder order breaks.

## Mistakes people make

- Validating only parent and child instead of using ranges.
- Using `<` where duplicates should be allowed, or the reverse. Read the problem statement about duplicates.
- Forgetting to return the (possibly changed) root after insert or delete.
- Deleting a two-child node without finding the successor in the <i>right</i> subtree.
- Assuming a BST is balanced.

## Complexity

- Search, insert, delete: O(h), where h is the height. O(log n) when balanced, O(n) in the worst case.
- Inorder traversal: O(n) time, O(h) space.
- Building a balanced BST from a sorted array: O(n).

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 700 | Search in a Binary Search Tree | Easy | Go left or right |
| 701 | Insert into a Binary Search Tree | Medium | Find the empty spot |
| 98 | Validate Binary Search Tree | Medium | Shrinking range |
| 230 | Kth Smallest Element in a BST | Medium | Inorder, stop at k |
| 235 | Lowest Common Ancestor of a BST | Medium | Split point |
| 236 | Lowest Common Ancestor of a Binary Tree | Medium | Search both sides |
| 450 | Delete Node in a BST | Medium | Three cases, successor |
| 108 | Convert Sorted Array to Binary Search Tree | Easy | Middle as root |

## Explain it back

<details>
<summary>1. What is the BST rule?</summary>

For every node, all values in its left subtree are smaller and all values in its right subtree are larger.
</details>

<details>
<summary>2. Why does an inorder walk give sorted values?</summary>

It visits everything smaller (left), then the node, then everything larger (right), at every node in the tree.
</details>

<details>
<summary>3. Why is checking only the left and right child not enough to validate a BST?</summary>

A deep descendant can break the rule for a far-away ancestor. You need to carry a low and a high bound down the tree.
</details>

<details>
<summary>4. How do you delete a node with two children?</summary>

Replace its value with the smallest value in its right subtree (the inorder successor), then delete that successor node.
</details>

<details>
<summary>5. When does a BST become as slow as a list?</summary>

When it becomes unbalanced, for example after inserting already sorted values, so the height grows to n.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| BST rule | Left smaller, right bigger, at every node |
| Search | Compare and go one way |
| Inorder | Sorted order |
| Successor | Smallest value in the right subtree |
| Valid range | `(low, high)` shrinking down the tree |
| LCA in a BST | The first node that splits the two values |
| Balanced | Height about log n |
| AVL, red-black | Trees that rebalance themselves |
| Time | O(height) per operation |

Next: <b>Building and serialising trees</b>, going between trees and flat lists.
