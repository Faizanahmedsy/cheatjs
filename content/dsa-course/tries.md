<callout icon="" color="blue_bg">
<b>In one line.</b> A trie (prefix tree) stores words letter by letter along a path, so words that share a beginning share nodes, which makes "does any word start with this?" and autocomplete fast.
</callout>

## The problem

When a student types "rec" into the Billu Class search box, the site should instantly suggest "recursion", "reduce", "react" and so on. A list of 50,000 course titles checked with `startsWith` is O(n times length) per keystroke. A trie finds all the matches by walking just three letters.

## The picture

A trie is a tree where each edge is a letter. A word is a path from the root to a node marked "word ends here".

```
           (root)
          /      \
         c        d
         |        |
         a        o
        / \       |
       r   t*     g*
       |
       d*
```

A `*` shows where a word ends. This trie holds "cat", "card" (c-a-r-d) and "dog". The path c-a is shared by "cat" and "card". That sharing is the point. See it grow in the [trie in-depth visual](/deep-dive/trie).

| Operation | Cost |
| --- | --- |
| Insert a word of length L | O(L) |
| Search for a word | O(L) |
| Check if any word starts with a prefix | O(L) |

The cost depends on the word's length, not on how many words are stored. That is the trie's big advantage.

## The implementation

Each node holds its children (a Map from letter to node) and a flag for the end of a word.

```js
class TrieNode {
  constructor() {
    this.children = new Map();      // letter -> TrieNode
    this.isWord = false;            // does a word end here?
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word) {
    let node = this.root;
    for (const letter of word) {
      if (!node.children.has(letter)) node.children.set(letter, new TrieNode());
      node = node.children.get(letter);
    }
    node.isWord = true;
  }

  search(word) {
    const node = this.walk(word);
    return node !== null && node.isWord;           // a full word, not just a prefix
  }

  startsWith(prefix) {
    return this.walk(prefix) !== null;             // any word with this beginning
  }

  walk(text) {
    let node = this.root;
    for (const letter of text) {
      if (!node.children.has(letter)) return null;
      node = node.children.get(letter);
    }
    return node;
  }
}

const trie = new Trie();
["cat", "card", "dog"].forEach((w) => trie.insert(w));
console.log(trie.search("car"));        // false: "car" is only a prefix
console.log(trie.startsWith("car"));    // true
console.log(trie.search("card"));       // true
```

The difference between `search` and `startsWith` is the `isWord` flag. This is LeetCode 208.

For lowercase letters only, children can be an array of 26 slots (`new Array(26).fill(null)`) instead of a Map. It is a bit faster and uses more memory per node.

## Why not just a hash set of words?

| Need | Hash set | Trie |
| --- | --- | --- |
| Is this exact word present? | O(L) | O(L) |
| Does any word start with this prefix? | O(n times L) scan | O(L) |
| List all words with a prefix | O(n times L) scan | O(L + number of results) |
| Wildcard such as `b.d` | Hard | Natural with DFS |
| Memory | Each word stored fully | Shared prefixes stored once |

If you only ever ask "is this word present?", a Set is simpler and smaller. Reach for a trie when <b>prefixes</b> matter.

## Pattern 1: wildcard search (LeetCode 211)

A search word may contain `.`, which matches any one letter. On a `.`, try every child with DFS.

```js
class WordDictionary {
  constructor() {
    this.root = new TrieNode();
  }
  addWord(word) {
    let node = this.root;
    for (const letter of word) {
      if (!node.children.has(letter)) node.children.set(letter, new TrieNode());
      node = node.children.get(letter);
    }
    node.isWord = true;
  }
  search(word) {
    const dfs = (node, index) => {
      if (index === word.length) return node.isWord;
      const letter = word[index];
      if (letter === ".") {
        for (const child of node.children.values()) {
          if (dfs(child, index + 1)) return true;        // try every possible letter
        }
        return false;
      }
      if (!node.children.has(letter)) return false;
      return dfs(node.children.get(letter), index + 1);
    };
    return dfs(this.root, 0);
  }
}

const dictionary = new WordDictionary();
dictionary.addWord("bad");
dictionary.addWord("dad");
console.log(dictionary.search("b.d"));   // true
console.log(dictionary.search(".a."));   // true
console.log(dictionary.search("bat"));   // false
```

## Pattern 2: autocomplete

Walk to the prefix node, then collect every word below it with DFS.

```js
function autocomplete(trie, prefix, limit = 3) {
  const start = trie.walk(prefix);
  if (start === null) return [];
  const results = [];
  function collect(node, path) {
    if (results.length >= limit) return;
    if (node.isWord) results.push(prefix + path);
    for (const [letter, child] of node.children) collect(child, path + letter);
  }
  collect(start, "");
  return results;
}

console.log(autocomplete(trie, "ca"));   // ["cat", "card"]
```

In real systems each node also stores its top few suggestions, so a lookup is O(L). System Design Module 13c ([typeahead](/system-design/module-13c)) shows how this scales.

## Pattern 3: word search on a grid with a trie (LeetCode 212, hard)

Find all words from a list that can be traced through a grid of letters, moving to adjacent cells without reusing one. Checking each word separately with DFS repeats a lot of work. Instead, build a trie of all the words and run <b>one</b> DFS from each cell that follows the trie. If the current path is not a prefix of any word, stop right away.

```js
function findWords(board, words) {
  const trie = new Trie();
  words.forEach((w) => trie.insert(w));
  const rows = board.length;
  const cols = board[0].length;
  const found = new Set();

  function dfs(row, col, node, path) {
    if (row < 0 || col < 0 || row >= rows || col >= cols) return;
    const letter = board[row][col];
    if (letter === "#" || !node.children.has(letter)) return;     // visited, or no word goes this way
    const next = node.children.get(letter);
    const newPath = path + letter;
    if (next.isWord) found.add(newPath);
    board[row][col] = "#";                                         // mark as used
    dfs(row + 1, col, next, newPath);
    dfs(row - 1, col, next, newPath);
    dfs(row, col + 1, next, newPath);
    dfs(row, col - 1, next, newPath);
    board[row][col] = letter;                                      // undo (backtracking)
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) dfs(r, c, trie.root, "");
  }
  return [...found];
}
```

The "mark, explore, unmark" steps are backtracking, which is the next part's theme. The trie lets one search serve every word at once.

## Pattern 4: longest common prefix (LeetCode 14)

Insert all words, then walk down from the root while the node has exactly one child and is not the end of a word. A simpler loop over characters also works, but the trie version generalises to "common prefix of any group".

## Dry run: insert "car" then "cat"

| Step | Action | Trie |
| --- | --- | --- |
| Insert c | New node under root | root - c |
| Insert a | New node | root - c - a |
| Insert r | New node, mark word end | root - c - a - r* |
| Insert c | Exists, reuse | same |
| Insert a | Exists, reuse | same |
| Insert t | New node under a, mark end | a has children r* and t* |

## How to spot it

- Words and prefixes: "starts with", "autocomplete", "type-ahead", "dictionary".
- Many words to match against one structure (word search II).
- Wildcards in words.
- Longest common prefix of many strings.
- XOR problems on numbers can use a trie of binary digits (advanced).

## Variations

- <b>Count words with a prefix</b>: store a counter on each node.
- <b>Replace words with roots</b> (LeetCode 648): find the shortest word in the dictionary that is a prefix.
- <b>Binary trie</b>: bits as letters, for maximum XOR of two numbers (LeetCode 421).
- <b>Compressed trie</b> (radix tree): merge chains of single-child nodes to save memory.

## Mistakes people make

- Forgetting the `isWord` flag, so `search("car")` returns true when only "card" was inserted.
- Creating a new node even when the letter already exists, losing earlier words.
- Not undoing the "used" mark in grid word search.
- Not deduplicating results in word search II.
- Using a trie where a plain Set would do.

## Complexity

- Insert, search, startsWith: O(L) where L is the word length.
- Space: up to O(total letters) in the worst case, less when prefixes are shared.
- Word search II: O(rows times cols times 4 to the power of the longest word) in the worst case, but heavily pruned in practice.

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 208 | Implement Trie (Prefix Tree) | Medium | Insert, search, startsWith |
| 211 | Design Add and Search Words Data Structure | Medium | Wildcard DFS |
| 212 | Word Search II | Hard | Trie plus grid DFS |
| 14 | Longest Common Prefix | Easy | Shared path |
| 1268 | Search Suggestions System | Medium | Autocomplete |
| 648 | Replace Words | Medium | Shortest prefix |

## Explain it back

<details>
<summary>1. What makes a trie faster than a list for prefix search?</summary>

Looking up a prefix just follows its letters, costing O(length of the prefix), no matter how many words are stored.
</details>

<details>
<summary>2. What is the `isWord` flag for?</summary>

It marks where a complete word ends, so you can tell "car" (a word) from "car" as only the start of "card".
</details>

<details>
<summary>3. How does a wildcard `.` change the search?</summary>

You branch: try every child of the current node and succeed if any path matches the rest of the word.
</details>

<details>
<summary>4. Why does Word Search II build a trie of the words?</summary>

One DFS from each cell can follow the trie and stop as soon as the path is not a prefix of any word, serving all words at once.
</details>

<details>
<summary>5. When is a hash set better than a trie?</summary>

When you only need exact word lookups, because a Set is simpler and uses less memory.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Trie | Tree where each edge is a letter |
| Node | A letter position with children |
| `isWord` | A word ends at this node |
| Prefix | The beginning of a word |
| `search` | Full word present |
| `startsWith` | Prefix present |
| Wildcard | `.` tries all children |
| Shared prefix | Stored once |
| Time | O(L) per operation |

Next: <b>Graphs</b>, trees without the rule that there is a single root and no loops.
