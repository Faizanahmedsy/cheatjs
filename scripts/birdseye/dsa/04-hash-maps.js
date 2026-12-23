BE.chapter({
  n: 4, title: "Hash maps: find it at once", lines: ["Hash maps:", "find it at once"],
  topics: [["hash function", "buckets", "collisions"], ["resize", "two sum", "set or map"]],
  example: "Running example: a coat check that gives you a number",
  blurb: "Hashing, collisions, resizing, Two Sum, counting and grouping.", lesson: "hashing",
  covers: "hash function, buckets, collisions, load factor and rehashing, two sum, frequency maps, group anagrams",
  intro: "The hash map is the most useful tool in coding interviews. When you think \"have I seen this before?\", the answer is usually a hash map or a set.",
  points: ["How a key becomes a slot number", "What happens when two keys want one slot", "Why the map grows", "Two Sum, counting and grouping"],
  scenes: [
    {
      name: "Hashing", h2: "A key becomes a slot number",
      simple: "At a coat check, a small machine reads your name and prints a hook number. The same name always gives the same number. So the attendant walks straight to your hook.",
      tech: "A **hash function** turns a key, such as a string, into a number. The map then uses `hash % capacity` to choose a **bucket**. A good function is fast, always gives the same result for the same key, and spreads keys evenly. Set, get and delete are **O(1) on average**. The order of buckets has no meaning, although JavaScript's `Map` also remembers the order of insertion.",
      say: "A hash map hashes the key to a bucket index, so lookup does not depend on the number of items. It is O(1) on average.",
      draw: k => { const h2 = (k, x, y, i) => `<text class="tx ns s26 cd m st" x="${x - 12}" y="${y}">${i}</text>`; return `
        ${k.pill('k1', -360, -220, '"ravi"', k.C.lamber, 34, true)}${k.pill('k2', -360, -80, '"meera"', k.C.lblue, 34, true)}${k.pill('k3', -360, 60, '"sana"', k.C.lpurple, 34, true)}
        ${k.box('h', -180, -200, 210, 240, k.in(-75, -110, 'hash', 's40') + k.in(-75, -65, 'function', 's32') + k.in(-75, 0, '% 5', 's34 m'), k.C.focus)}
        ${[0, 1, 2, 3, 4].map(i => k.box('b' + i, 190, -310 + i * 105, 250, 88, h2(k, 215, -255 + i * 105, i), k.C.card, 12)).join('')}
        ${k.dot('d1', -360, -220, k.C.amber, 16)}${k.dot('d2', -360, -80, k.C.blue, 16)}${k.dot('d3', -360, 60, k.C.purple, 16)}
        ${k.t('v1', 340, -44, 'ravi: 91', 's28')}${k.t('v2', 340, -254, 'meera: 78', 's28')}${k.t('v3', 340, 166, 'sana: 85', 's28')}
        ${k.t('q', -170, 150, 'get("ravi")', 's36 m')}
        ${k.t('e', 0, 330, 'same key, same slot, every time: O(1)', 's36 cg')}`; },
      anim: a => {
        a.pop('k1 k2 k3', 0.4, 0.2); a.pop('h', 1.2); a.pop('b0 b1 b2 b3 b4', 1.6, 0.08);
        [['d1', -220, -55, 'v1', 'b2'], ['d2', -80, -265, 'v2', 'b0'], ['d3', 60, 155, 'v3', 'b4']].forEach(([d, y, y2, v, b], i) => { const t = 2.8 + i * 1.5; a.fly(d, [[-290, y], [-75, -80], [200, y2]], t, 0.6); a.bump('h', t + 0.5, 1.06); a.fill(b, t + 1.2, 'lamber'); a.fin(v, t + 1.2); });
        a.fin('q', 7.6); a.fly('d1', [[-170, 110], [-75, -20], [200, -55]], 8, 0.5); a.fill('b2', 9, 'lgreen'); a.bump('v1', 9, 1.2); a.fin('e', 9.6);
      }
    },
    {
      name: "Collisions", h2: "Collision: two keys, one slot",
      simple: "Two people get the same hook number. No problem: the hook holds both coats, with name tags. The attendant looks at the two tags, not at the whole room.",
      tech: "Different keys can land in the same bucket. With **chaining**, each bucket holds a small list (Java turns long ones into a tree). With **open addressing**, the map tries the next free slot. The map always compares the **real key**, not only the hash. If all keys collide, lookup becomes **O(n)**. Strong hash functions with a random seed protect against attackers who try to cause this.",
      say: "Collisions are handled by chaining or probing. The average is O(1), and the worst case is O(n) when many keys share a bucket.",
      draw: k => `
        ${[0, 1, 2, 3].map(i => k.box('b' + i, -420, -290 + i * 115, 130, 90, k.in(-355, -233 + i * 115, i, 's36 m cd'), k.C.card, 12)).join('')}
        ${k.box('n1', -210, -175, 230, 90, k.in(-95, -118, 'ravi: 91', 's34'), k.C.lamber)}${k.box('n2', 110, -175, 230, 90, k.in(225, -118, 'tom: 66', 's34'), k.C.lblue)}
        ${k.arrow('a1', -288, -130, -215, -130)}${k.arrow('a2', 22, -130, 105, -130)}
        ${k.t('q', 60, -250, 'both keys hash to slot 1', 's30 ct')}
        ${k.t('f', 60, 0, 'get("tom")', 's36 m')}${k.t('f1', 60, 60, 'slot 1: is it ravi? no', 's32')}${k.t('f2', 60, 110, 'next: is it tom? yes, 66', 's32 cg')}
        ${k.pill('p1', -200, 245, 'average: O(1)', k.C.lgreen, 34)}${k.pill('p2', 200, 245, 'all in one slot: O(n)', k.C.lterra, 34)}
        ${k.t('e', 0, 340, 'a good hash function spreads the keys', 's30 cd')}`,
      anim: a => { a.pop('b0 b1 b2 b3', 0.4, 0.1); a.arr('a1', 1.2); a.pop('n1', 1.6); a.fin('q', 2.6); a.arr('a2', 3); a.pop('n2', 3.4); a.shake('b1', 3.8); a.fin('f', 5); a.fin('f1', 5.6); a.flash('n1', 5.7); a.fin('f2', 6.8); a.flash('n2', 6.9, 'green'); a.fill('n2', 7, 'lgreen'); a.pop('p1', 8); a.pop('p2', 8.5); a.fin('e', 9.2); }
    },
    {
      name: "Resize", h2: "When it gets crowded, it grows",
      simple: "A small coat room with too many coats is slow: every hook holds five of them. So the manager opens a bigger room and gives everybody a new hook.",
      tech: "The **load factor** is items ÷ buckets. When it passes a limit (0.75 in Java's HashMap), the map creates more buckets, usually double, and **rehashes** every key, because `hash % capacity` changes. This one operation is O(n), but it is rare, so insert is still **amortized O(1)**. If you know the size in advance, set the capacity early and avoid the copies.",
      say: "When the load factor passes a limit, the map doubles and rehashes, which keeps the buckets short. Insert stays amortized O(1).",
      draw: k => `
        ${k.t('h1', -290, -320, '4 slots', 's34')}${[0, 1, 2, 3].map(i => k.box('a' + i, -430, -290 + i * 105, 280, 86, '', k.C.paper, 12)).join('')}
        ${k.t('h2', 230, -320, '8 slots', 's34')}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => k.box('b' + i, 90, -290 + i * 53, 280, 44, '', k.C.paper, 8)).join('')}
        ${[[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [3, 0]].map(([r, c], i) => k.dot('d' + i, -385 + c * 70, -247 + r * 105, [k.C.amber, k.C.blue, k.C.terra, k.C.green, k.C.purple, k.C.focusD][i], 22)).join('')}
        ${k.pill('l1', -290, 180, '6 ÷ 4 = 1.5: crowded', k.C.lterra, 28)}${k.pill('l2', 230, 180, '6 ÷ 8 = 0.75: fine', k.C.lgreen, 28)}
        ${k.t('m', 0, 265, 'every key gets a new slot', 's34')}
        ${k.t('e', 0, 335, 'slow once, fast for a long time', 's32 cg')}`,
      anim: a => {
        const S = [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [3, 0]], N = [0, 1, 5, 2, 6, 3];
        a.fin('h1', 0.4); a.pop('a0 a1 a2 a3', 0.6, 0.08); for (let i = 0; i < 6; i++) a.fin('d' + i, 1.2 + i * 0.2); a.pop('l1', 2.8); a.fin('h2', 3.8); a.pop('b*', 4, 0.05); a.fin('m', 5);
        S.forEach(([r, c], i) => a.fly('d' + i, [[-385 + c * 70, -247 + r * 105], [140, -268 + N[i] * 53]], 5.2 + i * 0.4, 0.6, true));
        a.pop('l2', 8.4); a.fin('e', 9.2);
      }
    },
    {
      name: "Two Sum", h2: "Two Sum: remember what you have seen",
      simple: "You need two people whose numbers add up to 9. Meet them one by one and write each number on a list. When 7 arrives, just check the list for a 2.",
      tech: "For each number x, look for `target - x` in the map. If it is there, you have the answer. If not, store x with its index. One pass, so **O(n)** time and O(n) memory, against O(n²) for all pairs. **Check first, store second**, so that a number is not paired with itself. The same pattern solves subarray sum equals k, first repeated item and longest consecutive sequence.",
      say: "I keep a map of value to index. For each number I check whether its partner was already seen, which gives O(n) in one pass.",
      draw: k => `
        ${k.t('h', 0, -310, 'target = 9', 's46')}
        ${k.cells('a', [4, 2, 11, 7], -280, -240, 140, { h: 110, fs: 46, idx: true })}
        ${k.ptr('p', -210, -92, '')}
        ${k.seq('q', 0, 25, ['need 9 - 4 = 5. Seen? no', 'need 9 - 2 = 7. Seen? no', 'need 9 - 11 = -2. Seen? no', 'need 9 - 7 = 2. Seen? yes!'], 's36')}
        ${k.box('m', -330, 75, 660, 140, k.in(-270, 155, 'seen', 's30 cd'), k.C.lamber)}
        ${k.pill('s0', -130, 145, '4 at 0', k.C.card, 28)}${k.pill('s1', 55, 145, '2 at 1', k.C.card, 28)}${k.pill('s2', 235, 145, '11 at 2', k.C.card, 28)}
        ${k.t('r', 0, 290, 'answer: [1, 3]', 's46 cg')}${k.t('e', 0, 350, 'one pass: O(n) instead of O(n²)', 's28 cd')}`,
      anim: a => {
        a.fin('h', 0.4); a.pop('a_*', 0.7, 0.1); a.pop('m', 1.5); a.fin('p', 1.9);
        for (let i = 0; i < 4; i++) { const t = 2.3 + i * 1.6; if (i) a.mv('p', t - 0.35, i * 140, 0, 0.35); a.fill('a_' + i, t, 'focus'); a.seq('q', i, t + 0.1); if (i < 3) { a.pop('s' + i, t + 0.8); a.fill('a_' + i, t + 1.2, 'card'); } }
        a.fill('s1 a_1 a_3', 8, 'lgreen'); a.bump('s1', 8.1, 1.25); a.fin('r', 8.7); a.fin('e', 9.4);
      }
    },
    {
      name: "Count and group", h2: "Counting and grouping",
      simple: "To check if two words use the same letters, count the letters of each, like sorting coins into piles. If all piles are equal, the words are anagrams.",
      tech: "A **frequency map** stores how often each item appears. It solves anagrams, top k frequent items, majority element and \"first unique character\". For **group anagrams**, use the sorted word as the key: \"eat\" and \"tea\" both become \"aet\", so they land in the same group. A **Set** stores only keys, for \"is it there?\". A **Map** stores a value for each key.",
      say: "For grouping I look for a key that is equal for everything in the same group. For anagrams that is the sorted word or the letter counts.",
      draw: k => `
        ${k.t('s', 0, -200, 'sort the letters to get the key', 's32 ca')}
        ${k.box('g1', -420, -150, 390, 260, k.in(-225, -95, 'key: aet', 's36 m'), k.C.lamber)}${k.box('g2', 40, -150, 390, 260, k.in(235, -95, 'key: ant', 's36 m'), k.C.lblue)}
        ${['eat', 'tan', 'tea', 'nat', 'ate'].map((w, i) => k.pill('w' + i, -360 + i * 180, -290, w, k.C.card, 36, true)).join('')}
        ${k.pill('c1', -240, 190, 'Set: is it there?', k.C.card, 32)}${k.pill('c2', 230, 190, 'Map: what belongs to it?', k.C.card, 32)}
        ${k.t('e', 0, 290, '"have I seen this?" or "how many?"', 's34')}${k.t('e2', 0, 340, 'think of a hash map', 's40 cg')}`,
      anim: a => {
        a.pop('w0 w1 w2 w3 w4', 0.4, 0.12); a.fin('s', 1.5); a.pop('g1', 2.1); a.pop('g2', 2.4);
        [[0, 35, 260], [1, 320, 260], [2, -130, 260], [3, 150, 260], [4, -585, 345]].forEach(([w, x, y], i) => a.mv('w' + w, 3.2 + i * 0.8, x, y, 0.7));
        a.pop('c1', 7.6); a.pop('c2', 8.1); a.fin('e', 8.8); a.fin('e2', 9.5);
      }
    }
  ],
  qa: [
    ["Why is lookup O(1) only on average?", "Keys can collide. If all share one bucket, the map must check each of them, which is O(n)."],
    ["What is a load factor?", "Items divided by buckets. When it is too high, the map grows and rehashes."],
    ["In Two Sum, why check before storing?", "So a number is not paired with itself."],
    ["What key groups anagrams together?", "The word with its letters sorted, or its letter counts."],
    ["When is a tree map better?", "When you need keys in sorted order or range queries."]
  ]
});
