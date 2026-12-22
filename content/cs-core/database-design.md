<callout icon="" color="blue_bg">
<b>In one line.</b> Good database design means each fact is stored once, in the right table, with keys that connect the tables.
</callout>

## Keys

| Key | Meaning |
| --- | --- |
| Super key | Any set of columns that identifies a row |
| Candidate key | A super key with nothing extra |
| Primary key | The candidate key you choose. Unique, never null |
| Alternate key | The other candidate keys |
| Foreign key | Points to a key in another table |
| Composite key | A key made of two or more columns |
| Surrogate key | A made-up ID, such as an auto number or UUID |

A student table can have `student_id` and `email`. Both are candidate keys. You choose `student_id` as the primary key, because an email can change.

## From words to tables

"A student takes many courses, a course has many students, and each course has one teacher."

- Nouns become tables: student, course, teacher.
- <b>One to many</b> (teacher → courses): put `teacher_id` in course.
- <b>Many to many</b> (students ↔ courses): make a table in the middle.

```sql
CREATE TABLE enrolment (
  student_id INT REFERENCES student(id),
  course_id  INT REFERENCES course(id),
  joined_on  DATE NOT NULL,
  PRIMARY KEY (student_id, course_id)
);
```

## Why one big table is bad

| student | course | teacher | teacher_phone |
| --- | --- | --- | --- |
| Asha | OS | Rao | 98…11 |
| Ravi | OS | Rao | 98…11 |

Three problems, called <b>anomalies</b>:

- <b>Update</b>: the phone changes, and you must fix many rows. Miss one, and the data disagrees with itself.
- <b>Insert</b>: you cannot add a new teacher before somebody takes the course.
- <b>Delete</b>: the last student leaves, and the teacher's phone is gone too.

## Normal forms

First, one idea. A <b>functional dependency</b> `A → B` means: if you know A, you know B. `course → teacher`. `teacher → teacher_phone`.

| Form | Rule | It breaks when |
| --- | --- | --- |
| 1NF | One value in each cell | phones = "98, 99" in one cell |
| 2NF | 1NF, and nothing depends on <b>part</b> of a composite key | Key (student, course), but teacher depends only on course |
| 3NF | 2NF, and non-key columns do not depend on other non-key columns | teacher_phone depends on teacher |
| BCNF | For each A → B, A is a super key | A rare case with overlapping keys |

A line to remember: every column depends on <b>the key, the whole key, and nothing but the key</b>.

### Fix it step by step

Start: `(student, course, teacher, teacher_phone)`, key = (student, course).

1. It is in 1NF: one value per cell.
2. `course → teacher` is a dependency on part of the key. Split: `enrolment(student, course)` and `course(course, teacher, teacher_phone)`. Now 2NF.
3. `teacher → teacher_phone` goes from non-key to non-key. Split: `course(course, teacher)` and `teacher(teacher, teacher_phone)`. Now 3NF.

A good split is <b>lossless</b>: joining the tables gives exactly the old rows. This is true if the shared column is a key in one of the two tables.

### BCNF example

`(student, subject, teacher)`: each teacher teaches one subject, and each student has one teacher per subject. So `teacher → subject`, but teacher is not a key here. It is in 3NF and not in BCNF. Split into `(student, teacher)` and `(teacher, subject)`.

The price: the rule "one teacher per student and subject" can no longer be checked inside a single table. So people often stop at 3NF.

## When to denormalize

Joins cost time. For reads that happen all the time, a copy can be right:

- `comment_count` on the post, so you do not count each time.
- The product price <b>copied into the order line</b>. This one is not even a duplicate: the price at the time of buying is a different fact.

Say who updates the copy, and what happens if it is wrong. If you cannot answer that, do not make the copy.

## Constraints: let the database say no

`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `CHECK (price > 0)`.

Checks in the app can be passed by a race or by a script. A `UNIQUE` constraint on email is the only sure way to stop two sign-ups with the same email at the same moment.

## DELETE, TRUNCATE, DROP

| | Removes | WHERE? | Speed |
| --- | --- | --- | --- |
| DELETE | Rows, one by one | Yes | Slow for many rows |
| TRUNCATE | All rows | No | Fast |
| DROP | The table itself | No | Fast |

Can you roll back a TRUNCATE? In PostgreSQL and SQL Server yes, inside a transaction. In MySQL and Oracle no.

## Interview questions

<details>
<summary>Explain normalization with an example.</summary>

It splits tables so that each fact is stored once. If the teacher's phone is in every enrolment row, a change needs many updates. I move it to a teacher table, so one row changes. That is 3NF: non-key columns depend only on the key.
</details>

<details>
<summary>What is the difference between a primary key and a unique key?</summary>

A table has one primary key, and it cannot be null. It can have many unique keys, and these usually allow null. In MySQL InnoDB the table is also stored in primary key order.
</details>

<details>
<summary>Auto number or UUID as the primary key?</summary>

An auto number is small and goes to the end of the index, but it shows how many rows you have and is hard to create on several servers. A random UUID can be made anywhere but is bigger and spreads inserts over the index. UUIDv7 starts with the time, so it keeps the order and can be a good middle way.
</details>

<details>
<summary>When would you denormalize?</summary>

When a measured, frequent read is too slow and an index or a cache is not enough. I also decide how the copy stays correct.
</details>

## Cheat card

| Ask | Answer |
| --- | --- |
| 2NF | No dependency on part of the key |
| 3NF | No non-key → non-key |
| BCNF | Every determinant is a super key |
| Many to many | A table in the middle |
| Anomalies | Update, insert, delete |
