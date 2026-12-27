<callout icon="" color="blue_bg">
<b>In one line.</b> A linked list is a chain of nodes where each node holds a value and a pointer to the next one; you cannot jump to the middle, so every problem is about moving pointers carefully.
</callout>

## The problem

Think of a treasure hunt. Each clue tells you where the next clue is hidden. You cannot skip ahead to clue 7. You must follow clues 1 to 6 first.

That is a linked list. Its strength is that adding or removing a node in the middle only changes one or two pointers, with no shifting of everything else. Its weakness is that finding the 7th node means walking there.

## The picture

```
head
  |
  v
 [1 | *]--->[2 | *]--->[3 | *]--->null
```

Each node has a `value` and a `next` pointer. The last node's `next` is `null`. You only ever hold the <b>head</b>, and walk from it.

```js
class ListNode {
  constructor(value, next = null) {
    this.value = value;
    this.next = next;
  }
}

// Build 1 -> 2 -> 3
const head = new ListNode(1, new ListNode(2, new ListNode(3)));
```

| Operation | Array | Linked list |
| --- | --- | --- |
| Read item i | O(1) | O(i), must walk |
| Insert or delete at the front | O(n) | O(1) |
| Insert or delete after a node you hold | O(n) | O(1) |
| Search by value | O(n) | O(n) |

## Walking a list

```js
function printList(head) {
  let current = head;
  while (current !== null) {
    console.log(current.value);
    current = current.next;        // step forward
  }
}
```

Think of `current` as your finger on the page. <b>Never move `head` itself</b> unless you mean to, or you lose the start of the list.

## Trick 1: the dummy head

Many problems change the first node (delete the head, merge two lists). That creates special cases. Avoid them by placing a fake node before the real head. Then every real node has a predecessor, and the answer is `dummy.next`.

```js
function removeValue(head, target) {
  const dummy = new ListNode(0, head);
  let current = dummy;
  while (current.next !== null) {
    if (current.next.value === target) {
      current.next = current.next.next;     // skip the node
    } else {
      current = current.next;
    }
  }
  return dummy.next;
}
```

Deleting a node means: take the node <i>before</i> it and make its `next` jump over it.

## Trick 2: reverse a list

Reverse (LeetCode 206). Walk the list and flip each arrow, keeping track of three things: where we came from (`previous`), where we are (`current`), and where we were going (`nextNode`, saved before we flip).

```js
function reverseList(head) {
  let previous = null;
  let current = head;
  while (current !== null) {
    const nextNode = current.next;    // save the way forward
    current.next = previous;          // flip the arrow
    previous = current;               // move both fingers forward
    current = nextNode;
  }
  return previous;                    // new head
}
```

Dry run on 1, 2, 3:

| Step | previous | current | After flip |
| --- | --- | --- | --- |
| Start | null | 1 | |
| 1 | 1 | 2 | 1 points to null |
| 2 | 2 | 3 | 2 points to 1 |
| 3 | 3 | null | 3 points to 2; return 3 |

The recursive version trusts the rest of the list to be reversed and then fixes one link:

```js
function reverseListRecursive(head) {
  if (head === null || head.next === null) return head;
  const newHead = reverseListRecursive(head.next);   // reverses everything after head
  head.next.next = head;                              // the next node points back to head
  head.next = null;
  return newHead;
}
```

See both in the [reverse-linked-list in-depth visual](/deep-dive/reverse-linked-list).

## Trick 3: fast and slow pointers

Two fingers: `slow` moves one step, `fast` moves two. When `fast` reaches the end, `slow` is at the middle. See the [fast-slow-pointers in-depth visual](/deep-dive/fast-slow-pointers).

```js
function middleNode(head) {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}
```

### Detect a cycle (LeetCode 141)

If the list loops back on itself, a fast runner eventually laps the slow one. If there is no cycle, fast just reaches `null`.

```js
function hasCycle(head) {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;    // they met: there is a loop
  }
  return false;
}
```

### Find where the cycle starts (LeetCode 142)

After the two meet, put one pointer back at the head. Move both one step at a time. They meet at the start of the cycle. (This works because of the distances: the distance from the head to the cycle start equals the distance from the meeting point onward to the start, around the loop.)

```js
function detectCycle(head) {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let finder = head;
      while (finder !== slow) {
        finder = finder.next;
        slow = slow.next;
      }
      return finder;                   // start of the cycle
    }
  }
  return null;
}
```

## Trick 4: merge two sorted lists (LeetCode 21)

Use a dummy head and always attach the smaller front node. See [merge-two-sorted-lists](/deep-dive/merge-two-sorted-lists).

```js
function mergeTwoLists(first, second) {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (first !== null && second !== null) {
    if (first.value <= second.value) {
      tail.next = first;
      first = first.next;
    } else {
      tail.next = second;
      second = second.next;
    }
    tail = tail.next;
  }
  tail.next = first !== null ? first : second;    // attach whatever is left
  return dummy.next;
}
```

## Trick 5: remove the nth node from the end (LeetCode 19)

Put one pointer n steps ahead of the other. When the front reaches the end, the back one is just before the node to remove. This avoids counting the length first. See [remove-nth-from-end](/deep-dive/remove-nth-from-end).

```js
function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let ahead = dummy;
  let behind = dummy;
  for (let i = 0; i < n; i++) ahead = ahead.next;      // create a gap of n
  while (ahead.next !== null) {
    ahead = ahead.next;
    behind = behind.next;
  }
  behind.next = behind.next.next;                       // skip the target
  return dummy.next;
}
```

## Trick 6: palindrome list and reorder (LeetCode 234, 143)

Combine the tools: find the middle (fast and slow), reverse the second half, then compare or interleave the two halves.

```js
function isPalindrome(head) {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  let second = reverseList(slow);                 // from the middle onward
  let first = head;
  while (second !== null) {
    if (first.value !== second.value) return false;
    first = first.next;
    second = second.next;
  }
  return true;
}
```

## Trick 7: add two numbers stored as lists (LeetCode 2)

Digits are stored in reverse order, one per node. Walk both lists together, add digit by digit with a carry, and build a new list behind a dummy head.

```js
function addTwoNumbers(first, second) {
  const dummy = new ListNode(0);
  let tail = dummy;
  let carry = 0;
  while (first !== null || second !== null || carry > 0) {
    const sum = (first ? first.value : 0) + (second ? second.value : 0) + carry;
    carry = Math.floor(sum / 10);
    tail.next = new ListNode(sum % 10);
    tail = tail.next;
    first = first ? first.next : null;
    second = second ? second.next : null;
  }
  return dummy.next;
}
```

<details>
<summary>Same in Java: reverse a list</summary>

```java
public ListNode reverseList(ListNode head) {
    ListNode previous = null, current = head;
    while (current != null) {
        ListNode nextNode = current.next;
        current.next = previous;
        previous = current;
        current = nextNode;
    }
    return previous;
}
```
</details>

## How to spot it

- The input is described as nodes or a `head`.
- "In O(1) extra space" on a list.
- "Middle", "cycle", "nth from the end", "reverse", "merge".
- You need to insert or remove without shifting.

## Mistakes people make

- Losing the rest of the list by changing `current.next` before saving it.
- Forgetting that `head` can be `null` (an empty list).
- Not using a dummy head, then special-casing the first node.
- Infinite loops from forgetting to advance `current`.
- Checking `fast.next.next` when `fast.next` is null. Always check `fast` and `fast.next` first.
- Cycles: a loop on a list that has a cycle never ends. Detect before walking.

## Complexity

- Walking, reversing, finding the middle, cycle detection: O(n) time, O(1) space.
- Merging two lists: O(m + n) time, O(1) space (it rewires nodes).
- Recursive reverse: O(n) stack space.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 206 | Reverse Linked List | Easy | Three-finger reverse |
| 21 | Merge Two Sorted Lists | Easy | Dummy head |
| 141 | Linked List Cycle | Easy | Fast and slow |
| 876 | Middle of the Linked List | Easy | Fast and slow |
| 19 | Remove Nth Node From End of List | Medium | Gap of n |
| 234 | Palindrome Linked List | Easy | Middle, reverse, compare |
| 143 | Reorder List | Medium | Middle, reverse, interleave |
| 2 | Add Two Numbers | Medium | Carry |
| 142 | Linked List Cycle II | Medium | Cycle start |
| 25 | Reverse Nodes in k-Group | Hard | Reverse in chunks |

## Explain it back

<details>
<summary>1. Why is inserting into a linked list O(1) but finding an item O(n)?</summary>

Inserting after a node you already hold only changes pointers. Finding needs a walk from the head because there is no index.
</details>

<details>
<summary>2. What is a dummy head and why use it?</summary>

A fake node placed before the real head. Every real node then has a predecessor, so deleting or inserting at the front needs no special case.
</details>

<details>
<summary>3. What are the three variables when reversing a list?</summary>

`previous`, `current`, and a saved `nextNode`, so the arrow can be flipped without losing the rest.
</details>

<details>
<summary>4. How does fast and slow find the middle?</summary>

Fast moves two steps for every one of slow. When fast reaches the end, slow has covered half the distance.
</details>

<details>
<summary>5. How does the same idea detect a cycle?</summary>

In a loop, the fast pointer eventually catches the slow one from behind. Without a loop, fast reaches null.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Node | Value plus a `next` pointer |
| Head | The first node, your only handle |
| Dummy head | A fake node before the head |
| Walk | `current = current.next` |
| Reverse | Save next, flip, advance |
| Fast and slow | Two steps vs one step |
| Gap of n | Front pointer n ahead for "nth from end" |
| Cycle | A node points back into the list |
| Time | O(n), space O(1) |

Next: <b>Stacks</b>, a structure where you only touch the top.
