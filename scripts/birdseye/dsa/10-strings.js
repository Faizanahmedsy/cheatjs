BE.chapter({
  n: 10, title: "Strings and tries", lines: ["Strings", "and tries"],
  topics: [["palindromes", "anagrams", "trie"], ["autocomplete", "KMP", "rolling hash"]],
  example: "Running example: the search box and the name list of Billu's shop",
  blurb: "Palindromes from the middle, anagrams by counting, the trie for prefixes, autocomplete, and two ways to find a word in a long text.", lesson: "tries",
  covers: "strings are immutable, palindrome check and longest palindromic substring, expand around center, anagrams, frequency arrays, trie insert and search, prefix search and autocomplete, KMP prefix function, Rabin-Karp rolling hash",
  intro: "A string is an array of letters, so everything you know still works. But strings have their own classics: read it backwards, mix the letters, find all words with this start.",
  points: ["Why adding letters in a loop is slow", "Start a palindrome in the middle", "Two words, the same letters", "A tree where words share their beginning", "Search without ever stepping back"],
  scenes: [
    {
      name: "Palindromes", h2: "Palindrome: grow from the middle",
      simple: "Throw a stone into water: the circle grows to both sides at the same speed. Start at a letter and grow while the left and the right letter are the same.",
      tech: "**Check** a palindrome: two pointers from both ends, O(n), O(1) memory. **Longest palindromic substring**: every letter can be the middle, and every gap between two letters too: **2n - 1** centres. Grow from each one: **O(n²)** time, O(1) memory. That is what interviewers expect. **Manacher** needs O(n), but nobody asks for it in full. In most languages strings are **immutable**: `s += c` in a loop can copy everything again, O(n²) in Java or Python. Collect in a list and `join` at the end. JavaScript engines often optimise this.",
      say: "I expand around each of the 2n minus 1 centres, O(n squared) time and constant space. For building strings I collect parts and join them, because strings are immutable.",
      draw: k => `
        ${k.cells('c', 'xracecary'.split(''), -432, -260, 92, { h: 92, fs: 44, gap: 4 })}
        ${k.ring('r0', -56, -268, 112, 108, k.C.green, 8)}${k.ring('r1', -152, -268, 304, 108, k.C.green, 8)}${k.ring('r2', -248, -268, 496, 108, k.C.green, 8)}${k.ring('r3', -344, -268, 688, 108, k.C.green, 8)}
        ${k.seq('t', 0, -100, ['start: e', 'c = c', 'a = a', 'r = r', 'x and y: stop'], 's38')}
        ${[['a letter', 'racecar', 'lgreen'], ['a gap', 'ab|ba', 'lblue']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 470, -55, 450, 100, k.in(-350 + i * 470, 5, n, 's34') + k.in(-140 + i * 470, 7, d, 's38 m'), k.C[c])).join('')}
        ${k.code('q', -460, 75, ['let l = i, r = i    // gap: r = i + 1', 'while (s[l] && s[l] === s[r]) { l--; r++ }'], 800, 29)}
        ${k.t('e', 0, 275, 'two kinds of middle: a letter and a gap', 's38 cg')}`,
      anim: a => { a.pop('c_0 c_1 c_2 c_3 c_4 c_5 c_6 c_7 c_8', 0.4, 0.06); a.draw('r0', 1.4, 0.3); a.seq('t', 0, 1.5); a.out('r0', 2.4); a.draw('r1', 2.4, 0.3); a.seq('t', 1, 2.4); a.out('r1', 3.4); a.draw('r2', 3.4, 0.3); a.seq('t', 2, 3.4); a.out('r2', 4.4); a.draw('r3', 4.4, 0.3); a.seq('t', 3, 4.4); a.flash('c_0 c_8', 5.4, 'terra', 3); a.seq('t', 4, 5.4); a.pop('k0', 6.6); a.pop('k1', 7.2); a.pop('q', 8); a.fin('e', 9.4); }
    },
    {
      name: "Anagrams", h2: "Anagrams: count the letters",
      simple: "Two boxes of letter tiles. Do not try all orders. Count: how many A, how many B? The same numbers mean the same box.",
      tech: "\"listen\" and \"silent\" are **anagrams**. Sorting both costs O(n log n). Counting costs **O(n)**: an array of 26 numbers for a to z, or a map for all characters. Trick: plus one for the first word, minus one for the second. All zero means yes. **Group anagrams**: use the sorted word, or the 26 counts, as the **key** of a map. **Find all anagrams** of `p` in a long text: a window with the fixed length of `p` that slides, one letter in, one out. Compare the counters: O(26·n), or keep the number of matching letters: O(n).",
      say: "I compare letter counts with an array of 26, O(n). To group anagrams the count or the sorted word is the map key. To find them in a text I slide a fixed window and update two counters per step.",
      draw: k => {
        const W = ['listen', 'silent'], L = ['e', 'i', 'l', 'n', 's', 't'];
        return W.map((w, r) => k.cells('w' + r, w.split(''), -440, -300 + r * 100, 72, { h: 72, fs: 38, fill: r ? k.C.lamber : k.C.lblue })).join('') + L.map((l, i) => k.t('l' + i, 90 + i * 66, -265, l, 's34 m cd') + k.box('b' + i, 62 + i * 66, -240, 56, 60, '', k.C.card, 8) + k.seq('n' + i, 90 + i * 66, -197, ['1', '0'], 's34 m ns')).join('') + k.t('z', 255, -130, 'all zero: yes', 's32 cg') +
          k.box('g', -460, -60, 920, 130, k.in(-345, -10, 'group them:', 's32') + k.in(-345, 36, 'key = sorted word', 's26 cd') + k.in(120, 12, '"eilnst": listen, silent, enlist', 's31 m'), k.C.lgreen) +
          k.t('h', -455, 130, 'in a long text:', 's28 st') + k.cells('x', 'cbaebabacd'.split(''), -210, 95, 62, { h: 60, fs: 32 }) + k.ring('f', -216, 87, 198, 76, k.C.terra, 7) + k.t('f1', 0, 220, 'one letter in, one letter out', 's32 cd') + k.t('e', 0, 295, 'do not sort, count', 's40 cg');
      },
      anim: a => { a.pop('w0_0 w0_1 w0_2 w0_3 w0_4 w0_5', 0.4, 0.06); a.fin('l0 l1 l2 l3 l4 l5', 1.2); a.pop('b0 b1 b2 b3 b4 b5', 1.2, 0.05); for (let i = 0; i < 6; i++) a.seq('n' + i, 0, 1.9); a.pop('w1_0 w1_1 w1_2 w1_3 w1_4 w1_5', 3, 0.06); for (let i = 0; i < 6; i++) a.seq('n' + i, 1, 3.8); a.fin('z', 4.4); a.pop('g', 5.4); a.fin('h', 6.6); a.pop('x_0 x_1 x_2 x_3 x_4 x_5 x_6 x_7 x_8 x_9', 6.7, 0.04); a.draw('f', 7.3, 0.4); a.fin('f1', 7.8); a.mv('f', 8, 62, 0, 0.4); a.mv('f', 8.6, 124, 0, 0.4); a.mv('f', 9.2, 372, 0, 0.6); a.fin('e', 10); }
    },
    {
      name: "Trie", h2: "A trie: words share their beginning",
      simple: "In a phone book all names with \"Sh\" stand together. In a trie, \"tea\", \"team\" and \"ten\" walk the same first steps and part only where they are different.",
      tech: "Each node has up to 26 children, one per letter, and a flag **\"a word ends here\"**. Insert, search and `startsWith` cost **O(length of the word)**, no matter how many words are stored. A hash map also finds a whole word in O(L), but it cannot answer \"**all words that start with** te\". Price: memory, since each node has pointers. Fixes: a map for the children instead of 26 places, or a **compressed** trie (radix tree). Without the flag you could not see the difference between the word \"tea\" and the start of \"team\".",
      say: "A trie gives insert, search and prefix lookup in O(word length), independent of the number of words. The end flag separates full words from prefixes. The cost is memory.",
      draw: k => {
        const P = { r: [0, -290, ''], t: [0, -200, 't'], e: [0, -110, 'e'], a: [-120, -20, 'a'], n: [120, -20, 'n'], m: [-120, 70, 'm'] };
        return [['r', 't'], ['t', 'e'], ['e', 'a'], ['e', 'n'], ['a', 'm']].map(([x, y]) => k.line(x + y, P[x][0], P[x][1] + 34, P[y][0], P[y][1] - 34, k.C.ink, 5)).join('') + Object.entries(P).map(([n, [x, y, l]]) => k.node('n' + n, x, y, l, 36, k.C.lblue, 40)).join('') +
          [['a', -80], ['n', 160], ['m', -80]].map(([n, x]) => k.ok('o' + n, x - 10 + (n === 'n' ? 8 : 0), P[n][1] - 30, 18)).join('') +
          [['tea', 'lgreen'], ['team', 'lgreen'], ['ten', 'lgreen']].map(([w, c], i) => k.pill('w' + i, -370, -260 + i * 80, w, k.C[c], 36, true)).join('') + k.t('wn', -370, 0, 'three words,', 's28 cd') + k.t('wn2', -370, 38, '5 letters stored', 's28 cg') +
          k.box('q', 220, -290, 240, 120, k.in(340, -240, 'startsWith', 's28 m') + k.in(340, -196, '"te": yes', 's32 cg'), k.C.lamber) + k.box('q2', 220, -150, 240, 120, k.in(340, -100, 'search', 's28 m') + k.in(340, -56, '"te": no flag', 's30 ct'), k.C.lamber) +
          k.t('t', 0, 180, 'a million words? still only the length of your word', 's32') + k.t('e', 0, 260, 'a map finds words, a trie finds beginnings', 's38 cg');
      },
      anim: a => { a.pop('nr', 0.4); a.pop('w0', 0.8); a.draw('rt', 1.2, 0.2); a.pop('nt', 1.3); a.draw('te', 1.6, 0.2); a.pop('ne', 1.7); a.draw('ea', 2, 0.2); a.pop('na', 2.1); a.pop('oa', 2.5); a.pop('w1', 3.2); a.flash('nt ne na', 3.5, 'green', 1); a.draw('am', 4, 0.2); a.pop('nm', 4.1); a.pop('om', 4.5); a.pop('w2', 5.2); a.flash('nt ne', 5.5, 'green', 1); a.draw('en', 6, 0.2); a.pop('nn', 6.1); a.pop('on', 6.5); a.fin('wn wn2', 7); a.pop('q', 7.6); a.pop('q2', 8.2); a.fin('t', 9); a.fin('e', 9.8); }
    },
    {
      name: "Autocomplete", h2: "Autocomplete: the best five",
      simple: "You say \"pho\". The shopkeeper does not list every word he knows. He says the three that most people wanted today.",
      tech: "Walk to the node of the prefix: O(L). Then collect the words below with **DFS**. That can be many, so store the **top 5** of each subtree **in the node**: reading is then O(L), and only the update costs more. Real systems build this list offline from the search logs, every few minutes or hours, and keep it in memory or Redis. **Word search in a grid**: put all words into a trie and walk through the grid with DFS. The trie tells you early that no word starts like this: **pruning**. For typing mistakes use the **edit distance**.",
      say: "I walk to the prefix node and return a precomputed top five stored at the node, so a lookup is O(prefix length). The rankings are rebuilt offline from search logs.",
      draw: k => `
        ${k.box('i', -460, -310, 330, 74, k.in(-370, -262, 'pho', 's38 m'), k.C.card, 37)}
        ${[['phone', '9,100'], ['phone case', '7,400'], ['photo frame', '2,300']].map(([w, n], i) => k.box('r' + i, -460, -220 + i * 74, 330, 64, k.in(-335, -178 + i * 74, w, 's28') + k.in(-190, -178 + i * 74, n, 's24 m cd'), k.C.lgreen, 10)).join('')}
        ${[['p', 60, -270], ['h', 160, -270], ['o', 260, -270]].map(([l, x, y], i) => k.node('n' + i, x, y, l, 36, k.C.lblue, 36) + (i ? k.line('l' + i, x - 64, y, x - 36, y, k.C.ink, 5) : '')).join('')}
        ${k.box('t', 130, -205, 330, 130, k.in(295, -160, 'the node knows', 's28 cd') + k.in(295, -110, 'its best five', 's36'), k.C.focus)}${k.arrow('a', 122, -140, -122, -140, k.C.green, 6)}
        ${[['grid of letters', 'trie + DFS: stop early', 'lblue'], ['typing mistake', 'edit distance', 'lamber'], ['new numbers', 'built again offline', 'lpurple']].map(([n, d, c], i) => k.box('k' + i, -460 + i * 310, 35, 296, 115, k.in(-312 + i * 310, 84, n, 's32') + k.in(-312 + i * 310, 128, d, 's25 cd'), k.C[c])).join('')}
        ${k.t('q', 0, 205, 'reading a million times, writing once an hour', 's32')}${k.t('e', 0, 285, 'do the work before the question comes', 's38 cg')}`,
      anim: a => { a.pop('i', 0.4); a.pop('n0', 1); a.draw('l1', 1.4, 0.2); a.pop('n1', 1.5); a.draw('l2', 1.9, 0.2); a.pop('n2', 2); a.fill('n2', 2.6, 'focus'); a.pop('t', 3); a.arr('a', 3.8, 0.4); a.pop('r0', 4.2); a.pop('r1', 4.5); a.pop('r2', 4.8); a.pop('k0', 6); a.pop('k1', 6.6); a.pop('k2', 7.2); a.fin('q', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "KMP", h2: "KMP: never step back in the text",
      simple: "You look for \"abab\". You have seen \"aba\", and then the wrong letter. Do not start from zero: the last \"a\" can already be the first letter of the next try.",
      tech: "The simple search tries every start: O(n·m) in the worst case. **KMP** first makes a table for the **pattern**: for each place, how long is the longest **prefix that is also a suffix**. For `ababc`: 0, 0, 1, 2, 0. If a letter does not match after `j` letters, do not go back in the text. Set `j = table[j - 1]` and go on. The text pointer only moves forward: **O(n + m)**. Good to know for: \"is `t` a repeated pattern?\", and the shortest palindrome. In real code just write `text.indexOf(p)`.",
      say: "KMP precomputes the longest proper prefix that is also a suffix for each position. On a mismatch the pattern index falls back, the text index never does, so the search is O(n plus m).",
      draw: k => `
        ${k.t('l0', -455, -240, 'text', 's28 st cd')}${k.cells('t', 'abababc'.split(''), -340, -290, 82, { h: 76, fs: 38 })}
        ${k.t('l1', -455, -140, 'word', 's28 st cd')}${k.cells('p', 'ababc'.split(''), -340, -190, 82, { h: 76, fs: 38, fill: k.C.lamber })}
        ${k.t('l2', -455, -52, 'table', 's28 st cd')}${k.cells('n', [0, 0, 1, 2, 0], -340, -95, 82, { h: 64, fs: 34, fill: k.C.lblue })}
        ${k.no('x', 28, -200, 24)}${k.seq('s', 330, -170, ['abab fits', 'c is not a', 'keep "ab"', 'go on'], 's32')}${k.pill('j', 330, -80, 'j: 4 to 2', k.C.focus, 34, true)}
        ${k.box('a', -460, 5, 450, 110, k.in(-235, 52, 'simple way', 's32') + k.in(-235, 96, 'back to the start: n x m', 's28 ct'), k.C.lterra)}${k.box('b', 10, 5, 450, 110, k.in(235, 52, 'KMP', 's32') + k.in(235, 96, 'never back: n + m', 's28 cg'), k.C.lgreen)}
        ${k.t('q', 0, 180, 'the table: longest start that is also an end', 's34')}${k.t('q2', 0, 230, 'abab: "ab" is both, so 2', 's32 m cd')}
        ${k.t('e', 0, 305, 'use what you already know', 's40 cg')}`,
      anim: a => { a.fin('l0', 0.4); a.pop('t_0 t_1 t_2 t_3 t_4 t_5 t_6', 0.5, 0.05); a.fin('l1', 1.2); a.pop('p_0 p_1 p_2 p_3 p_4', 1.3, 0.05); a.fin('l2', 2); a.pop('n_0 n_1 n_2 n_3 n_4', 2.1, 0.05); for (let i = 0; i < 4; i++) a.fill(`t_${i} p_${i}`, 3 + i * 0.3, 'lgreen'); a.seq('s', 0, 4.1); a.pop('x', 4.7); a.seq('s', 1, 4.7); a.flash('n_3', 5.4, 'terra', 3); a.pop('j', 5.7); a.seq('s', 2, 5.7); a.out('x', 6.3); a.mv('p_0 p_1 p_2 p_3 p_4', 6.4, 164, 0, 0.6); a.seq('s', 3, 7); a.fill('p_2 t_4 p_3 t_5 p_4 t_6', 7.2, 'lgreen'); a.pop('a', 7.9); a.pop('b', 8.4); a.fin('q', 9.2); a.fin('q2', 9.6); a.fin('e', 10.4); }
    },
    {
      name: "Rolling hash", h2: "Rolling hash: one number for a word",
      simple: "Instead of comparing whole number plates, you compare only their sum. When a car leaves and another comes, you subtract one and add one, and you do not count everything again.",
      tech: "**Rabin-Karp** gives each piece of text one number, for example `h = (h · B + letter) mod M`. When the window moves, the new number costs only **O(1)**: take away the first letter times `Bᵐ⁻¹`, multiply by `B`, add the new letter. Only if the numbers are the same, compare the letters, because two different texts can have the same number (**collision**). On average O(n + m). It shines when you look for **many** patterns of the same length, or for repeated parts: plagiarism, duplicate DNA pieces, `rsync`. Use a big prime for `M`.",
      say: "Rabin-Karp keeps a polynomial hash of the window and updates it in O(1) per step. Equal hashes are verified by comparing characters. It is ideal for many patterns or for duplicate substrings.",
      draw: k => `
        ${k.cells('c', [3, 1, 4, 1, 5, 9, 2], -400, -290, 100, { h: 86, fs: 42, gap: 6, fill: k.C.lblue })}${k.ring('w', -408, -298, 328, 102, k.C.green, 8)}
        ${k.seq('h', 0, -120, ['3 1 4  =  314', '1 4 1  =  (314 - 300) x 10 + 1  =  141', '4 1 5  =  (141 - 100) x 10 + 5  =  415'], 's38 m')}
        ${k.box('s', -460, -70, 296, 110, k.in(-312, -22, 'take away', 's32') + k.in(-312, 22, 'the first one', 's27 cd'), k.C.lterra)}${k.box('m', -150, -70, 296, 110, k.in(-2, -22, 'shift', 's32') + k.in(-2, 22, 'x 10', 's27 cd m'), k.C.lamber)}${k.box('p', 160, -70, 300, 110, k.in(310, -22, 'add', 's32') + k.in(310, 22, 'the new one', 's27 cd'), k.C.lgreen)}
        ${k.t('t', 0, 105, 'three small steps, no matter how long the word is', 's32')}
        ${k.box('q', -460, 135, 920, 90, k.in(0, 191, 'same number? now compare the letters: it can be chance', 's32'), k.C.focus)}
        ${k.t('e', 0, 295, 'good for many words at once', 's38 cg')}`,
      anim: a => { a.pop('c_0 c_1 c_2 c_3 c_4 c_5 c_6', 0.4, 0.07); a.draw('w', 1.3, 0.4); a.seq('h', 0, 1.8); a.pop('s', 3); a.pop('m', 3.4); a.pop('p', 3.8); a.mv('w', 4.4, 106, 0, 0.5); a.dim('c_0', 4.4); a.seq('h', 1, 4.9); a.mv('w', 6.2, 212, 0, 0.5); a.dim('c_1', 6.2); a.seq('h', 2, 6.7); a.fin('t', 7.6); a.pop('q', 8.4); a.fin('e', 9.6); }
    }
  ],
  qa: [
    ["How many centres does a string of n letters have?", "2n - 1: each letter and each gap."],
    ["Best way to test if two words are anagrams?", "Count the letters: O(n)."],
    ["What can a trie do that a hash map cannot?", "Find all words with a given beginning."],
    ["Why does KMP not go back in the text?", "Its table says how much of the match can be kept."],
    ["Two hashes are the same in Rabin-Karp. Is it a match?", "Not for sure. Compare the letters."]
  ]
});
