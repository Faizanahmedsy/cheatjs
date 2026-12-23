BE.chapter({
  n: 3, title: "Joins and window functions", lines: ["Joins and", "windows"],
  topics: [["inner, left", "full, cross, self", "missing rows"], ["ROW_NUMBER", "RANK", "running total"]],
  example: "Running example: three guests and four orders",
  blurb: "Inner, left, full, cross and self joins, finding rows with no match, ROW_NUMBER, RANK, running totals and LAG.", lesson: "sql-for-interviews",
  covers: "inner join, left join, right join, full join, cross join, self join, anti join, join that multiplies rows, window functions, PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, second highest salary, running total, LAG and LEAD",
  intro: "In almost every SQL round you get two tables and one question about people who did, or did not, do something. Then a question with \"top 2 of each group\". Both are here.",
  points: ["Which rows survive in each join", "How to find people without orders", "Why a sum is suddenly too big", "Top 2 in each group", "The second highest salary, the safe way"],
  scenes: [
    {
      name: "Inner and left", h2: "INNER JOIN and LEFT JOIN",
      simple: "Left list: guests. Right list: orders. INNER: show only guests who ordered. LEFT: show every guest, and leave the order empty if there is none.",
      tech: "A join puts rows together where the `ON` condition is true. `INNER JOIN` keeps only pairs that match. `LEFT JOIN` keeps **all rows of the left table** and fills the right side with `NULL` when nothing matches. A classic bug: `LEFT JOIN orders o ... WHERE o.city = 'Surat'` throws the NULL rows away again, so it becomes an inner join. Put the condition into the `ON` part. `RIGHT JOIN` is the same with the tables swapped, and most people just write a left join.",
      say: "INNER JOIN returns only matching rows, LEFT JOIN keeps all left rows with NULLs on the right. A filter on the right table must go into ON, otherwise the left join turns into an inner join.",
      draw: k => `
        ${['Asha', 'Ravi', 'Sana'].map((s, i) => k.box('g' + i, -455, -300 + i * 86, 170, 68, k.in(-370, -255 + i * 86, s, 's32'), k.C.lblue, 12)).join('')}
        ${[['tea', 0], ['samosa', 0], ['coffee', 2]].map(([s, g], i) => k.box('o' + i, -130, -300 + i * 86, 180, 68, k.in(-40, -255 + i * 86, s, 's32'), k.C.lamber, 12) + k.line('l' + i, -282, -266 + g * 86, -132, -266 + i * 86, k.C.green, 6)).join('')}
        ${k.box('i', 130, -315, 330, 190, k.in(295, -272, 'INNER', 's34') + ['Asha · tea', 'Asha · samosa', 'Sana · coffee'].map((s, i) => k.in(295, -228 + i * 40, s, 's28')).join(''), k.C.lgreen)}
        ${k.box('j', 130, -105, 330, 230, k.in(295, -62, 'LEFT', 's34') + ['Asha · tea', 'Asha · samosa', 'Ravi · NULL', 'Sana · coffee'].map((s, i) => k.in(295, -18 + i * 40, s, i === 2 ? 's28 ct' : 's28')).join(''), k.C.lgreen)}
        ${k.t('q', -200, 25, 'Ravi ordered nothing', 's32 ct')}
        ${k.box('w', -455, 165, 910, 70, k.in(0, 211, "LEFT JOIN ... WHERE o.city = 'Surat'  is an INNER JOIN", 's25 m'), k.C.lterra, 12)}${k.t('e', 0, 300, 'put that condition into ON', 's36 cg')}`,
      anim: a => { a.pop('g0 g1 g2', 0.4, 0.12); a.pop('o0 o1 o2', 1, 0.12); a.draw('l0', 1.8, 0.4); a.draw('l1', 2.2, 0.4); a.draw('l2', 2.6, 0.4); a.pop('i', 3.4); a.flash('g1', 4.6, 'terra', 3); a.fin('q', 4.7); a.pop('j', 5.6); a.pop('w', 7.4); a.fin('e', 8.6); }
    },
    {
      name: "Other joins", h2: "FULL, CROSS and SELF",
      simple: "FULL: nobody is left out, from both lists. CROSS: every shirt with every trouser. SELF: one list looks at itself, for example each worker and his boss, who is also in the list.",
      tech: "`FULL JOIN` keeps rows from **both** sides that have no partner. MySQL does not have it: use a left join `UNION` a right join. `CROSS JOIN` gives **every combination**: 3 rows and 4 rows make 12. It is useful for \"each product on each day\", and dangerous when you forget the condition. A **self join** uses one table twice with two names: `emp e JOIN emp b ON e.boss_id = b.id`. The classic question: who earns more than the boss? Just add `WHERE e.salary > b.salary`.",
      say: "A full join keeps unmatched rows from both sides, a cross join returns all combinations, and a self join is used for hierarchies, for example employees who earn more than their manager.",
      draw: k => `
        ${k.box('f', -460, -310, 300, 330, k.in(-310, -262, 'FULL', 's36') + [['Asha', 'tea'], ['Ravi', 'NULL'], ['NULL', 'cake']].map(([x, y], i) => k.in(-375, -195 + i * 60, x, x === 'NULL' ? 's30 ct' : 's30') + k.in(-245, -195 + i * 60, y, y === 'NULL' ? 's30 ct' : 's30')).join('') + k.in(-310, -15, 'nobody is lost', 's26 cd'), k.C.lblue)}
        ${k.box('c', -145, -310, 300, 330, k.in(5, -262, 'CROSS', 's36') + k.in(5, -15, '3 x 4 = 12 rows', 's26 cd'), k.C.lamber)}${Array.from({ length: 12 }, (_, i) => k.dot('d' + i, -70 + (i % 4) * 50, -200 + ((i / 4) | 0) * 60, k.C.amber, 15)).join('')}
        ${k.box('s', 170, -310, 290, 330, k.in(315, -262, 'SELF', 's36') + k.in(315, -15, 'worker and boss', 's26 cd'), k.C.lpurple)}${k.node('b', 315, -195, 'boss', 40, k.C.card, 26)}${k.node('w0', 240, -85, 'e', 32, k.C.card, 28)}${k.node('w1', 390, -85, 'e', 32, k.C.card, 28)}${k.line('m0', 257, -112, 292, -162, k.C.ink, 5)}${k.line('m1', 373, -112, 338, -162, k.C.ink, 5)}
        ${k.code('q', -400, 60, ['SELECT e.name FROM emp e', 'JOIN emp b ON e.boss_id = b.id', 'WHERE e.salary > b.salary'], 800, 32)}
        ${k.t('e', 0, 305, 'who earns more than the boss?', 's36 cg')}`,
      anim: a => { a.pop('f', 0.4); a.pop('c', 2); a.pop('d0 d1 d2 d3 d4 d5 d6 d7 d8 d9 d10 d11', 2.6, 0.08); a.pop('s', 4.4); a.pop('b', 4.9); a.pop('w0 w1', 5.2, 0.1); a.draw('m0 m1', 5.6, 0.3); a.pop('q', 6.8); a.fin('e', 8.2); }
    },
    {
      name: "Missing and double", h2: "Rows that are missing, rows that are double",
      simple: "\"Who never ordered?\" Take all guests, and keep those with an empty place on the right. And be careful: a guest with three orders appears three times. If you add up his wallet now, he looks three times as rich.",
      tech: "**Anti join**: `LEFT JOIN orders o ON ... WHERE o.id IS NULL`, or `NOT EXISTS`. Both find guests without orders. The other trap is **fan-out**: a one to many join **repeats** the left row for each match. `SUM(guest.wallet)` after such a join is too big. Fix: calculate the sum first in a subquery or CTE, and join after that. `SUM(DISTINCT ...)` looks like a fix but is wrong when two guests have the same amount. If a result is bigger than expected, look for a join on a column that is not unique.",
      say: "For rows without a match I use NOT EXISTS or a left join with IS NULL. For wrong totals I check join fan-out and pre-aggregate before joining.",
      draw: k => `
        ${k.t('h1', -235, -290, 'who never ordered?', 's34')}
        ${[['Asha', 'tea'], ['Ravi', 'NULL'], ['Sana', 'coffee']].map(([a, b], i) => k.box('r' + i, -455, -265 + i * 74, 430, 60, k.in(-350, -224 + i * 74, a, 's30') + k.in(-140, -224 + i * 74, b, b === 'NULL' ? 's30 ct' : 's30'), i === 1 ? k.C.lgreen : k.C.card, 10)).join('')}
        ${k.pill('p1', -240, -5, 'WHERE o.id IS NULL', k.C.focus, 30, true)}
        ${k.t('h2', 240, -290, 'the wallet of Asha: 100', 's34')}
        ${['tea', 'samosa', 'cake'].map((s, i) => k.box('w' + i, 30, -265 + i * 74, 430, 60, k.in(150, -224 + i * 74, 'Asha · ' + s, 's28') + k.in(360, -224 + i * 74, '100', 's30 m'), k.C.lamber, 10)).join('')}
        ${k.pill('p2', 240, -5, 'SUM = 300', k.C.lterra, 32, true)}${k.no('x', 370, -5, 26)}
        ${k.line('z', 0, -300, 0, 40, k.C.depth, 4)}
        ${[['orders', 'lamber'], ['sum per guest', 'focus'], ['then join', 'lgreen']].map(([s, c], i) => k.box('f' + i, -420 + i * 300, 85, 250, 90, k.in(-295 + i * 300, 140, s, 's32'), k.C[c]) + (i ? k.arrow('a' + i, -164 + (i - 1) * 300, 130, -126 + (i - 1) * 300, 130) : '')).join('')}
        ${k.t('e', 0, 255, 'total too big? look for a join that repeats rows', 's36 cg')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('r0 r1 r2', 0.8, 0.12); a.pop('p1', 2); a.dim('r0 r2', 2.6); a.bump('r1', 2.8); a.draw('z', 3.6, 0.3); a.fin('h2', 3.8); a.pop('w0 w1 w2', 4.2, 0.15); a.pop('p2', 5.4); a.pop('x', 5.9); a.pop('f0', 7); a.arr('a1', 7.4, 0.2); a.pop('f1', 7.6); a.arr('a2', 8, 0.2); a.pop('f2', 8.2); a.fin('e', 9.2); }
    },
    {
      name: "Window functions", h2: "Window functions: look around, keep the row",
      simple: "GROUP BY makes one line out of the heap. A window function leaves every bill on the table, but writes a small note on each: \"you are number 2 in your heap\".",
      tech: "A **window function** calculates over a group of rows and **keeps every row**: `ROW_NUMBER() OVER (PARTITION BY city ORDER BY total DESC)`. `PARTITION BY` makes the groups, `ORDER BY` the order inside them. The famous question \"**top 2 in each city**\": give each row its number in a CTE, then `WHERE rn <= 2` outside. You need the outer query, because windows are calculated **after** `WHERE` and `HAVING`. Some databases (Snowflake, BigQuery, DuckDB) have `QUALIFY` for this.",
      say: "A window function does not collapse rows. For top N per group I use ROW_NUMBER with PARTITION BY in a CTE and filter on it outside, because window functions run after WHERE.",
      draw: k => {
        const R = [['Surat', 'Asha', 90], ['Surat', 'Ravi', 70], ['Surat', 'Om', 40], ['Pune', 'Sana', 80], ['Pune', 'Dev', 60], ['Pune', 'Lia', 30]];
        return R.map(([c, n, t], i) => { const y = -310 + i * 62 + (i > 2 ? 16 : 0); return k.box('r' + i, -455, y, 480, 52, k.in(-380, y + 36, c, 's27') + k.in(-230, y + 36, n, 's27') + k.in(-70, y + 36, t, 's27 m'), i < 3 ? k.C.lblue : k.C.lamber, 8) + k.pill('n' + i, 80, y + 26, i % 3 + 1, i % 3 < 2 ? k.C.lgreen : k.C.lterra, 28); }).join('') +
          k.t('h', 80, -330, 'rn', 's28 m ca') + k.box('i', 170, -290, 290, 130, k.in(315, -240, 'PARTITION BY city', 's25 m') + k.in(315, -192, 'makes the groups', 's26 cd'), k.C.card) + k.box('j', 170, -140, 290, 130, k.in(315, -90, 'ORDER BY total', 's25 m') + k.in(315, -42, 'order in the group', 's26 cd'), k.C.card) +
          k.code('c', -455, 105, ['WITH r AS (SELECT *, ROW_NUMBER() OVER (', '  PARTITION BY city ORDER BY total DESC) rn FROM s)', 'SELECT * FROM r WHERE rn <= 2'], 910, 28);
      },
      anim: a => { a.pop('r0 r1 r2 r3 r4 r5', 0.4, 0.08); a.pop('i', 1.6); a.flash('r0 r1 r2', 2.1, 'blue', 1); a.flash('r3 r4 r5', 2.7, 'amber', 1); a.pop('j', 3.6); a.fin('h', 4.4); a.pop('n0 n1 n2', 4.6, 0.15); a.pop('n3 n4 n5', 5.4, 0.15); a.pop('c', 6.6); a.hl('c', 2, 7.8, 28); a.dim('r2 n2 r5 n5', 8.4); }
    },
    {
      name: "Ranks", h2: "RANK, DENSE_RANK and the second salary",
      simple: "Two runners arrive together. ROW_NUMBER still says 1 and 2. RANK says 1, 1, 3. DENSE_RANK says 1, 1, 2.",
      tech: "`ROW_NUMBER` gives every row its own number, even in a tie, so a tie is decided by chance if you do not add a second sort column. `RANK` leaves a **gap** after a tie, `DENSE_RANK` does not. The famous **second highest salary**: `DENSE_RANK() ... = 2` also works when two people have the highest salary. Or without a window: `SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp)`. It returns `NULL` if there is no second one, which is often what the question wants.",
      say: "ROW_NUMBER is always unique, RANK leaves gaps after ties, DENSE_RANK does not. For the nth highest salary I use DENSE_RANK, because ties count as one place.",
      draw: k => `
        ${['salary', 'ROW_NUMBER', 'RANK', 'DENSE_RANK'].map((s, i) => k.t('h' + i, [-365, -130, 110, 335][i], -290, s, i ? 's27 m ca' : 's30')).join('')}
        ${[[90, 1, 1, 1], [90, 2, 1, 1], [70, 3, 3, 2], [50, 4, 4, 3]].map((r, y) => k.box('r' + y, -455, -265 + y * 82, 180, 68, k.in(-365, -220 + y * 82, r[0] + 'k', 's34 m'), k.C.card, 12) + [1, 2, 3].map(i => k.pill('c' + y + i, [0, -130, 110, 335][i], -231 + y * 82, r[i], [0, k.C.lblue, k.C.lamber, k.C.lgreen][i], 32)).join('')).join('')}
        ${k.t('g', 225, -63, 'gap', 's26 ct')}
        ${k.code('c', -455, 90, ['SELECT MAX(salary) FROM emp', 'WHERE salary < (SELECT MAX(salary) FROM emp)'], 910, 32)}
        ${k.t('e', 0, 285, 'second highest = DENSE_RANK 2, also with a tie at the top', 's34 cg')}`,
      anim: a => { a.fin('h0', 0.4); a.pop('r0 r1 r2 r3', 0.6, 0.12); a.fin('h1', 1.8); a.pop('c01 c11 c21 c31', 2, 0.12); a.fin('h2', 3.4); a.pop('c02 c12 c22 c32', 3.6, 0.12); a.fin('g', 4.6); a.fin('h3', 5.4); a.pop('c03 c13 c23 c33', 5.6, 0.12); a.flash('c23', 6.8, 'green', 3); a.pop('c', 7.4); a.fin('e', 8.8); }
    },
    {
      name: "Running total", h2: "Running total, yesterday and today",
      simple: "In the evening you write under each bill: \"until now we have 120\". And next to today's number you write yesterday's, to see if business is better.",
      tech: "`SUM(sales) OVER (ORDER BY day)` gives a **running total**: from the first row to this one. `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` gives a **7-day window**, for example a moving average. `LAG(sales)` reads the **previous** row, `LEAD` the next one: growth, days between two orders, or \"three days in a row\". Careful: with equal values in `ORDER BY`, the default frame (`RANGE`) adds them together in one step. Write `ROWS` to be sure. Before windows, people used a slow self join for all this.",
      say: "SUM OVER ORDER BY gives a running total, a ROWS frame gives a moving average, and LAG compares with the previous row, for example for day over day growth.",
      draw: k => {
        const S = [40, 60, 20, 80, 50], R = S.map((_, i) => S.slice(0, i + 1).reduce((a, b) => a + b, 0));
        return S.map((v, i) => { const x = -440 + i * 180; return k.box('b' + i, x, 0 - v * 2.4, 130, v * 2.4, '', k.C.lblue, 8) + k.t('v' + i, x + 65, -14 - v * 2.4, v, 's32') + k.t('d' + i, x + 65, 38, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i], 's28 cd') + k.pill('r' + i, x + 65, 90, R[i], k.C.lgreen, 32) + k.pill('g' + i, x + 65, 165, i ? (v - S[i - 1] > 0 ? '+' : '') + (v - S[i - 1]) : 'NULL', i && v > S[i - 1] ? k.C.lgreen : k.C.lterra, 30); }).join('') +
          k.t('t0', 0, -300, 'SUM(sales) OVER (ORDER BY day)', 's30 m cg') + k.t('t1', 0, -255, 'sales - LAG(sales) OVER (ORDER BY day)', 's30 m ca') + k.t('e', 0, 275, 'every row stays, and it knows its neighbours', 's36 cg');
      },
      anim: a => { a.pop('b0 b1 b2 b3 b4', 0.4, 0.1); a.fin('v0 v1 v2 v3 v4 d0 d1 d2 d3 d4', 1); a.fin('t0', 2); for (let i = 0; i < 5; i++) { a.flash('b' + i, 2.4 + i * 0.6, 'green', 1); a.pop('r' + i, 2.6 + i * 0.6); } a.fin('t1', 6); for (let i = 0; i < 5; i++) a.pop('g' + i, 6.4 + i * 0.4); a.fin('e', 9); }
    }
  ],
  qa: [
    ["INNER or LEFT JOIN?", "INNER keeps only matches. LEFT keeps every left row, with NULL where nothing matches."],
    ["How do you find guests without orders?", "NOT EXISTS, or LEFT JOIN with WHERE o.id IS NULL."],
    ["Why can a SUM be too big after a join?", "A one to many join repeats the left row. Sum first, then join."],
    ["Top 2 in each group?", "ROW_NUMBER with PARTITION BY in a CTE, then WHERE rn <= 2 outside."],
    ["RANK or DENSE_RANK for the second highest salary?", "DENSE_RANK, because it has no gap after a tie."]
  ]
});
