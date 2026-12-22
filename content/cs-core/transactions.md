<callout icon="" color="blue_bg">
<b>In one line.</b> A transaction makes several changes behave like one: all or nothing, safe after a crash, and not disturbed by other users.
</callout>

## ACID

Move 50 rupees from A to B.

| Letter | Promise | In the example | How |
| --- | --- | --- | --- |
| Atomicity | All or nothing | Not "taken from A but not given to B" | Log, rollback |
| Consistency | Rules stay true | Balance is never below 0 | Constraints, and your code |
| Isolation | Others do not disturb | Nobody sees the half-finished state | Locks, MVCC |
| Durability | Committed stays | A power cut changes nothing | Write-ahead log |

## The write-ahead log

Before the database changes its data files, it writes the change to a <b>log</b> and forces that to disk. Then the commit is done. The data files follow later.

Why is this faster? The log is written in one line, at the end of a file. The data pages are spread all over the disk.

After a crash:

- <b>Redo</b>: committed in the log, but not yet in the data files → do it again.
- <b>Undo</b>: not committed → remove it. PostgreSQL keeps old row versions, so it simply ignores unfinished ones.

A <b>checkpoint</b> writes the changed pages to the data files, so the recovery needs only the log after it. The same log is also used for <b>replication</b>.

## What can go wrong when two run together

- <b>Dirty read</b>: you read data that is not committed. Then it is rolled back.
- <b>Non-repeatable read</b>: you read a row twice and get two values, because someone changed it.
- <b>Phantom read</b>: you run the same query twice, and new rows appear.
- <b>Lost update</b>: two people read 10, both write 9. One sale is lost.
- <b>Write skew</b>: two doctors are on call. Both see "two on call", both leave. Now nobody is there. Each changed a different row, so no lock helped.

## Isolation levels

| Level | Dirty | Non-repeatable | Phantom |
| --- | --- | --- | --- |
| Read uncommitted | Possible | Possible | Possible |
| Read committed | No | Possible | Possible |
| Repeatable read | No | No | Possible |
| Serializable | No | No | No |

That is the SQL standard. Real databases differ, and knowing this is a strong point:

- PostgreSQL: the default is <b>read committed</b>. Its repeatable read is a snapshot, so it shows no phantoms either, but write skew is possible.
- MySQL InnoDB: the default is <b>repeatable read</b>, with extra <b>gap locks</b> against phantoms.

## Locks

- <b>Shared (S)</b>: many can read.
- <b>Exclusive (X)</b>: one can write.

<b>Two-phase locking</b>: first only take locks, then only release them. This makes the result serializable. In practice, write locks are kept until commit (<b>strict</b> 2PL), so nobody reads data that may be rolled back.

## MVCC

With locks alone, readers and writers block each other. With <b>multi-version concurrency control</b>, an update creates a <b>new version</b> of the row. Each transaction reads the versions that were committed when its snapshot was taken.

- Readers do not block writers. Writers do not block readers.
- Two writers of the <b>same row</b> still wait.
- Old versions must be cleaned: <b>VACUUM</b> in PostgreSQL. A transaction that stays open for hours stops this cleaning, and the table grows.

## Fix the lost update: four ways

Stock is 10, and two people buy at the same moment.

<b>1. One atomic statement.</b> The simplest. Use it when you can.

```sql
UPDATE product SET stock = stock - 1
WHERE id = 7 AND stock > 0;
```

If it changed 0 rows, the item is sold out.

<b>2. Pessimistic lock.</b> For many conflicts, or logic between reading and writing.

```sql
BEGIN;
SELECT stock FROM product WHERE id = 7 FOR UPDATE;
-- check the rules here
UPDATE product SET stock = stock - 1 WHERE id = 7;
COMMIT;
```

<b>3. Optimistic lock.</b> For few conflicts, and for forms that stay open a long time.

```sql
UPDATE product SET stock = 9, version = 5
WHERE id = 7 AND version = 4;
```

If it changed 0 rows, someone was faster: read again and retry.

<b>4. Serializable.</b> The database finds the conflict and stops one transaction with an error. You must retry.

## Several databases: 2PC and saga

- <b>Two-phase commit</b>: a coordinator asks "can you all commit?" and then says "commit". Strong, but if the coordinator dies in the middle, everybody waits with locks.
- <b>Saga</b>: a chain of local transactions. If step 3 fails, run steps that undo 2 and 1. It fits microservices, but others can see the state in between.

## CAP in three sentences

When the network between nodes breaks, a distributed system must choose. <b>CP</b>: refuse some requests, so that data stays correct. <b>AP</b>: answer everybody, maybe with old data. Without a network break there is no such choice, but there is still a choice between speed and consistency.

## Rules for daily work

- Keep transactions <b>short</b>. No HTTP calls inside.
- Change rows in the same order, to avoid [deadlocks](/cs-core/deadlocks).
- Be ready to <b>retry</b> on deadlock and serialization errors.
- Do not hide a missing constraint behind a check in the app.

## Interview questions

<details>
<summary>Explain ACID with an example.</summary>

A bank transfer. Atomicity: both changes or none. Consistency: rules such as "balance not below zero" hold. Isolation: others do not see the money missing in between. Durability: after commit, it survives a crash, thanks to the log.
</details>

<details>
<summary>What is MVCC?</summary>

The database keeps several versions of a row, and each transaction reads from a snapshot. So readers and writers do not block each other. Two writers of the same row still conflict.
</details>

<details>
<summary>Optimistic or pessimistic locking?</summary>

Pessimistic locks first, with SELECT FOR UPDATE, and is good when conflicts are common. Optimistic checks a version when it writes, and is good when conflicts are rare.
</details>

<details>
<summary>Two users book the last seat at the same moment. How do you make it safe?</summary>

A unique constraint on (show, seat), so the second insert fails. Or one atomic update with the condition "status = free", and check the number of changed rows. I do not trust a check in the app alone.
</details>

<details>
<summary>What is write skew?</summary>

Two transactions read the same data and write different rows, and together they break a rule. Snapshot isolation allows it. Serializable isolation or a lock on the rows that were read prevents it.
</details>

## Cheat card

| Ask | Answer |
| --- | --- |
| Durability comes from | The write-ahead log |
| PostgreSQL default | Read committed |
| InnoDB default | Repeatable read |
| MVCC | Readers and writers do not block each other |
| Few / many conflicts | Optimistic / pessimistic |
| Across services | Saga |
