BE.chapter({
  n: 2, title: "SQL, step by step", lines: ["SQL, step", "by step"],
  topics: [["order of a query", "GROUP BY", "HAVING"], ["NULL", "subqueries", "DELETE, TRUNCATE"]],
  example: "Running example: the orders of Billu's tea stall",
  blurb: "The real order of a query, GROUP BY, WHERE or HAVING, the traps of NULL, subqueries with EXISTS, and DELETE against TRUNCATE.", lesson: "sql-for-interviews",
  covers: "logical order of a SQL query, FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY and LIMIT, aggregates, COUNT star against COUNT column, NULL and three-valued logic, NOT IN trap, subqueries, EXISTS, CTE, DDL and DML, DELETE, TRUNCATE and DROP",
  intro: "You write SELECT first, but the database does it almost last. When you know the real order, most confusing SQL errors suddenly make sense.",
  points: ["Why an alias does not work in WHERE", "What GROUP BY really does to the rows", "WHERE or HAVING in one sentence", "Why NULL = NULL is not true", "IN, EXISTS and a query inside a query"],
  scenes: [
    {
      name: "Query order", h2: "The order you do not see",
      simple: "You tell the cook: \"bring me the three best mangoes\". He first goes to the basket, throws away the bad ones, sorts the rest, and only then takes three. The word \"three\" came first, but it is done last.",
      tech: "Logical order: `FROM` and `JOIN`, then `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `DISTINCT`, `ORDER BY`, `LIMIT`. That is why you **cannot use an alias** from `SELECT` in `WHERE`: it does not exist yet. In `ORDER BY` it works. And `LIMIT 3` without `ORDER BY` gives **any** three rows, because a table has **no order**. The optimizer may run the steps in another way, but the result must be the same as with this order.",
      say: "Logically a query runs FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. So a SELECT alias is not visible in WHERE, and LIMIT without ORDER BY is not deterministic.",
      draw: k => `
        ${k.code('c', -460, -300, ['SELECT item, SUM(price) AS total', 'FROM orders', "WHERE city = 'Surat'", 'GROUP BY item', 'HAVING SUM(price) > 100', 'ORDER BY total DESC', 'LIMIT 3'], 560, 26)}
        ${['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT'].map((s, i) => k.pill('p' + i, 320, -275 + i * 62, (i + 1) + '. ' + s, [k.C.lblue, k.C.lgreen, k.C.lamber, k.C.lamber, k.C.focus, k.C.lpurple, k.C.lpurple][i], 30)).join('')}
        ${k.t('t', -180, 90, 'total is born in step 5', 's34')}${k.t('t2', -180, 140, 'so WHERE cannot see it', 's34 ct')}
        ${k.t('e', 0, 245, 'LIMIT without ORDER BY: any three rows', 's36 ct')}`,
      anim: a => { a.pop('c', 0.4); [1, 2, 3, 4, 0, 5, 6].forEach((l, i) => { a.hl('c', l, 1.4 + i * 0.9, 26); a.pop('p' + i, 1.5 + i * 0.9); }); a.fin('t', 8); a.fin('t2', 8.7); a.fin('e', 9.8); }
    },
    {
      name: "GROUP BY", h2: "GROUP BY: many rows become one",
      simple: "You sort the bills into heaps: all tea bills here, all samosa bills there. Then you write one line for each heap: how many and how much.",
      tech: "`GROUP BY item` makes one output row per item. An **aggregate** squeezes the heap into one value: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`. Every column in `SELECT` must be in the `GROUP BY` or inside an aggregate, otherwise the database does not know which value to show. `COUNT(*)` counts **rows**. `COUNT(phone)` counts rows where the phone is **not NULL**. `COUNT(DISTINCT city)` counts different values. `AVG` ignores NULL, which can surprise you.",
      say: "GROUP BY collapses rows with the same key into one, and aggregates summarise each group. COUNT star counts rows, COUNT of a column skips NULLs.",
      draw: k => {
        const R = [['tea', 10], ['samosa', 20], ['tea', 10], ['tea', 15], ['samosa', 25]];
        return R.map(([n, p], i) => k.box('r' + i, -440, -300 + i * 76, 250, 62, k.in(-365, -259 + i * 76, n, 's30') + k.in(-235, -259 + i * 76, p, 's30 m'), n === 'tea' ? k.C.lgreen : k.C.lamber, 10)).join('') +
          k.box('g0', 150, -290, 300, 130, k.in(300, -240, 'tea', 's36') + k.in(300, -190, '3 bills · 35', 's32'), k.C.lgreen) + k.box('g1', 150, -110, 300, 130, k.in(300, -60, 'samosa', 's36') + k.in(300, -10, '2 bills · 45', 's32'), k.C.lamber) +
          R.map(([n], i) => k.arrow('a' + i, -182, -269 + i * 76, 142, n === 'tea' ? -240 + (i > 1 ? 14 * (i - 1) : 0) : -60 + (i - 1) * 6, n === 'tea' ? k.C.green : k.C.amber, 5)).join('') +
          [['COUNT(*)', 'all rows: 5'], ['COUNT(phone)', 'without NULL: 4'], ['COUNT(DISTINCT item)', 'different: 2']].map(([c, d], i) => k.box('c' + i, -460 + i * 310, 110, 300, 105, k.in(-310 + i * 310, 154, c, i === 2 ? 's22 m' : 's28 m') + k.in(-310 + i * 310, 194, d, 's26 cd'), k.C.card, 12)).join('') + k.t('e', 0, 290, 'a column that is not grouped has no single value', 's34 ct');
      },
      anim: a => { a.pop('r0 r1 r2 r3 r4', 0.4, 0.12); a.arr('a0 a2 a3', 1.6, 0.5); a.pop('g0', 2.4); a.arr('a1 a4', 3.4, 0.5); a.pop('g1', 4.1); a.pop('c0', 5.4); a.pop('c1', 6.2); a.pop('c2', 7); a.fin('e', 8.4); }
    },
    {
      name: "WHERE or HAVING", h2: "WHERE is before, HAVING is after",
      simple: "WHERE: throw away the bad bills before you make heaps. HAVING: make the heaps first, then throw away the small heaps.",
      tech: "`WHERE` filters **rows** before the grouping and can use an index. `HAVING` filters **groups** after it and can use aggregates such as `COUNT(*) > 5`. `WHERE COUNT(*) > 5` is an error, because no groups exist at that moment. If a condition is about a normal column, put it in `WHERE`: fewer rows reach the grouping, so it is faster. The famous question \"find **duplicate** emails\" is just this: `GROUP BY email HAVING COUNT(*) > 1`.",
      say: "WHERE filters rows before grouping, HAVING filters groups after aggregation. Duplicates are found with GROUP BY email HAVING COUNT star greater than one.",
      draw: k => `
        ${[['rows', -460, 'lblue'], ['WHERE', -265, 'focus'], ['groups', -70, 'lgreen'], ['HAVING', 125, 'focus'], ['result', 320, 'lgreen']].map(([s, x, c], i) => k.box('b' + i, x, -290, 150, 100, k.in(x + 75, -230, s, 's30'), k.C[c]) + (i ? k.arrow('a' + i, x - 40, -240, x - 6, -240, k.C.ink, 5) : '')).join('')}
        ${Array.from({ length: 6 }, (_, i) => k.dot('d' + i, -420 + (i % 3) * 35, -155 + ((i / 3) | 0) * 40, i === 1 || i === 5 ? k.C.terra : k.C.green, 13)).join('')}
        ${k.no('n0', -190, -140, 24)}${k.box('h0', -60, -165, 130, 60, k.in(5, -125, '3 rows', 's28'), k.C.lgreen, 10)}${k.box('h1', -60, -95, 130, 60, k.in(5, -55, '1 row', 's28'), k.C.lamber, 10)}${k.no('n1', 200, -65, 24)}${k.box('h2', 330, -165, 130, 60, k.in(395, -125, '3 rows', 's28'), k.C.lgreen, 10)}
        ${k.code('c', -330, 30, ['SELECT email, COUNT(*)', 'FROM users', 'GROUP BY email', 'HAVING COUNT(*) > 1'], 660, 30)}
        ${k.t('e', 0, 305, 'the classic answer for "find the duplicates"', 's34 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.pop('d0 d1 d2 d3 d4 d5', 0.7, 0.06); a.arr('a1', 1.4, 0.2); a.pop('b1', 1.6); a.pop('n0', 2.1); a.out('d1 d5', 2.3); a.arr('a2', 2.8, 0.2); a.pop('b2', 3); a.pop('h0', 3.4); a.pop('h1', 3.7); a.arr('a3', 4.3, 0.2); a.pop('b3', 4.5); a.pop('n1', 5); a.dim('h1', 5.1); a.arr('a4', 5.5, 0.2); a.pop('b4', 5.7); a.pop('h2', 6); a.pop('c', 7); a.hl('c', 3, 8, 30); a.fin('e', 8.8); }
    },
    {
      name: "NULL", h2: "NULL means: I do not know",
      simple: "Two closed boxes. Is the same thing inside? You cannot say yes, and you cannot say no. The answer is \"unknown\". That is NULL.",
      tech: "SQL has **three** answers: true, false and **unknown**. Every comparison with `NULL` gives unknown, even `NULL = NULL`, and `WHERE` keeps only rows that are **true**. So write `IS NULL`. The big trap is `NOT IN (1, 2, NULL)`: it returns **no rows at all**, because one part is always unknown. Use `NOT EXISTS`. `COALESCE(phone, 'none')` gives the first value that is not NULL. A normal `UNIQUE` column usually allows **many** NULLs, but SQL Server allows only one.",
      say: "Comparisons with NULL give unknown, so I use IS NULL. NOT IN with a NULL in the list returns nothing, which is why I prefer NOT EXISTS.",
      draw: k => `
        ${[['1 = 1', 'true', 'lgreen'], ['1 = 2', 'false', 'lterra'], ['NULL = NULL', 'unknown', 'lamber']].map(([q, r, c], i) => k.box('q' + i, -455 + i * 308, -300, 294, 130, k.in(-308 + i * 308, -248, q, 's34 m') + k.in(-308 + i * 308, -198, r, 's34'), k.C[c])).join('')}
        ${k.t('w', 0, -120, 'WHERE keeps only "true"', 's34')}
        ${k.box('b0', -455, -75, 440, 90, k.in(-235, -20, 'phone = NULL', 's34 m'), k.C.lterra)}${k.box('b1', 15, -75, 440, 90, k.in(235, -20, 'phone IS NULL', 's34 m'), k.C.lgreen)}${k.no('x0', -455, -75, 26)}${k.ok('x1', 455, -75, 26)}
        ${k.box('c0', -455, 50, 440, 90, k.in(-235, 105, 'NOT IN (1, 2, NULL)', 's32 m'), k.C.lterra)}${k.box('c1', 15, 50, 440, 90, k.in(235, 105, 'NOT EXISTS (...)', 's32 m'), k.C.lgreen)}${k.no('y0', -455, 50, 26)}${k.ok('y1', 455, 50, 26)}
        ${k.t('t', -235, 185, 'returns nothing at all', 's30 ct')}${k.t('e', 0, 275, "COALESCE(phone, 'none'): first value that is there", 's32 m cg')}`,
      anim: a => { a.pop('q0', 0.4); a.pop('q1', 1); a.pop('q2', 1.8); a.fin('w', 2.8); a.pop('b0', 3.8); a.pop('x0', 4.2); a.pop('b1', 4.8); a.pop('x1', 5.2); a.pop('c0', 6.2); a.pop('y0', 6.6); a.fin('t', 6.8); a.pop('c1', 7.6); a.pop('y1', 8); a.fin('e', 9); }
    },
    {
      name: "Subqueries", h2: "A query inside a query",
      simple: "\"Which guests ordered something?\" Way one: write down all guest numbers from the bills, then look at the list. Way two: for each guest, look if at least one bill exists, and stop at the first.",
      tech: "A **subquery** can give one value, a list or a table. `IN` checks against a list. `EXISTS` only asks if **at least one** row is there. A **correlated** subquery uses a column of the outer row, so logically it runs once **per row**, but modern optimizers often turn it into a join. A **CTE** (`WITH big AS (...)`) gives a query a name, so long SQL can be read from top to bottom. A **recursive** CTE walks through a tree: all people under one manager, or all sub-categories.",
      say: "I use EXISTS when I only need to know if a match is there. CTEs make long queries readable, and a recursive CTE walks hierarchies such as an org chart.",
      draw: k => `
        ${k.code('c', -460, -305, ['SELECT name FROM guests g', 'WHERE EXISTS (', '  SELECT 1 FROM orders o', '  WHERE o.guest_id = g.id)'], 540, 26)}
        ${['Asha', 'Ravi', 'Sana'].map((s, i) => k.box('g' + i, 130, -300 + i * 72, 160, 58, k.in(210, -261 + i * 72, s, 's28'), k.C.lblue, 10) + (i === 1 ? k.no('o' + i, 350, -271 + i * 72, 24) : k.ok('o' + i, 350, -271 + i * 72, 24))).join('')}
        ${k.t('w', 270, -58, 'at least one order?', 's28 cd')}
        ${k.code('d', -460, -80, ['WITH RECURSIVE team AS (', '  SELECT id FROM emp WHERE id = 1', '  UNION ALL', '  SELECT e.id FROM emp e', '  JOIN team t ON e.boss = t.id)', 'SELECT * FROM team'], 540, 26)}
        ${[[290, 0], [190, 90], [390, 90], [140, 180], [240, 180]].map(([x, y], i) => k.node('n' + i, x, y, i + 1, 32, k.C.card, 28)).join('')}${[[290, 0, 190, 90], [290, 0, 390, 90], [190, 90, 140, 180], [190, 90, 240, 180]].map(([a, b, c, d], i) => k.line('l' + i, a, b + 32, c, d - 32, k.C.ink, 4)).join('')}
        ${k.t('e', 0, 290, 'WITH gives your steps a name', 's36 cg')}`,
      anim: a => { a.pop('c', 0.4); a.pop('g0 g1 g2', 1.2, 0.15); a.fin('w', 2.2); a.pop('o0', 2.6); a.pop('o1', 3.2); a.pop('o2', 3.8); a.dim('g1', 3.9); a.pop('d', 5); a.pop('n0', 5.8); a.fill('n0', 6, 'lgreen'); a.draw('l0 l1', 6.6, 0.3); a.pop('n1 n2', 6.9, 0.1); a.fill('n1 n2', 7.1, 'lgreen'); a.draw('l2 l3', 7.7, 0.3); a.pop('n3 n4', 8, 0.1); a.fill('n3 n4', 8.2, 'lgreen'); a.fin('e', 9.2); }
    },
    {
      name: "DELETE or TRUNCATE", h2: "DELETE, TRUNCATE and DROP",
      simple: "DELETE: cross out lines, one by one. TRUNCATE: tear out all pages at once and keep the empty book. DROP: burn the whole book.",
      tech: "`DELETE FROM orders WHERE ...` removes chosen rows, one by one, writes each to the log and runs triggers. `TRUNCATE` empties the whole table by freeing its pages: very fast, no `WHERE`. In PostgreSQL and SQL Server it can be rolled back, in **MySQL and Oracle not**, because there it **commits** at once. `DROP` removes the table itself. Groups of commands: **DDL** (`CREATE`, `ALTER`, `DROP`), **DML** (`INSERT`, `UPDATE`, `DELETE`), **DCL** (`GRANT`), **TCL** (`COMMIT`). Many teams use a **soft delete**: a `deleted_at` column.",
      say: "DELETE removes chosen rows and is logged row by row. TRUNCATE is DDL-like and empties the table fast. DROP removes the table and its structure.",
      draw: k => `
        ${['DELETE', 'TRUNCATE', 'DROP'].map((n, i) => { const x = -455 + i * 308; return k.box('b' + i, x, -310, 294, 340, k.in(x + 147, -262, n, 's38 m'), [k.C.lgreen, k.C.lamber, k.C.lterra][i]) + [0, 1, 2, 3].map(j => k.box('r' + i + j, x + 47, -230 + j * 48, 200, 38, '', k.C.card, 6)).join('') + k.t('d' + i, x + 147, 5, ['row by row', 'all rows, very fast', 'the table is gone'][i], 's28 ns'); }).join('')}
        ${k.box('w', -455, 65, 910, 85, k.in(-235, 119, 'DELETE FROM orders;', 's32 m') + k.in(200, 119, 'no WHERE? every row is gone', 's32 ct'), k.C.card, 14)}${k.no('x', 440, 65, 28)}
        ${k.t('t', 0, 215, 'soft delete: set deleted_at, keep the row', 's34 cg')}${k.t('e', 0, 285, 'first run it as a SELECT, then change it to DELETE', 's32')}`,
      anim: a => { a.pop('b0 b1 b2', 0.4, 0.2); a.pop('r00 r01 r02 r03 r10 r11 r12 r13 r20 r21 r22 r23', 1.2, 0.03); a.fin('d0', 2.2); a.out('r01', 2.5); a.out('r03', 3.1); a.fin('d1', 4.2); a.out('r10 r11 r12 r13', 4.5); a.fin('d2', 5.6); a.out('r20 r21 r22 r23', 5.9); a.dim('b2', 6, 0.35); a.pop('w', 7); a.pop('x', 7.5); a.fin('t', 8.4); a.fin('e', 9.3); }
    }
  ],
  qa: [
    ["Why can you not use a SELECT alias in WHERE?", "WHERE runs before SELECT, so the alias does not exist yet."],
    ["WHERE or HAVING?", "WHERE filters rows before grouping, HAVING filters groups after it."],
    ["COUNT(*) or COUNT(phone)?", "COUNT(*) counts rows. COUNT(phone) skips rows where the phone is NULL."],
    ["What is wrong with NOT IN when the list has a NULL?", "It returns no rows. Use NOT EXISTS."],
    ["DELETE or TRUNCATE?", "DELETE removes chosen rows one by one. TRUNCATE empties the whole table at once."]
  ]
});
