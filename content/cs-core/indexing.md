<callout icon="" color="blue_bg">
<b>In one line.</b> An index is a sorted copy of some columns that lets the database jump to rows and not read the whole table. It makes reads faster and writes slower.
</callout>

## Without an index

`SELECT * FROM users WHERE email = 'a@b.com'` on 10 million rows reads all of them: a <b>full table scan</b>. With an index on email it needs about four page reads.

It is the same as the index at the back of a book.

## Why a B+ tree?

A disk is read in <b>pages</b>, such as 8 KB in PostgreSQL and 16 KB in InnoDB. So the goal is not few comparisons. The goal is <b>few pages</b>.

- A binary tree with 10 million keys has about 24 levels: up to 24 page reads.
- A B+ tree node is one full page with hundreds of keys. With 300 children per node, 3 levels reach 27 million keys.

Two more points:

- In a <b>B+ tree</b> all row pointers are in the <b>leaves</b>, and inner nodes hold only keys. So more keys fit in a node than in a <b>B-tree</b>, where data can be in any node.
- The leaves are <b>linked</b>. For `BETWEEN 10 AND 90`, find 10 and walk along.

A <b>hash index</b> is quick for `=` but cannot do ranges, sorting or "starts with".

## Clustered and non-clustered

| | Clustered | Non-clustered (secondary) |
| --- | --- | --- |
| Leaves hold | The rows themselves | A pointer to the row |
| How many per table | One | Many |
| Example | InnoDB primary key | An index on email |

In InnoDB a secondary index stores the <b>primary key</b> and not a disk address. So a lookup by email is two searches: the email index, then the primary key index. This is also why a long primary key makes all other indexes bigger.

PostgreSQL stores tables as an unordered <b>heap</b>. All its indexes point to a place in that heap.

## Composite index: order matters

An index on `(city, age)` is sorted by city, then by age inside each city, like a phone book by surname and first name.

| Query | Uses it well? |
| --- | --- |
| `city = 'Surat'` | Yes |
| `city = 'Surat' AND age = 25` | Yes |
| `city = 'Surat' ORDER BY age` | Yes, no sorting needed |
| `age = 25` | No |

This is the <b>leftmost prefix rule</b>. Put columns with `=` first, then the column for a range or for sorting. After a range column, the next columns cannot narrow the search any more.

## Covering index

If the index has every column the query needs, the database never opens the table: an <b>index-only scan</b>.

```sql
CREATE INDEX idx_orders_user
ON orders (user_id, created_at) INCLUDE (total);
```

## Why is my index not used?

1. A function on the column: `WHERE LOWER(email) = ...`. Make an index on `LOWER(email)`.
2. A wildcard at the start: `LIKE '%son'`. The order does not help. `LIKE 'son%'` is fine.
3. Too many rows match. If 40% of rows are wanted, reading the whole table is cheaper.
4. Different types, such as text compared with a number.
5. Old statistics. Run `ANALYZE`.
6. The table is tiny.

## Read a query plan

```sql
EXPLAIN ANALYZE
SELECT * FROM orders WHERE user_id = 7 ORDER BY created_at DESC LIMIT 10;
```

Look for:

- <b>Seq Scan</b> on a big table: probably an index is missing.
- <b>Rows expected</b> against <b>real rows</b>. A big difference means bad statistics.
- <b>Sort</b> with much data: an index in the right order can remove it.

For this query the best index is `(user_id, created_at DESC)`. It finds the user and gives the ten newest without sorting.

## What an index costs

- Each insert, delete and many updates must also change the index.
- Disk space, and memory in the cache.
- Random keys (UUIDv4) land all over the tree and cause <b>page splits</b>.

So: index the columns in `WHERE`, `JOIN` and `ORDER BY` of queries that really run. Remove indexes nobody uses.

## Pagination

`OFFSET 100000 LIMIT 20` reads 100,020 rows and throws away 100,000. Use a <b>cursor</b>:

```sql
SELECT id, title FROM post
WHERE id < 98231
ORDER BY id DESC
LIMIT 20;
```

It jumps straight to the place with the index. The price: you cannot jump to page 57.

## Other index types

- <b>Partial</b>: only some rows, such as `WHERE status = 'pending'`. Small and fast.
- <b>Inverted</b> (GIN): word → documents, for full-text search and JSON.
- <b>LSM tree</b>: used by Cassandra and RocksDB. Writes go to memory first and are merged later. Very fast writes, slower reads. B+ trees are more balanced.

## Interview questions

<details>
<summary>Why do databases use B+ trees and not hash tables?</summary>

A hash is good only for equality. A B+ tree also supports ranges, sorting and prefixes, and it stays low because each node is a disk page with hundreds of keys.
</details>

<details>
<summary>A query is slow. What do you do?</summary>

I run EXPLAIN ANALYZE, look for a full scan or a big sort, and check expected against real rows. Then I add or change an index, select fewer columns, or rewrite the query. I measure again, and I look at the effect on writes.
</details>

<details>
<summary>Would you index a column with two values, such as is_active?</summary>

Usually not alone, because it does not narrow much. If one value is rare and often searched, a partial index is good.
</details>

<details>
<summary>What is a clustered index?</summary>

The table's rows are stored in the order of this index, so its leaves are the rows. There can be only one. In InnoDB it is the primary key.
</details>

## Cheat card

| Ask | Answer |
| --- | --- |
| Why B+ | Few page reads, linked leaves |
| (a, b) helps | a, and a with b. Not b alone |
| Covering index | No table read |
| `LIKE '%x'` | Does not use a B-tree index |
| Deep OFFSET | Use a cursor |
