<callout icon="" color="blue_bg">
<b>In one line.</b> You can rebuild a tree from its traversals, or turn a tree into a string and back, by using the first item of the preorder list as the root and splitting the rest with the help of the inorder list or a marker for empty spots.
</callout>

## The problem

Billu Class saves a course outline, a tree of sections, to a file. Later it must load the file and get exactly the same tree back. A tree cannot be written to a file as it is, so you flatten it to a list, and you need a rule to rebuild it.

Interviews love this because it tests whether you understand traversal orders and recursion at the same time.

## Part A: build from preorder and inorder (LeetCode 105)

Two facts:

- <b>Preorder</b> lists the root first. So its first item is the root of the whole tree.
- <b>Inorder</b> lists left, root, right. Once you know the root, everything before it in the inorder list is the left subtree, and everything after it is the right subtree.

<div class="billu-visual" data-name="tree-from-orders"></div>

So: take the root from preorder, find it in inorder, count the nodes on its left, and recurse on each side. The next items of preorder first belong to the left subtree (that many), then the right.

### The slow way

Find the root's position in inorder with `indexOf` each time. That is O(n) per call, so O(n squared) in total for a chain-shaped tree.

### The fast way

Pre-compute a Map from each value to its inorder index. Then finding the root is O(1).

```js
class TreeNode {
  constructor(value, left = null, right = null) {
    this.value = value;
    this.left = left;
    this.right = right;
  }
}

function buildTree(preorder, inorder) {
  const indexInInorder = new Map();
  inorder.forEach((value, index) => indexInInorder.set(value, index));
  let preIndex = 0;                              // next root to take from preorder

  function build(low, high) {                    // the slice of inorder for this subtree
    if (low > high) return null;
    const rootValue = preorder[preIndex++];
    const root = new TreeNode(rootValue);
    const mid = indexInInorder.get(rootValue);
    root.left = build(low, mid - 1);             // left first, matching preorder
    root.right = build(mid + 1, high);
    return root;
  }

  return build(0, inorder.length - 1);
}

const tree = buildTree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7]);
console.log(tree.value, tree.left.value, tree.right.value);   // 3 9 20
```

The order of the two recursive calls matters: <b>left must be built before right</b>, because preorder lists the left subtree's nodes before the right's.

Time O(n), space O(n) for the Map and the stack.

### From inorder and postorder (LeetCode 106)

Postorder lists the root <i>last</i>. Read postorder from the end, and build the <b>right</b> subtree before the left.

```js
function buildTreeFromPost(inorder, postorder) {
  const indexInInorder = new Map();
  inorder.forEach((value, index) => indexInInorder.set(value, index));
  let postIndex = postorder.length - 1;

  function build(low, high) {
    if (low > high) return null;
    const rootValue = postorder[postIndex--];
    const root = new TreeNode(rootValue);
    const mid = indexInInorder.get(rootValue);
    root.right = build(mid + 1, high);           // right first when reading from the end
    root.left = build(low, mid - 1);
    return root;
  }

  return build(0, inorder.length - 1);
}
```

Why not preorder with postorder only? Without inorder, the split point is ambiguous, so the tree is not unique (unless every node has zero or two children).

## Part B: serialise and deserialise (LeetCode 297)

Turn a tree into a string, and back. Preorder with a marker for empty spots is enough, because the markers tell you exactly where each subtree ends.

```js
function serialize(root) {
  const parts = [];
  function walk(node) {
    if (node === null) {
      parts.push("#");                    // marker for an empty child
      return;
    }
    parts.push(String(node.value));
    walk(node.left);
    walk(node.right);
  }
  walk(root);
  return parts.join(",");
}

function deserialize(text) {
  const parts = text.split(",");
  let index = 0;
  function build() {
    const part = parts[index++];
    if (part === "#") return null;
    const node = new TreeNode(Number(part));
    node.left = build();
    node.right = build();
    return node;
  }
  return build();
}

const text = serialize(tree);
console.log(text);                         // "3,9,#,#,20,15,#,#,7,#,#"
console.log(deserialize(text).right.value);   // 20
```

Both functions follow the same preorder, so they agree on the order. Plain preorder without `#` markers would not work, because you could not tell where the left subtree ends.

A BFS-based alternative (level order with `null` markers) is what LeetCode's own input format uses, such as `[1,2,3,null,null,4,5]`.

## Part C: flatten a tree to a linked list (LeetCode 114)

Rewire the tree in place so it becomes a right-leaning chain in preorder order. The trick is to process in reverse preorder (right, left, node), keeping a `previous` pointer.

```js
function flatten(root) {
  let previous = null;
  function walk(node) {
    if (node === null) return;
    walk(node.right);                  // reverse preorder: right first
    walk(node.left);
    node.right = previous;             // attach the already-flattened rest
    node.left = null;
    previous = node;
  }
  walk(root);
}
```

## Part D: subtree of another tree (LeetCode 572)

Is `sub` a subtree of `root`? Check `isSameTree` (from the binary trees lesson) at every node of `root`.

```js
function isSubtree(root, sub) {
  const isSame = (a, b) => {
    if (a === null && b === null) return true;
    if (a === null || b === null) return false;
    return a.value === b.value && isSame(a.left, b.left) && isSame(a.right, b.right);
  };
  if (root === null) return sub === null;
  return isSame(root, sub) || isSubtree(root.left, sub) || isSubtree(root.right, sub);
}
```

That is O(m times n). A faster way: serialise both trees and check whether one string contains the other (with markers so that "12" does not match "2"; wrap each value like `,12,`).

## Dry run: buildTree([3, 9, 20, 15, 7], [9, 3, 15, 20, 7])

| Call (inorder range) | preIndex | Root | Split point in inorder | Next |
| --- | --- | --- | --- | --- |
| build(0, 4) | 0 | 3 | index 1 | left: build(0, 0), right: build(2, 4) |
| build(0, 0) | 1 | 9 | index 0 | both children empty |
| build(2, 4) | 2 | 20 | index 3 | left: build(2, 2), right: build(4, 4) |
| build(2, 2) | 3 | 15 | index 2 | leaf |
| build(4, 4) | 4 | 7 | index 4 | leaf |

## How to spot it

- Two traversal arrays are given and you must rebuild the tree.
- "Serialise", "deserialise", "encode", "store a tree".
- "Flatten", "convert a tree to a list in place".
- "Is one tree contained in another?"

## Variations

- <b>BST from preorder only</b> (LeetCode 1008): the BST rule replaces the need for inorder; use value bounds.
- <b>Serialise a BST</b> (449): no markers needed, because the rule tells the shape.
- <b>N-ary tree serialisation</b> (428): store the number of children.
- <b>Construct from level order</b>: use a queue.

## Mistakes people make

- Building the right subtree before the left when using preorder.
- Using `indexOf` inside the recursion and getting O(n squared).
- Slicing arrays in every call, which costs O(n) each. Pass index bounds instead.
- Serialising without a marker for null, making the string ambiguous.
- Splitting on a comma but forgetting negative numbers or multi-digit values are fine, since the text is separated by commas.

## Complexity

- Build from two traversals with a Map: O(n) time, O(n) space.
- Serialise and deserialise: O(n) time and space.
- Flatten: O(n) time, O(h) recursion space.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 105 | Construct Binary Tree from Preorder and Inorder Traversal | Medium | Root, split, recurse |
| 106 | Construct Binary Tree from Inorder and Postorder Traversal | Medium | Read postorder backwards |
| 297 | Serialize and Deserialize Binary Tree | Hard | Preorder with markers |
| 114 | Flatten Binary Tree to Linked List | Medium | Reverse preorder |
| 572 | Subtree of Another Tree | Easy | Same-tree check at each node |
| 1008 | Construct Binary Search Tree from Preorder Traversal | Medium | Value bounds |

## Explain it back

<details>
<summary>1. Why is the first item of preorder always the root?</summary>

Preorder visits the node before its children, so the first node visited overall is the root.
</details>

<details>
<summary>2. How does inorder tell you the sizes of the left and right subtrees?</summary>

Everything before the root's position is the left subtree and everything after is the right subtree, so the position gives the sizes.
</details>

<details>
<summary>3. Why build the left subtree before the right when using preorder?</summary>

Preorder lists all of the left subtree's nodes before the right subtree's nodes, so the next items in the list belong to the left.
</details>

<details>
<summary>4. Why does serialising need a marker for empty children?</summary>

Without it you cannot tell where a subtree ends, so different tree shapes could produce the same string.
</details>

<details>
<summary>5. Why use a Map from value to inorder index?</summary>

It finds the root's position in O(1) instead of O(n), turning O(n squared) into O(n).
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Preorder | Root first |
| Inorder | Left, root, right |
| Postorder | Root last |
| Two orders needed | Preorder or postorder, plus inorder |
| Split point | Root's index in inorder |
| `#` marker | Stands for a null child when serialising |
| Index bounds | Pass `low`, `high` instead of slicing |
| Reverse preorder | Right, left, node; used to flatten |
| Time | O(n) with a Map |

Next: <b>Tries</b>, a tree built from letters that makes prefix search fast.
