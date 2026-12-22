<callout icon="" color="blue_bg">
<b>In one line.</b> All of DBMS on one page for the evening before the interview. Cover the right side and say it aloud.
</callout>

## Say it in one line

| Term | One line |
| --- | --- |
| Primary key | Identifies a row. Unique, not null |
| Foreign key | Points to a row in another table |
| Normalization | Each fact in one place |
| Index | A sorted copy of columns, to find rows quickly |
| Transaction | Several changes that act like one |
| WAL | Write the log first, the data later |
| MVCC | Several versions of a row, so readers and writers do not block |
| Phantom | The same query shows new rows |
| Deadlock | Two transactions wait for each other, and one is rolled back |
| Replication | Copies of the data |
| Sharding | Parts of the data on different machines |
| Saga | Local steps with undo steps |

## Normal forms

| Form | Rule |
| --- | --- |
| 1NF | One value per cell |
| 2NF | Depends on the whole key |
| 3NF | Depends on nothing but the key |
| BCNF | Every determinant is a super key |

## Isolation levels

| Level | Still possible (SQL standard) |
| --- | --- |
| Read uncommitted | Dirty, non-repeatable, phantom |
| Read committed | Non-repeatable, phantom |
| Repeatable read | Phantom |
| Serializable | Nothing |

PostgreSQL default: read committed. InnoDB default: repeatable read.

## Differences

| A | B | The difference |
| --- | --- | --- |
| WHERE | HAVING | Rows / groups |
| DELETE | TRUNCATE | Some rows / all rows, fast |
| RANK | DENSE_RANK | Leaves holes / no holes |
| UNION | UNION ALL | Removes duplicates / keeps all |
| Clustered | Secondary index | Rows inside / pointer to the row |
| B-tree | B+ tree | Data in all nodes / only in linked leaves |
| Optimistic | Pessimistic | Check at the end / lock first |
| View | Materialized view | Runs each time / stored result |
| SQL | NoSQL | Relations and joins / flexible shape, easy to spread |

## Index rules

- `(a, b)` helps for `a`, and for `a` with `b`. Not for `b` alone.
- Columns with `=` first, then range or sort.
- Not used: function on the column, `LIKE '%x'`, too many matching rows.
- Deep `OFFSET` is slow. Use a cursor.

## SQL patterns

| Question | Pattern |
| --- | --- |
| Nth highest | DENSE_RANK |
| Top n per group | PARTITION BY |
| Without any | LEFT JOIN + IS NULL, or NOT EXISTS |
| Duplicates | GROUP BY + HAVING COUNT(*) > 1 |
| Running total | SUM() OVER (ORDER BY) |

Order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.

## Ten quick questions

1. What gives durability? <b>The write-ahead log.</b>
2. Why B+ and not a binary tree? <b>Few page reads.</b>
3. How to stop selling the last item twice? <b>One atomic UPDATE with `stock > 0`.</b>
4. What does `NOT IN` do with a NULL in the list? <b>Returns no rows.</b>
5. Does MVCC remove all locks? <b>No, two writers of one row still wait.</b>
6. Which join for customers without orders? <b>LEFT JOIN with IS NULL.</b>
7. Can you index a column with two values? <b>Better a partial index.</b>
8. What do you do after a deadlock error? <b>Retry the transaction.</b>
9. `COUNT(*)` or `COUNT(col)`? <b>The second skips NULL.</b>
10. When to denormalize? <b>For a measured, frequent read.</b>

Test yourself: [databases quiz](/interview-quiz?topic=databases).
