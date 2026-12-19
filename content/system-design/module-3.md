<callout icon="" color="blue_bg">
<b>In one line.</b> A database keeps data safe, searchable and consistent when many people use it at once. Learn five ideas (tables, indexes, transactions, the N+1 trap, SQL vs NoSQL) and you can explain most database choices in an interview.
</callout>

## The problem

Billu Class has 5,000 students. Their progress lives in one big JSON file on the server. Two problems show up in the same week:

1. Two students finish a lesson at the same instant. Both requests read the file, change their own part, and write it back. The second write overwrites the first, and one student's progress vanishes.
2. To show one student's progress, the code reads the whole file and loops through every student. It gets slower with every signup.

A <b>database</b> is a program built to solve exactly these two problems, plus a few more: it never loses data on a crash, it finds things fast, and it lets many users work at the same time safely.

## Why not just files

| Need | A plain file | A database |
| --- | --- | --- |
| Many users writing at once | Writes overwrite each other | Handled safely with locks and transactions |
| Find one record | Read everything | Jump straight to it using an index |
| Survive a crash mid-write | File may be half written | Changes are logged and recovered |
| Ask questions ("who finished module 3?") | Write code to loop | One query |
| Keep rules ("every progress row has a real student") | Hope | Enforced by the database |

## Relational databases: tables with links

A <b>relational database</b> (Postgres, MySQL) stores data in <b>tables</b>, like spreadsheets with strict columns. Each <b>row</b> is one thing; each <b>column</b> is one fact about it.

The Billu Class data could look like this:

| Table | Columns | One row means |
| --- | --- | --- |
| users | id, name, email, created_at | One student |
| courses | id, title | One course |
| lessons | id, course_id, title, position | One lesson in a course |
| progress | user_id, lesson_id, done_at | A student finished a lesson |

- A <b>primary key</b> is the column that uniquely names a row (`users.id`).
- A <b>foreign key</b> is a column that points to another table's primary key (`progress.user_id` points to `users.id`). The database refuses a progress row for a user that does not exist.
- A <b>join</b> combines tables when you ask a question: "give me each lesson title this user finished".

### Store each fact once

The `progress` table holds ids, not the student's name or the lesson's title. If a student changes their name, you change one row in `users`, and every report is right. Storing each fact once is called <b>normalisation</b>.

Sometimes you copy a value on purpose to make reads faster, for example saving a lesson's title inside each progress row. That is <b>denormalisation</b>. It trades correctness (now two places can disagree) for speed. Do it deliberately, only for reads that are proven slow.

## SQL you can read

<b>SQL</b> is the language for asking a relational database things. You do not need to write it fluently, but you must read it. Ten patterns cover most of what you will see:

```sql
-- read
SELECT name, email FROM users WHERE id = 42;
SELECT * FROM lessons ORDER BY position LIMIT 10;
SELECT COUNT(*) FROM progress WHERE lesson_id = 7;

-- combine two tables
SELECT l.title, p.done_at
FROM progress p
JOIN lessons l ON l.id = p.lesson_id
WHERE p.user_id = 42;

-- summarise
SELECT lesson_id, COUNT(*) AS finished
FROM progress
GROUP BY lesson_id;

-- change
INSERT INTO progress (user_id, lesson_id, done_at) VALUES (42, 7, now());
UPDATE users SET name = 'Faizan' WHERE id = 42;
DELETE FROM progress WHERE user_id = 42 AND lesson_id = 7;
```

Read each as a sentence. `WHERE` filters rows, `JOIN ... ON` matches rows between tables, `GROUP BY` makes one row per group, `LIMIT` caps the result.

## Indexes: the book index

A database table with a million rows and the query `WHERE email = 'a@b.com'` has two ways to find the row:

1. <b>Full table scan.</b> Read every row and check it. Slow, and it gets slower as the table grows.
2. <b>Use an index.</b> Jump to the row, like using the index at the back of a book instead of reading every page.

An <b>index</b> is a separate sorted structure, usually a <b>B-tree</b>, that maps a column's values to where the rows live. Because it is sorted, finding a value takes a handful of steps even for millions of rows. That is the same idea as binary search in the DSA course.

<div class="billu-visual" data-name="index-lookup"></div>

### What an index costs

Nothing is free:

- Every <b>write</b> must also update each index, so inserts and updates get a little slower.
- Indexes take <b>storage</b>.
- Too many indexes slow writes with little benefit. Index the columns you filter, join and sort by often.

### Composite indexes

An index on two columns, `(user_id, done_at)`, is sorted by `user_id` first, then `done_at` inside each user. It helps queries that filter by `user_id`, or by `user_id` and `done_at`. It does <b>not</b> help a query that filters only by `done_at`. This is the <b>leftmost rule</b>: the index is useful from its first column onwards, like a phone book sorted by surname then first name.

### Is my index used

Put `EXPLAIN` before a query and the database shows its plan. If you see a "Seq Scan" (sequential scan) on a big table, it is reading every row. An "Index Scan" means an index is used. At reading level, that is all you need.

## Transactions and ACID

Moving ₹500 from account A to account B is two steps: subtract from A, add to B. If the server crashes between them, ₹500 vanishes.

A <b>transaction</b> groups steps so they either all happen or none do. You write `BEGIN`, do the steps, then `COMMIT`. If something fails, the database does a <b>rollback</b> and acts as if none of it ever happened.

<div class="billu-visual" data-name="transaction"></div>

Good databases promise four properties, called <b>ACID</b>:

| Letter | Word | Plain meaning |
| --- | --- | --- |
| A | Atomic | All steps happen, or none |
| C | Consistent | The rules (foreign keys, balances not negative) always hold |
| I | Isolated | Two transactions at once do not see each other's half-done work |
| D | Durable | After COMMIT, the data survives a crash |

### Isolation problems

When two transactions overlap, strange things can happen. The common ones, in plain words:

| Problem | What happens |
| --- | --- |
| Dirty read | You read data someone else has not committed, and they then roll it back |
| Lost update | Two people read 10, both add 1, both write 11. One add is lost |
| Non-repeatable read | You read a row twice in one transaction and get different values |

Databases offer <b>isolation levels</b> from loose to strict. Stricter is safer but slower. The default in Postgres is a good middle. You only need to know that the setting exists and why.

When two transactions want the same row, the database uses a <b>lock</b>: the second waits until the first finishes. That is why long transactions are dangerous. They hold locks and make everyone else queue.

## Why databases get slow

| Cause | What it looks like | The fix |
| --- | --- | --- |
| Missing index | A filter on a big table scans everything | Add an index on that column |
| N+1 queries | One query for a list, then one more per item | Fetch it all in one query with a join |
| `SELECT *` on wide tables | Pulling columns you never use | Select only the columns you need |
| Too many connections | The database refuses new ones | Use a connection pool |
| Long transactions | Locks pile up and queries wait | Keep transactions short |

### The N+1 problem

You will cause this one, especially with ORMs. To show 50 lessons with their completion state, the code does 1 query to list the lessons, then 50 more, one per lesson, to check progress. It is the backend version of a React component that does a `fetch` inside each list item. Every query has a round trip, so 51 round trips is slow. The fix is one query that joins the two tables.

<div class="billu-visual" data-name="n-plus-one"></div>

### Connection pools

Opening a database connection is costly, and a database allows only a limited number at once (often a few hundred). A <b>connection pool</b> keeps a small set of open connections and lends them to requests. This is why "max connections reached" appears when a hundred app servers each open their own pile.

## NoSQL: other shapes of data

"NoSQL" means "not the table model". Different shapes suit different jobs.

| Family | Shape of data | Good at | Bad at | Examples |
| --- | --- | --- | --- | --- |
| Key-value | A key leads to a value | Very fast lookups by key, huge scale | Asking questions across values | Redis, DynamoDB |
| Document | JSON-like documents | Flexible fields, whole objects at once | Joins across documents | MongoDB |
| Wide-column | Rows with many sparse columns, spread over many machines | Massive writes, time series | Ad-hoc queries | Cassandra |
| Graph | Nodes and links | Friends of friends, recommendations | Simple tabular reports | Neo4j |
| Search | Text indexed for matching | Full-text search, filters, ranking | Being the source of truth | Elasticsearch, OpenSearch |

### Choosing

| If you need | Pick |
| --- | --- |
| Related data, joins, strict rules, transactions | Relational (Postgres) |
| Simple lookups at enormous scale and very low latency | Key-value (DynamoDB) |
| Objects with changing shape, read as a whole | Document |
| "Find posts containing these words" | A search engine, kept in sync from the main database |
| Temporary fast data, counters, sessions | Redis |

A safe interview line: <b>"I would start with Postgres, and move a piece elsewhere only when a specific need justifies it."</b> Most systems do not need five databases.

## Changing the shape safely: migrations

A <b>migration</b> is a script that changes the table structure, such as adding a column. Run it on a live app and the old code and new code overlap during a deploy, so you change in small safe steps:

1. Add the new column as optional (nullable). Old code ignores it.
2. Deploy code that writes to it. Fill in old rows in the background.
3. Only then make it required, and remove the old column in a later release.

So "never rename a column in one step": the moment you rename it, the old code breaks.

## Backups

Two ideas: <b>backups</b> (a copy of the data at some time) and <b>point-in-time recovery</b> (the database also keeps a log of every change, so you can rewind to, say, 10:42 yesterday, just before someone ran a bad delete). A backup you have never restored is a guess. Test restores.

## The AWS names

| In plain words | AWS service | What you will hear |
| --- | --- | --- |
| Managed Postgres or MySQL | RDS, Aurora | "The data is in an RDS instance" |
| A key-value database that scales on its own | DynamoDB | "Store it in DynamoDB with the user id as key" |
| Fast temporary data | ElastiCache (Redis) | Module 5 |
| Search | OpenSearch | "Search is served from OpenSearch" |
| Automatic backups and restore | RDS snapshots, point-in-time recovery | "Restore to a point before the bad migration" |

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "Add an index on that column." | Make lookups on it fast, accepting slower writes. |
| "It's an N+1." | One query per list item instead of one in total. |
| "Run the migration before the deploy." | The new column must exist before the new code uses it. |
| "We hit max connections." | The database has too many open connections; use or resize a pool. |
| "Wrap it in a transaction." | Make these steps all-or-nothing. |
| "That query does a seq scan." | It reads the whole table, probably missing an index. |
| "It's the primary." | The main database that accepts writes. |

## The interview questions

<callout icon="" color="green_bg">
<b>Model answer: "Design the database for tracking student progress in Billu Class."</b>

1. <b>Entities.</b> Users, courses, lessons, and progress (which user finished which lesson, and when).
2. <b>Tables.</b> `users(id, name, email)`, `courses(id, title)`, `lessons(id, course_id, title, position)`, `progress(user_id, lesson_id, done_at)`.
3. <b>Keys.</b> `progress` has a composite primary key of `(user_id, lesson_id)`, so a lesson can be marked done once per user. Foreign keys point to `users` and `lessons`.
4. <b>Indexes.</b> The composite key already makes "this user's progress" fast. Add an index on `lesson_id` for "how many finished this lesson". Unique index on `users.email` for login.
5. <b>Why relational.</b> The data is related and needs integrity, and queries join across tables.
6. <b>Scale.</b> Use a connection pool, add read replicas when reads dominate (Module 4), and cache popular summaries (Module 5).
</callout>

<callout icon="" color="green_bg">
<b>Model answer: "SQL or NoSQL for this?"</b> Ask what the data and access patterns are. If it is related data with transactions, choose SQL. If it is huge, simple lookups by a single key with predictable access, DynamoDB fits. If I need full-text search, use a search engine alongside the main database. My default is Postgres until a specific need says otherwise.
</callout>

## Try it yourself

Use any free in-browser Postgres playground.

1. Create a `students` table with 5 rows and run `SELECT * FROM students WHERE name = 'Asha';`.
2. Run `EXPLAIN` before it and read the plan. Create an index on `name` and run `EXPLAIN` again.
3. Try a `JOIN` between two small tables you invent.

On a tiny table the plan may not change, since scanning five rows is cheaper than using an index. That is also a lesson: indexes pay off on big tables.

## Explain it back

<details>
<summary>1. Why is a database better than a JSON file for 5,000 students?</summary>

It handles many writers safely, finds one record fast with indexes, survives crashes, answers questions with queries, and enforces rules between tables.
</details>

<details>
<summary>2. What is an index, and what does it cost?</summary>

A sorted structure that lets the database jump to rows instead of scanning all of them. It costs storage and makes every write slightly slower.
</details>

<details>
<summary>3. What does ACID mean?</summary>

Atomic (all or nothing), Consistent (rules always hold), Isolated (overlapping transactions do not see half-done work), Durable (committed data survives a crash).
</details>

<details>
<summary>4. What is an N+1 query, and how do you fix it?</summary>

One query for a list plus one more per item. Fix it with a single query that joins the data, or a batched lookup.
</details>

<details>
<summary>5. Name three NoSQL families and one thing each is good at.</summary>

Key-value: very fast lookups by key. Document: flexible objects read whole. Graph: relationship queries like friends of friends. Others are wide-column and search.
</details>

<details>
<summary>6. Why not rename a column in one step on a live app?</summary>

During a deploy old and new code run together, so the old code would break the moment the column name changes. Add the new one, move over, then remove the old one later.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Table, row, column | A sheet, one thing, one fact about it |
| Primary key | The unique name of a row |
| Foreign key | A pointer to a row in another table |
| Join | Combine tables in a query |
| Normalisation | Store each fact once |
| Index | A sorted shortcut for finding rows |
| Seq scan | Reading the whole table |
| Transaction | Steps that all happen or none |
| ACID | Atomic, Consistent, Isolated, Durable |
| Lock | Others wait while one writes a row |
| N+1 | One query per list item |
| Connection pool | A shared set of open connections |
| Migration | A script that changes the table structure |
| Replica | A read-only copy (Module 4) |

Next: <b>Module 4</b> is what happens when one server and one database are not enough.
